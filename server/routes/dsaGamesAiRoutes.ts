import { Router, type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const router = Router();

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 15;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request): boolean {
  const key = String(req.ip || req.socket.remoteAddress || 'anon');
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count += 1;
  return true;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function validateExternalSourceUrl(raw: string): { safe: boolean; url?: string; reason?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { safe: true };
  if (!/^https?:\/\//i.test(trimmed)) return { safe: true }; // Treat as topic/problem name
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { safe: false, reason: 'Invalid URL syntax.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { safe: false, reason: 'Only http/https problem URLs are allowed.' };
  }
  if (parsed.username || parsed.password) {
    return { safe: false, reason: 'Credentials in URLs are not allowed.' };
  }
  const host = parsed.hostname.toLowerCase();
  const isPrivateHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
  if (isPrivateHost) {
    return { safe: false, reason: 'Private or local network URLs are blocked.' };
  }
  return { safe: true, url: parsed.toString() };
}

function extractCitations(interaction: {
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      annotations?: Array<{ type?: string; url?: string; title?: string }>;
    }>;
  }>;
}): Array<{ url: string; title: string }> {
  const seen = new Set<string>();
  const out: Array<{ url: string; title: string }> = [];
  for (const step of interaction.steps ?? []) {
    if (step.type !== 'model_output') continue;
    for (const block of step.content ?? []) {
      if (block.type !== 'text') continue;
      for (const ann of block.annotations ?? []) {
        if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
          try {
            const u = new URL(ann.url);
            if (u.protocol === 'https:' || u.protocol === 'http:') {
              seen.add(ann.url);
              out.push({ url: ann.url, title: ann.title || u.hostname });
            }
          } catch {
            // Skip malformed citation URLs
          }
        }
      }
    }
  }
  return out.slice(0, 8);
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    const parsed = JSON.parse(cleaned) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        const sliced = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as unknown;
        return sliced && typeof sliced === 'object' && !Array.isArray(sliced)
          ? (sliced as Record<string, unknown>)
          : null;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const VALID_COMPLEXITIES = new Set(['O(1)', 'O(log N)', 'O(N)', 'O(N log N)', 'O(N²)', 'O(2^N)']);
const VALID_TIERS = new Set(['foundations', 'patterns', 'mastery']);
const VALID_DIFFS = new Set(['Easy', 'Medium', 'Hard']);

function normalizeComplexity(value: unknown, fallback: string): string {
  const s = String(value ?? '').replace(/N\^2|N2/gi, 'N²').replace(/2\^n/gi, '2^N').trim();
  return VALID_COMPLEXITIES.has(s) ? s : fallback;
}

/**
 * POST /api/dsa-games/import-problem
 * Accepts a problem URL (LeetCode, GeeksforGeeks, NeetCode, TakeUForward, etc.),
 * problem title, or raw statement. Uses Gemini Interactions API + Google Search grounding
 * to convert it into a full playable 3-stage DSA Game Challenge with citations.
 */
