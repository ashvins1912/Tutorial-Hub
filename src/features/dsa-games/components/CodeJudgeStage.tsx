import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  Box,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  Eye,
  HelpCircle,
  Loader2,
  Play,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type {
  ComplexityClass,
  DsaGameChallenge,
  SubmissionResult,
} from '../types';
import { COMPLEXITY_RANK } from '../engine/complexityJudge';
import {judge,labels,starter,type Language} from '../engine/languageJudge';
import { gameSfx } from '../engine/soundEffects';
import { AlgoVisualizer2D3D } from './AlgoVisualizer2D3D';

interface WebResearchApproach {
  summary: string;
  time: string;
  space: string;
  code?: string;
}

interface WebResearchResult {
  bruteApproach?: WebResearchApproach;
  optimalApproach?: WebResearchApproach;
  keyInsight?: string;
  commonTraps?: string[];
  rawMarkdown?: string;
  citations?: Array<{ url: string; title: string }>;
}

function complexityBarPct(c: ComplexityClass): number {
  const rank = COMPLEXITY_RANK[c];
  if (rank === 1) return 14;
  if (rank === 2) return 28;
  if (rank === 3) return 48;
  if (rank === 4) return 68;
  if (rank === 5) return 86;
  return 100;
}

export function CodeJudgeStage({
  challenge,language,onLanguage,
  code,
  muted,
  hintsUsedForChallenge,
  lastSubmission,
  onChangeCode,
  onUseHint,
  onJudgedSubmission,
  onOpenSummary,
}: {
  challenge: DsaGameChallenge;
  language:Language;
  onLanguage:(lang:Language)=>void;
  code: string;
  muted: boolean;
  hintsUsedForChallenge: number;
  lastSubmission: SubmissionResult | null;
  onChangeCode: (next: string) => void;
  onUseHint: () => void;
  onJudgedSubmission: (result: SubmissionResult, codeSnapshot: string,sampleOnly:boolean) => void;
  onOpenSummary: () => void;
}) {
  const [runningMode, setRunningMode] = useState<'sample' | 'submit' | null>(null);
  const [hintStep, setHintStep] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [researchData, setResearchData] = useState<WebResearchResult | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const active = useRef(true);
  useEffect(()=>{active.current=true;return ()=>{active.current=false}},[]);
  const lineCount = useMemo(() => Math.max(8, code.split('\n').length), [code]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = textareaRef.current;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const updated = `${code.slice(0, start)}  ${code.slice(end)}`;
      onChangeCode(updated);
      window.requestAnimationFrame(() => {
        el.selectionStart = start + 2;
        el.selectionEnd = start + 2;
      });
    }
  };

  const execute = async (sampleOnly: boolean) => {
    if (runningMode) return;
    setRunningMode(sampleOnly ? 'sample' : 'submit');
    try {
      const result = await judge(challenge,language,code,sampleOnly);
      if(!active.current)return;
      onJudgedSubmission(result, code,sampleOnly);
      if (result.ok) {
        if (!sampleOnly) {
          gameSfx.victory(muted);
        } else {
          gameSfx.correct(muted);
        }
      } else {
        gameSfx.trap(muted);
      }
    } finally {
      setRunningMode(null);
    }
  };

  const handleRevealHint = () => {
    if (hintStep < challenge.hints.length) {
      setHintStep((s) => s + 1);
      onUseHint();
    }
  };

  const handleShowSolution = () => {
    if (!showSolution) {
      setShowSolution(true);
      onUseHint();
    } else {
      setShowSolution(false);
    }
  };

  const handleResearchWeb = async () => {
    setResearchLoading(true);
    setResearchError(null);
    try {
      const res = await fetch('/api/dsa-games/research-solutions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: challenge.title,
          pattern: challenge.pattern,
          summary: challenge.summary,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        research?: {
          bruteApproach?: { summary?: string; approach?: string; time?: string; space?: string; code?: string };
          optimalApproach?: { summary?: string; approach?: string; time?: string; space?: string; code?: string };
          keyInsight?: string;
          commonTraps?: string[];
        };
        result?: {
          bruteForce?: { approach?: string; keyIdea?: string; time?: string; space?: string; code?: string };
          optimal?: { approach?: string; keyIdea?: string; time?: string; space?: string; code?: string };
          pitfalls?: string[];
          citations?: Array<{ url: string; title: string }>;
        };
        rawMarkdown?: string;
        citations?: Array<{ url: string; title: string }>;
        error?: string;
        detail?: string;
      };
      if (!res.ok) {
        setResearchError(
          json.error || json.detail || `Web research unavailable right now (HTTP ${res.status}).`,
        );
        return;
      }

      const rawCitations = json.citations ?? json.result?.citations ?? [];
      if (json.research) {
        const b = json.research.bruteApproach;
        const o = json.research.optimalApproach;
        setResearchData({
          bruteApproach: b
            ? {
                summary: b.summary || b.approach || '',
                time: b.time || 'N/A',
                space: b.space || 'N/A',
                code: b.code,
              }
            : undefined,
          optimalApproach: o
            ? {
                summary: o.summary || o.approach || '',
                time: o.time || 'N/A',
                space: o.space || 'N/A',
                code: o.code,
              }
            : undefined,
          keyInsight: json.research.keyInsight,
          commonTraps: Array.isArray(json.research.commonTraps) ? json.research.commonTraps : [],
          citations: rawCitations,
        });
      } else if (json.result) {
        const b = json.result.bruteForce;
        const o = json.result.optimal;
        setResearchData({
          bruteApproach: b
            ? {
                summary: [b.approach, b.keyIdea].filter(Boolean).join(' — '),
                time: b.time || 'N/A',
                space: b.space || 'N/A',
                code: b.code,
              }
            : undefined,
          optimalApproach: o
            ? {
                summary: [o.approach, o.keyIdea].filter(Boolean).join(' — '),
                time: o.time || 'N/A',
                space: o.space || 'N/A',
                code: o.code,
              }
            : undefined,
          commonTraps: Array.isArray(json.result.pitfalls) ? json.result.pitfalls : [],
          citations: rawCitations,
        });
      } else if (json.rawMarkdown) {
        setResearchData({ rawMarkdown: json.rawMarkdown, citations: rawCitations });
      } else {
        setResearchError(
          json.error || json.detail || 'Web research returned an empty response. Please try again.',
        );
      }
    } catch {
      setResearchError('Network error while contacting the grounded web research route.');
    } finally {
      setResearchLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {showVisualizer && <AlgoVisualizer2D3D challenge={challenge} />}
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Left: Compact Problem & Complexity Target Brief */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Stage 3 · Code &amp; Complexity Judge
              </h3>
              <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {labels[language]}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {challenge.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-2.5 dark:border-sky-900 dark:bg-sky-950/35">
              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Target Time
              </div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {challenge.targetTime}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400">
                {!challenge.topic&&'Brute: '+challenge.bruteTime}
              </div>
            </div>
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-2.5 dark:border-indigo-900 dark:bg-indigo-950/35">
              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                <Cpu className="h-3 w-3" aria-hidden="true" />
                Target Space
              </div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {challenge.targetSpace}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400">
                {!challenge.topic&&'Brute: '+challenge.bruteSpace}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Examples
            </div>
            {challenge.examples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-950"
              >
                <div className="text-slate-700 dark:text-slate-300">In: {ex.input}</div>
                <div className="text-emerald-700 dark:text-emerald-400">
                  Out: {ex.output}
                  {ex.note ? `  // ${ex.note}` : ''}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleRevealHint}
              disabled={hintStep >= challenge.hints.length}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Hint ({hintStep}/{challenge.hints.length})
            </button>
            <button
              type="button"
              onClick={handleShowSolution}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {showSolution ? 'Hide Reference' : 'Reference Solution'}
            </button>
            <button
              type="button"
              onClick={() => setShowVisualizer((v) => !v)}
              className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition ${
                showVisualizer
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200'
              }`}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              {showVisualizer ? 'Hide 2D/3D Trace' : '2D/3D Visual Trace'}
            </button>
            <button
              type="button"
              onClick={() => void handleResearchWeb()}
              disabled={researchLoading}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-60 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
            >
              {researchLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Research Brute vs Optimal
            </button>
          </div>

          {researchError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
            >
              {researchError}
            </div>
          )}

          {researchData && (
            <div className="space-y-2.5 rounded-xl border border-sky-200 bg-sky-50/60 p-3 text-xs dark:border-sky-900 dark:bg-sky-950/25">
              <div className="font-bold text-slate-900 dark:text-white">
                Web-Grounded Brute-Force vs Optimal Comparison
              </div>
              {researchData.keyInsight && (
                <p className="rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-[11px] leading-relaxed text-slate-700 dark:border-sky-800 dark:bg-slate-900 dark:text-slate-200">
                  <strong className="text-sky-800 dark:text-sky-300">Key insight: </strong>
                  {researchData.keyInsight}
                </p>
              )}
              {(researchData.bruteApproach || researchData.optimalApproach) && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {researchData.bruteApproach && (
                    <div className="rounded-lg border border-amber-200 bg-white p-2.5 dark:border-amber-900/60 dark:bg-slate-900">
                      <div className="font-mono text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                        Brute Force · {researchData.bruteApproach.time} / {researchData.bruteApproach.space}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                        {researchData.bruteApproach.summary}
                      </p>
                      {researchData.bruteApproach.code && (
                        <pre className="mt-2 overflow-x-auto rounded bg-slate-950 p-2 font-mono text-[10px] leading-relaxed text-slate-200">
                          {researchData.bruteApproach.code}
                        </pre>
                      )}
                    </div>
                  )}
                  {researchData.optimalApproach && (
                    <div className="rounded-lg border border-emerald-200 bg-white p-2.5 dark:border-emerald-900/60 dark:bg-slate-900">
                      <div className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                        Optimal · {researchData.optimalApproach.time} / {researchData.optimalApproach.space}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                        {researchData.optimalApproach.summary}
                      </p>
                      {researchData.optimalApproach.code && (
                        <pre className="mt-2 overflow-x-auto rounded bg-slate-950 p-2 font-mono text-[10px] leading-relaxed text-emerald-200">
                          {researchData.optimalApproach.code}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}
              {researchData.commonTraps && researchData.commonTraps.length > 0 && (
                <div className="rounded-lg border border-rose-200 bg-white px-2.5 py-2 text-[11px] dark:border-rose-900/60 dark:bg-slate-900">
                  <div className="font-bold text-rose-700 dark:text-rose-400">Common Traps</div>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
                    {researchData.commonTraps.map((trap) => (
                      <li key={trap}>{trap}</li>
                    ))}
                  </ul>
                </div>
              )}
              {researchData.rawMarkdown && !researchData.bruteApproach && !researchData.optimalApproach && (
                <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  {researchData.rawMarkdown}
                </pre>
              )}
              {researchData.citations && researchData.citations.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {researchData.citations.slice(0, 4).map((c) => (
                    <a
                      key={c.url}
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-sky-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      {c.title.slice(0, 32)}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {hintStep > 0 && (
            <div className="space-y-1.5 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs text-amber-950 dark:border-amber-900 dark:bg-amber-950/35 dark:text-amber-100">
              {challenge.hints.slice(0, hintStep).map((h, i) => (
                <p key={i} className="leading-relaxed">
                  <strong>Hint {i + 1}:</strong> {h}
                </p>
              ))}
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                Hints used on this mission: {hintsUsedForChallenge}
              </p>
            </div>
          )}

          {showSolution && (
            <div className="space-y-2 rounded-lg border border-slate-300 bg-slate-950 p-3 text-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-400">
                  JavaScript reference ({challenge.targetTime} / {challenge.targetSpace})
                </span>
                <button
                  type="button"
                  disabled={language!=='javascript'||!!runningMode} onClick={() => onChangeCode(challenge.referenceSolution)}
                  className="text-[11px] font-semibold text-sky-300 underline hover:text-sky-200"
                >
                  {language==='javascript'?'Load into editor':'Switch to JavaScript to load'}
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-200">
                {challenge.referenceSolution}
              </pre>
              {challenge.bruteSolution && (
                <div className="border-t border-slate-800 pt-2">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-amber-400">
                    Brute-Force Baseline ({challenge.bruteTime} / {challenge.bruteSpace})
                  </div>
                  <pre className="mt-1 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-400">
                    {challenge.bruteSolution}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Code Editor + Action Bar */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
              <select className="rounded border bg-white p-2 text-slate-900" aria-label="Judge language" value={language} disabled={!!runningMode||!!challenge.sourceMeta} onChange={e=>onLanguage(e.target.value as Language)}>
                {Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}
              </select> · {challenge.functionName}()
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!!runningMode} onClick={() => onChangeCode(starter(challenge,language))}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="px-3 py-2 text-xs text-slate-300" role="status">
            {runningMode?'Running tests in a browser worker…':challenge.sourceMeta?'Imported missions use JavaScript.':language==='java'?'Write a static method without a class wrapper. TeaVM supports a subset of Java. Requires WebAssembly GC.':language==='python'?'Write a Python function. The first run loads Pyodide.':'Return your answer from the function. Run only code you trust.'}
          </div>
          <div className="relative flex min-h-[290px] flex-1 bg-slate-950 font-mono text-xs leading-6">
            <div
              aria-hidden="true"
              className="select-none border-r border-slate-800 bg-slate-950 px-3 py-3 text-right text-slate-500 tabular-nums"
            >
              {Array.from({ length: lineCount }).map((_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              readOnly={!!runningMode} aria-label={`${labels[language]} solution editor for ${challenge.title}`}
              value={code}
              onChange={(e) => onChangeCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="w-full flex-1 resize-y bg-slate-950 p-3 font-mono text-xs leading-6 text-slate-100 outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500/60"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {language==='javascript'?'Browser worker · 1.8s limit':'Browser worker · 45s limit including setup'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={runningMode !== null}
                onClick={() => void execute(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 hover:border-sky-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 whitespace-nowrap"
              >
                {runningMode === 'sample' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                )}
                Run Samples
              </button>
              <button
                type="button"
                disabled={runningMode !== null}
                data-submit-code="true"
                onClick={() => void execute(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 whitespace-nowrap"
              >
                {runningMode === 'submit' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Submit &amp; Judge
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Judge Results & Complexity Verdict Panel */}
      {lastSubmission && (
        <section
          aria-label="Judge Verdict and Complexity Report"
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {lastSubmission.ok ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              )}
              <div>
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  {lastSubmission.compileError
                    ? 'Syntax / Function Signature Error'
                    : lastSubmission.timedOut
                      ? 'Time Limit Exceeded'
                      : lastSubmission.runtimeError?'Execution failed':lastSubmission.ok
                        ? `Accepted · ${lastSubmission.passedCount}/${lastSubmission.totalCount} Tests Passed`
                        : `Partial Pass · ${lastSubmission.passedCount}/${lastSubmission.totalCount} Tests Passed`}
                </h4>
                <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {language==='javascript'?'Runtime':'Elapsed including setup'} · {lastSubmission.totalRuntimeMs.toFixed(2)} ms
                </p>
              </div>
            </div>

            {lastSubmission.ok && lastSubmission.totalCount === challenge.testCases.length && (
              <button
                type="button"
                onClick={onOpenSummary}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sky-600 px-4 text-xs font-bold text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 whitespace-nowrap"
              >
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                View Score &amp; Badges
              </button>
            )}
          </div>

          {(lastSubmission.compileError || lastSubmission.runtimeError) && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <code className="font-mono">{lastSubmission.compileError || lastSubmission.runtimeError}</code>
            </div>
          )}

          {lastSubmission.complexity.unmeasured?<p className="text-sm">Graded by output. Complexity targets are study guidance. Time and space were not classified.</p>:(
          <div className="grid gap-3 md:grid-cols-2">
            <div
              className={`rounded-xl border p-3.5 ${
                lastSubmission.complexity.timeOptimal
                  ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/25'
                  : 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  Time Complexity Judge
                </div>
                <span
                  className={`font-mono text-xs font-bold ${
                    lastSubmission.complexity.timeOptimal
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {lastSubmission.complexity.timeOptimal ? 'OPTIMAL' : 'CAN OPTIMIZE'}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
                  {lastSubmission.complexity.detectedTime}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  Target: {lastSubmission.complexity.targetTime}
                </span>
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      lastSubmission.complexity.timeOptimal ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${complexityBarPct(lastSubmission.complexity.detectedTime)}%` }}
                  />
                </div>
                <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {lastSubmission.complexity.timeReason}
                </p>
                {!lastSubmission.complexity.timeOptimal && (
                  <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                    Tip: {challenge.complexityTips.time}
                  </p>
                )}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                lastSubmission.complexity.spaceOptimal
                  ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/25'
                  : 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <Cpu className="h-4 w-4" aria-hidden="true" />
                  Space Complexity Judge
                </div>
                <span
                  className={`font-mono text-xs font-bold ${
                    lastSubmission.complexity.spaceOptimal
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {lastSubmission.complexity.spaceOptimal ? 'OPTIMAL' : 'CAN OPTIMIZE'}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
                  {lastSubmission.complexity.detectedSpace}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  Target: {lastSubmission.complexity.targetSpace}
                </span>
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      lastSubmission.complexity.spaceOptimal ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${complexityBarPct(lastSubmission.complexity.detectedSpace)}%` }}
                  />
                </div>
                <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {lastSubmission.complexity.spaceReason}
                </p>
                {!lastSubmission.complexity.spaceOptimal && (
                  <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                    Tip: {challenge.complexityTips.space}
                  </p>
                )}
              </div>
            </div>
          </div>

          )}
          {/* Empirical Scaling Points */}
          {lastSubmission.complexity.empiricalPoints.length >= 2 && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  Empirical Scaling Benchmark
                </span>
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                  Observed growth: {lastSubmission.complexity.empiricalTimeClass ?? 'N/A'}
                  {lastSubmission.complexity.empiricalRatio !== null
                    ? ` (${lastSubmission.complexity.empiricalRatio}x)`
                    : ''}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {lastSubmission.complexity.empiricalPoints.map((pt) => (
                  <div
                    key={pt.size}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-center font-mono dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      N = {pt.size}
                    </div>
                    <div className="text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {pt.avgMs < 0.01 ? '<0.01' : pt.avgMs.toFixed(2)} ms
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Individual Test Case Breakdown */}
          {lastSubmission.testResults.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {lastSubmission.testResults.map((tr) => (
                <div
                  key={tr.id}
                  className={`rounded-lg border p-2.5 text-xs ${
                    tr.passed
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20'
                      : 'border-rose-200 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100 truncate">
                      {tr.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                      )}
                      {tr.label}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {tr.hidden ? 'Edge' : 'Sample'}{language==='javascript'?' · '+tr.durationMs.toFixed(2)+'ms':''}
                    </span>
                  </div>
                  {!tr.passed && (
                    <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-rose-900 dark:text-rose-200">
                      {tr.error ? (
                        <div>Error: {tr.error}</div>
                      ) : (
                        <>
                          <div>Expected: {String(tr.expected)}</div>
                          <div>Got: {tr.actual === '__UNDEFINED__' ? 'undefined' : String(tr.actual)}</div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
