export type AgentToolName = 'search_docs' | 'calculator' | 'read_profile' | 'create_ticket';
export type ToolCall = { id: string; tool: string; input: Record<string, unknown> };
export type ToolResult = { ok: boolean; output?: unknown; error?: string; retryable?: boolean };
export type TraceEvent = {
  step: number;
  callId: string;
  tool: string;
  status: 'started' | 'denied' | 'awaiting_confirmation' | 'succeeded' | 'retrying' | 'failed';
  detail: string;
};
export type AgentRunOptions = {
  allowedTools: AgentToolName[];
  confirmedCallIds?: string[];
  maxRetries?: number;
  failFirstAttemptFor?: string[];
};
export type AgentRunResult = { trace: TraceEvent[]; results: Record<string, ToolResult>; stopped: boolean };

const READ_ONLY_TOOLS: AgentToolName[] = ['search_docs', 'calculator', 'read_profile'];
const TOOL_SCHEMAS: Record<AgentToolName, string> = {
  search_docs: 'Search a fixed sample knowledge base. Input: query:string',
  calculator: 'Evaluate a restricted arithmetic expression. Input: expression:string',
  read_profile: 'Read a sample learner profile. Input: field:"name"|"level"',
  create_ticket: 'Create a sample support ticket. Input: title:string, description:string. Requires explicit confirmation.',
};

export function getAgentToolCatalog() {
  return (Object.keys(TOOL_SCHEMAS) as AgentToolName[]).map((name) => ({
    name,
    description: TOOL_SCHEMAS[name],
    requiresConfirmation: !READ_ONLY_TOOLS.includes(name),
  }));
}

function calculate(expression: string): number {
  if (!/^[0-9+*/().%\\s-]+$/.test(expression) || !expression.trim()) throw new Error('Only basic arithmetic characters are accepted.');
  // No eval: parse a deliberately small arithmetic grammar.
  const tokens = expression.match(/\\d+(?:\\.\\d+)?|[()+*/%-]/g) ?? [];
  if (tokens.join('') !== expression.replace(/\\s/g, '')) throw new Error('Invalid arithmetic expression.');
  let index = 0;
  const parsePrimary = (): number => {
    if (tokens[index] === '-') { index++; return -parsePrimary(); }
    if (tokens[index] === '(') {
      index++;
      const value = parseExpression();
      if (tokens[index++] !== ')') throw new Error('Missing closing parenthesis.');
      return value;
    }
    const value = Number(tokens[index++]);
    if (!Number.isFinite(value)) throw new Error('Expected a number.');
    return value;
  };
  const parseTerm = (): number => {
    let value = parsePrimary();
    while (['*', '/', '%'].includes(tokens[index])) {
      const operator = tokens[index++];
      const right = parsePrimary();
      if ((operator === '/' || operator === '%') && right === 0) throw new Error('Division by zero.');
      value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
    }
    return value;
  };
  const parseExpression = (): number => {
    let value = parseTerm();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const operator = tokens[index++];
      const right = parseTerm();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  };
  const result = parseExpression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid or incomplete arithmetic expression.');
  return result;
}

function executeTool(tool: AgentToolName, input: Record<string, unknown>): ToolResult {
  if (tool === 'calculator') {
    if (typeof input.expression !== 'string' || input.expression.length > 120) return { ok: false, error: 'Provide an arithmetic expression under 120 characters.' };
    try { return { ok: true, output: calculate(input.expression) }; }
    catch (error) { return { ok: false, error: error instanceof Error ? error.message : 'Calculation failed.' }; }
  }
  if (tool === 'search_docs') {
    const query = typeof input.query === 'string' ? input.query.trim().toLowerCase() : '';
    if (!query) return { ok: false, error: 'A search query is required.' };
    const docs = [
      { title: 'RAG security', text: 'Derive tenant identity on the server and filter every retrieval by owner.' },
      { title: 'Context windows', text: 'Reserve output capacity and prioritize current instructions over old history.' },
      { title: 'Tool calling', text: 'Validate tool names, schemas, permissions and results at every boundary.' },
    ];
    return { ok: true, output: docs.filter((doc) => (doc.title + ' ' + doc.text).toLowerCase().includes(query.split(/\\s+/)[0])).slice(0, 3) };
  }
  if (tool === 'read_profile') {
    const field = input.field;
    if (field === 'name') return { ok: true, output: 'Sample learner' };
    if (field === 'level') return { ok: true, output: 'Intermediate' };
    return { ok: false, error: 'Unsupported profile field.' };
  }
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  if (!title || !description) return { ok: false, error: 'Ticket title and description are required.' };
  return { ok: true, output: { ticketId: 'DEMO-1042', title, status: 'created in local simulation only' } };
}

export function runAgentToolCalls(calls: ToolCall[], options: AgentRunOptions): AgentRunResult {
  const trace: TraceEvent[] = [];
  const results: Record<string, ToolResult> = {};
  const seen = new Set<string>();
  const maxRetries = Math.max(0, Math.min(2, Math.floor(options.maxRetries ?? 1)));
  let stopped = false;

  calls.slice(0, 8).forEach((call, index) => {
    if (stopped) return;
    const tool = call.tool as AgentToolName;
    const step = index + 1;
    if (!call.id || seen.has(call.id)) {
      trace.push({ step, callId: call.id || 'missing-id', tool: call.tool, status: 'denied', detail: 'Call IDs must be present and unique; duplicate calls are rejected.' });
      results[call.id || 'missing-id'] = { ok: false, error: 'Missing or duplicate call ID.' };
      return;
    }
    seen.add(call.id);
    if (!Object.prototype.hasOwnProperty.call(TOOL_SCHEMAS, tool) || !options.allowedTools.includes(tool)) {
      trace.push({ step, callId: call.id, tool: call.tool, status: 'denied', detail: 'Tool is unknown or not present in the caller allowlist.' });
      results[call.id] = { ok: false, error: 'Tool permission denied.' };
      return;
    }
    if (!READ_ONLY_TOOLS.includes(tool) && !options.confirmedCallIds?.includes(call.id)) {
      trace.push({ step, callId: call.id, tool, status: 'awaiting_confirmation', detail: 'This action changes state and requires explicit user confirmation.' });
      results[call.id] = { ok: false, error: 'User confirmation required.' };
      stopped = true;
      return;
    }
    let result: ToolResult = { ok: false, error: 'Tool did not run.' };
    let attempt = 0;
    while (attempt <= maxRetries) {
      trace.push({ step, callId: call.id, tool, status: attempt === 0 ? 'started' : 'retrying', detail: attempt === 0 ? 'Schema and permission checks passed.' : `Retry attempt ${attempt} after a retryable failure.` });
      if (attempt === 0 && options.failFirstAttemptFor?.includes(call.id)) {
        result = { ok: false, error: 'Simulated transient tool timeout.', retryable: true };
      } else {
        result = executeTool(tool, call.input);
      }
      if (result.ok || !result.retryable || attempt === maxRetries) break;
      attempt++;
    }
    results[call.id] = result;
    trace.push({ step, callId: call.id, tool, status: result.ok ? 'succeeded' : 'failed', detail: result.ok ? 'Tool returned a validated result.' : result.error ?? 'Tool failed.' });
  });
  if (calls.length > 8) trace.push({ step: 9, callId: 'limit', tool: 'orchestrator', status: 'denied', detail: 'Run stopped at the eight-call safety limit.' });
  return { trace, results, stopped };
}