router.post('/import-problem', async (req: Request, res: Response) => {
  if (!checkRateLimit(req)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
  }

  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  const rawSource = typeof req.body?.platform === 'string'
    ? req.body.platform
    : typeof req.body?.source === 'string'
      ? req.body.source
      : '';
  const sourceHint = rawSource.trim().slice(0, 60);
  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  const statementHint = typeof req.body?.statement === 'string' ? req.body.statement.trim().slice(0, 4000) : '';

  if (!query || query.length < 3 || query.length > 500) {
    return res.status(400).json({
      error: 'Please enter a valid problem URL or title (3 to 500 characters) from LeetCode, GFG, NeetCode, or TakeUForward.',
    });
  }

  const queryUrlCheck = validateExternalSourceUrl(query);
  if (!queryUrlCheck.safe) {
    return res.status(400).json({ error: queryUrlCheck.reason || 'Invalid problem URL.' });
  }

  let explicitUrlCheck: { safe: boolean; url?: string; reason?: string } = { safe: true };
  if (rawUrl) {
    if (!/^https?:\/\//i.test(rawUrl)) {
      return res.status(400).json({ error: 'Source URL must start with http:// or https://.' });
    }
    explicitUrlCheck = validateExternalSourceUrl(rawUrl);
    if (!explicitUrlCheck.safe) {
      return res.status(400).json({ error: explicitUrlCheck.reason || 'Invalid source URL.' });
    }
  }
  const validatedSourceUrl = explicitUrlCheck.url ?? queryUrlCheck.url;

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini web search import is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
  }

  const prompt = `Search the web (LeetCode, GeeksforGeeks, NeetCode, TakeUForward/Striver) for this coding problem and convert it into a playable educational DSA game JSON object.

Problem input: ${query}
${validatedSourceUrl ? `Source URL: ${validatedSourceUrl}` : ''}
${sourceHint ? `Preferred source: ${sourceHint}` : ''}
${statementHint ? `Extra pasted statement/notes:\n${statementHint}` : ''}

Return ONLY a valid JSON object (no markdown fences) matching this exact structure:
{
  "title": "Short exact problem title",
  "sourcePlatform": "LeetCode" | "GeeksforGeeks" | "NeetCode" | "TakeUForward" | "Web",
  "pattern": "Primary algorithmic pattern name",
  "tier": "foundations" | "patterns" | "mastery",
  "difficulty": "Easy" | "Medium" | "Hard",
  "summary": "Clear 1-2 sentence problem statement",
  "constraints": ["constraint 1", "constraint 2"],
  "desiAnalogy": { "hook": "Short memorable real-life analogy title", "intuition": "1-2 clear sentences connecting analogy to algorithm" },
  "examples": [{ "input": "nums = [...]", "output": "..." }],
  "targetTime": "O(1)" | "O(log N)" | "O(N)" | "O(N log N)" | "O(N²)" | "O(2^N)",
  "targetSpace": "O(1)" | "O(log N)" | "O(N)" | "O(N log N)" | "O(N²)" | "O(2^N)",
  "bruteTime": "O(N²)",
  "bruteSpace": "O(1)",
  "foundationPrompt": "Short instruction for matching the 3 reasoning cards",
  "foundationCards": [
    { "id": "f1", "label": "...", "detail": "...", "targetSlot": "budget", "explanation": "..." },
    { "id": "f2", "label": "...", "detail": "...", "targetSlot": "structure", "explanation": "..." },
    { "id": "f3", "label": "...", "detail": "...", "targetSlot": "invariant", "explanation": "..." },
    { "id": "f4", "label": "plausible trap 1", "detail": "...", "targetSlot": null, "explanation": "why trap fails" },
    { "id": "f5", "label": "plausible trap 2", "detail": "...", "targetSlot": null, "explanation": "why trap fails" },
    { "id": "f6", "label": "plausible trap 3", "detail": "...", "targetSlot": null, "explanation": "why trap fails" }
  ],
  "pipelinePrompt": "Short instruction for ordering 4 algorithm blocks",
  "pipelineBlocks": [
    { "id": "p1", "label": "...", "codeHint": "short JS line", "targetSlot": "init", "explanation": "..." },
    { "id": "p2", "label": "...", "codeHint": "short JS line", "targetSlot": "loop", "explanation": "..." },
    { "id": "p3", "label": "...", "codeHint": "short JS line", "targetSlot": "transition", "explanation": "..." },
    { "id": "p4", "label": "...", "codeHint": "short JS line", "targetSlot": "return", "explanation": "..." },
    { "id": "p5", "label": "realistic bug trap 1", "codeHint": "...", "targetSlot": null, "explanation": "why wrong" },
    { "id": "p6", "label": "realistic bug trap 2", "codeHint": "...", "targetSlot": null, "explanation": "why wrong" }
  ],
  "functionName": "validJsIdentifier",
  "starterCode": "function validJsIdentifier(...) {\\n  // Write your optimal solution\\n  \\n}",
  "bruteSolution": "complete runnable JavaScript function with exact same functionName demonstrating brute-force approach",
  "referenceSolution": "complete runnable optimal JavaScript function with exact same functionName passing every testCase",
  "hints": ["Hint 1", "Hint 2"],
  "testCases": [
    { "id": "t1", "label": "Sample 1", "args": [...], "expected": ..., "hidden": false },
    { "id": "t2", "label": "Sample 2", "args": [...], "expected": ..., "hidden": false },
    { "id": "t3", "label": "Edge case 1", "args": [...], "expected": ..., "hidden": true },
    { "id": "t4", "label": "Edge case 2", "args": [...], "expected": ..., "hidden": true }
  ],
  "complexityTips": { "time": "How to hit target time", "space": "How to hit target space" }
}

CRITICAL RULES:
- args MUST be a JSON array of arguments passed via fn(...args).
- referenceSolution MUST be pure standalone JavaScript using function declaration matching functionName (no TypeScript types, no imports, no console.log).
- Double-check every test case expected value against referenceSolution mentally!`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      tools: [{ type: 'google_search' }],
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const text = interaction.output_text ?? '';
    const parsed = extractJsonObject(text);
    if (!parsed || typeof parsed.title !== 'string' || !Array.isArray(parsed.foundationCards) || !Array.isArray(parsed.pipelineBlocks)) {
      return res.status(502).json({
        error: 'Could not convert that problem into valid game JSON. Try a clearer problem title or paste the problem statement.',
      });
    }

    const citations = extractCitations(interaction as Parameters<typeof extractCitations>[0]);
    const fnNameRaw = String(parsed.functionName || 'solve').replace(/[^a-zA-Z0-9_$]/g, '');
    const functionName = /^[a-zA-Z_$]/.test(fnNameRaw) ? fnNameRaw : 'solve';
    const slug = parsed.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'custom';

    const normalizedFoundationCards = parsed.foundationCards.slice(0, 6).map((c, idx) => {
      const card = c as Record<string, unknown>;
      const rawSlot = card.targetSlot;
      const targetSlot =
        rawSlot === 'budget' || rawSlot === 'structure' || rawSlot === 'invariant' ? rawSlot : null;
      return {
        id: `${slug}-f-${idx}`,
        label: String(card.label || `Card ${idx + 1}`),
        detail: String(card.detail || ''),
        targetSlot,
        explanation: String(card.explanation || ''),
      };
    });
    const foundationSlotSet = new Set(normalizedFoundationCards.map((c) => c.targetSlot).filter(Boolean));
    if (!foundationSlotSet.has('budget') || !foundationSlotSet.has('structure') || !foundationSlotSet.has('invariant')) {
      return res.status(502).json({
        error: 'Imported problem missed one or more required reasoning slots (budget, structure, invariant). Please retry or paste more details.',
      });
    }

    const normalizedPipelineBlocks = parsed.pipelineBlocks.slice(0, 6).map((b, idx) => {
      const block = b as Record<string, unknown>;
      const rawSlot = block.targetSlot;
      const targetSlot =
        rawSlot === 'init' || rawSlot === 'loop' || rawSlot === 'transition' || rawSlot === 'return'
          ? rawSlot
          : null;
      return {
        id: `${slug}-p-${idx}`,
        label: String(block.label || `Step ${idx + 1}`),
        codeHint: String(block.codeHint || ''),
        targetSlot,
        explanation: String(block.explanation || ''),
      };
    });
    const pipelineSlotSet = new Set(normalizedPipelineBlocks.map((b) => b.targetSlot).filter(Boolean));
    if (
      !pipelineSlotSet.has('init') ||
      !pipelineSlotSet.has('loop') ||
      !pipelineSlotSet.has('transition') ||
      !pipelineSlotSet.has('return')
    ) {
      return res.status(502).json({
        error: 'Imported problem missed one or more required pipeline blocks (init, loop, transition, return). Please retry or paste more details.',
      });
    }

    const normalizedTestCases = Array.isArray(parsed.testCases)
      ? parsed.testCases.slice(0, 6).map((tc, idx) => {
          const t = tc as Record<string, unknown>;
          return {
            id: `${slug}-t-${idx}`,
            label: String(t.label || `Test ${idx + 1}`),
            args: Array.isArray(t.args) ? t.args : [],
            expected: t.expected,
            hidden: Boolean(t.hidden),
          };
        })
      : [];
    if (normalizedTestCases.length < 2) {
      return res.status(502).json({
        error: 'Imported problem did not include enough verifiable test cases (minimum 2 required). Please retry with clearer constraints.',
      });
    }

    const challenge = {
      id: `imported-${slug}-${Date.now().toString(36)}`,
      number: 99,
      title: parsed.title.slice(0, 80),
      pattern: String(parsed.pattern || 'Problem Solving').slice(0, 60),
      tier: VALID_TIERS.has(String(parsed.tier)) ? String(parsed.tier) : 'patterns',
      difficulty: VALID_DIFFS.has(String(parsed.difficulty)) ? String(parsed.difficulty) : 'Medium',
      summary: String(parsed.summary || '').slice(0, 400),
      constraints: Array.isArray(parsed.constraints) ? parsed.constraints.map(String).slice(0, 5) : ['Check edge cases'],
      desiAnalogy: {
        hook: String((parsed.desiAnalogy as Record<string, unknown> | undefined)?.hook || 'Real-World Mental Model'),
        intuition: String((parsed.desiAnalogy as Record<string, unknown> | undefined)?.intuition || 'Break the problem down systematically.'),
      },
      examples: Array.isArray(parsed.examples)
        ? parsed.examples.slice(0, 3).map((e) => ({
            input: String((e as Record<string, unknown>).input ?? ''),
            output: String((e as Record<string, unknown>).output ?? ''),
            note: (e as Record<string, unknown>).note ? String((e as Record<string, unknown>).note) : undefined,
          }))
        : [],
      targetTime: normalizeComplexity(parsed.targetTime, 'O(N)'),
      targetSpace: normalizeComplexity(parsed.targetSpace, 'O(N)'),
      bruteTime: normalizeComplexity(parsed.bruteTime, 'O(N²)'),
      bruteSpace: normalizeComplexity(parsed.bruteSpace, 'O(1)'),
      foundationPrompt: String(parsed.foundationPrompt || 'Match each reasoning slot to its optimal card while dodging traps.'),
      foundationCards: normalizedFoundationCards,
      pipelinePrompt: String(parsed.pipelinePrompt || 'Order the 4 optimal steps and avoid the bug traps.'),
      pipelineBlocks: normalizedPipelineBlocks,
      functionName,
      starterCode: String(parsed.starterCode || `function ${functionName}() {\n  \n}\n`),
      bruteSolution: typeof parsed.bruteSolution === 'string' ? parsed.bruteSolution : undefined,
      referenceSolution: String(parsed.referenceSolution || `function ${functionName}() {\n  return null;\n}\n`),
      hints: Array.isArray(parsed.hints) ? parsed.hints.map(String).slice(0, 3) : ['Think about optimal time complexity first.'],
      testCases: normalizedTestCases,
      benchmark: {
        sizes: [],
        generatorCode: 'return [];',
      },
      complexityTips: {
        time: String((parsed.complexityTips as Record<string, unknown> | undefined)?.time || 'Reduce redundant nested work.'),
        space: String((parsed.complexityTips as Record<string, unknown> | undefined)?.space || 'Keep extra allocations bounded.'),
      },
      sourceMeta: {
        platform: String(parsed.sourcePlatform || sourceHint || 'Web'),
        query,
        url: validatedSourceUrl,
        citations,
        importedAt: new Date().toISOString(),
      },
    };

    return res.json({ challenge, citations });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach web problem converter.';
    return res.status(502).json({ error: message });
  }
});

/**
 * POST /api/dsa-games/research-solutions
 * Searches the web via Google Search grounding for brute-force & optimal approaches,
 * intuition, edge cases, and clickable source links from LeetCode/GFG/NeetCode/TUF.
 */
router.post('/research-solutions', async (req: Request, res: Response) => {
  if (!checkRateLimit(req)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
  }

  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 140) : '';
  const pattern = typeof req.body?.pattern === 'string' ? req.body.pattern.trim().slice(0, 80) : '';
  const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim().slice(0, 400) : '';
  if (!title) {
    return res.status(400).json({ error: 'Problem title is required.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Web research requires GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Search LeetCode, GeeksforGeeks, NeetCode, and TakeUForward for "${title}" (${pattern || 'DSA problem'}).${summary ? ` Problem context: ${summary}` : ''} Return ONLY concise JSON with NO markdown fences:
{
  "bruteApproach": { "summary": "1-2 sentences", "time": "O(...)", "space": "O(...)", "code": "compact JS snippet" },
  "optimalApproach": { "summary": "1-2 sentences", "time": "O(...)", "space": "O(...)", "code": "compact JS snippet" },
  "keyInsight": "Single crisp aha moment connecting brute to optimal",
  "commonTraps": ["trap 1", "trap 2"]
}`,
      tools: [{ type: 'google_search' }],
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const parsed = extractJsonObject(interaction.output_text ?? '');
    const citations = extractCitations(interaction as Parameters<typeof extractCitations>[0]);
    if (!parsed) {
      return res.json({
        rawMarkdown: interaction.output_text ?? '',
        citations,
      });
    }

    const bruteRaw = (parsed.bruteApproach ?? parsed.bruteForce ?? {}) as Record<string, unknown>;
    const optimalRaw = (parsed.optimalApproach ?? parsed.optimal ?? {}) as Record<string, unknown>;
    const research = {
      bruteApproach: {
        summary: String(bruteRaw.summary || bruteRaw.approach || bruteRaw.keyIdea || ''),
        time: String(bruteRaw.time || 'N/A'),
        space: String(bruteRaw.space || 'N/A'),
        code: typeof bruteRaw.code === 'string' && bruteRaw.code.trim() ? bruteRaw.code : undefined,
      },
      optimalApproach: {
        summary: String(optimalRaw.summary || optimalRaw.approach || optimalRaw.keyIdea || ''),
        time: String(optimalRaw.time || 'N/A'),
        space: String(optimalRaw.space || 'N/A'),
        code: typeof optimalRaw.code === 'string' && optimalRaw.code.trim() ? optimalRaw.code : undefined,
      },
      keyInsight: typeof parsed.keyInsight === 'string' ? parsed.keyInsight : undefined,
      commonTraps: Array.isArray(parsed.commonTraps)
        ? parsed.commonTraps.map(String).slice(0, 4)
        : Array.isArray(parsed.pitfalls)
          ? parsed.pitfalls.map(String).slice(0, 4)
          : [],
    };

    return res.json({ research, citations });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to research solutions right now.',
    });
  }
});

export default router;
