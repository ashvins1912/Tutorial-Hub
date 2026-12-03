export const MCP_PROTOCOL_VERSION = '2025-06-18';
export type JsonRpcId = string | number;
export type JsonRpcMessage = { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };
export type McpSessionState = { initialized: boolean; negotiatedVersion: string | null; allowedTools: string[] };
export type McpExchange = { response: Record<string, unknown> | null; state: McpSessionState; trace: string[] };

const TOOLS = [
  { name: 'search_knowledge', description: 'Search a fixed, local learning knowledge base.', inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'], additionalProperties: false } },
  { name: 'add_numbers', description: 'Add two finite numbers in a local demonstration.', inputSchema: { type: 'object', properties: { a: { type: 'number' }, b: { type: 'number' } }, required: ['a', 'b'], additionalProperties: false } },
];

const rpcError = (id: JsonRpcId, code: number, message: string) => ({ jsonrpc: '2.0', id, error: { code, message } });
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export function createMcpSession(allowedTools: string[] = ['search_knowledge', 'add_numbers']): McpSessionState {
  return { initialized: false, negotiatedVersion: null, allowedTools: [...allowedTools] };
}

export function processMcpMessage(message: JsonRpcMessage, current: McpSessionState = createMcpSession()): McpExchange {
  const state = { ...current, allowedTools: [...current.allowedTools] };
  const trace: string[] = [];
  if (message.jsonrpc !== '2.0' || typeof message.method !== 'string' || (message.id !== undefined && !(typeof message.id === 'string' || (typeof message.id === 'number' && Number.isFinite(message.id))))) {
    return { response: message.id === undefined ? null : rpcError(message.id as JsonRpcId, -32600, 'Invalid Request.'), state, trace: ['Rejected malformed JSON-RPC 2.0 request.'] };
  }
  const notification = message.id === undefined;
  const id = message.id as JsonRpcId;
  const params = isRecord(message.params) ? message.params : {};
  const respond = (result: Record<string, unknown>): Record<string, unknown> => ({ jsonrpc: '2.0', id, result });
  const fail = (code: number, reason: string): McpExchange => ({ response: notification ? null : rpcError(id, code, reason), state, trace: [...trace, reason] });

  if (message.method === 'notifications/initialized') {
    if (!notification) return fail(-32600, 'Initialized notification must not include an id.');
    if (!state.initialized) return { response: null, state, trace: ['Ignored initialized notification before successful negotiation.'] };
    return { response: null, state, trace: ['Client acknowledged initialization; notification receives no response.'] };
  }
  if (message.method === 'initialize') {
    if (notification) return fail(-32600, 'Initialize must be a request with an id.');
    if (state.initialized) return fail(-32600, 'Session is already initialized.');
    const version = params.protocolVersion;
    if (typeof version !== 'string' || !version) return fail(-32602, 'protocolVersion is required.');
    const supported = [MCP_PROTOCOL_VERSION];
    if (!supported.includes(version)) return fail(-32002, `Unsupported protocol version: ${version}.`);
    state.initialized = true;
    state.negotiatedVersion = version;
    trace.push(`Negotiated protocol version ${version}.`, 'Server capabilities: tools and resources; prompts are not advertised.');
    return { response: respond({ protocolVersion: version, capabilities: { tools: { listChanged: false }, resources: { subscribe: false, listChanged: false } }, serverInfo: { name: 'AI Academy MCP Demo Server', version: '1.0.0' } }), state, trace };
  }
  if (!state.initialized) return fail(-32002, 'Initialize the session before calling MCP methods.');
  if (message.method === 'ping') return notification ? { response: null, state, trace: ['Ping notification accepted without a response.'] } : { response: respond({}), state, trace: ['Ping acknowledged.'] };
  if (message.method === 'tools/list') {
    if (notification) return { response: null, state, trace: ['tools/list is a request; notification ignored without a response.'] };
    return { response: respond({ tools: TOOLS }), state, trace: ['Returned the server tool catalogue and input schemas.'] };
  }
  if (message.method === 'resources/list') {
    if (notification) return { response: null, state, trace: ['resources/list notification ignored without a response.'] };
    return { response: respond({ resources: [{ uri: 'academy://security/tool-boundaries', name: 'Tool security boundaries', mimeType: 'text/plain' }] }), state, trace: ['Returned one read-only demonstration resource.'] };
  }
  if (message.method === 'prompts/list') {
    if (notification) return { response: null, state, trace: ['prompts/list notification ignored without a response.'] };
    return { response: respond({ prompts: [] }), state, trace: ['No prompts are exposed by this demo server.'] };
  }
  if (message.method === 'tools/call') {
    if (notification) return { response: null, state, trace: ['tools/call requires a request id; no execution performed.'] };
    const name = params.name;
    const args = params.arguments;
    if (typeof name !== 'string' || !isRecord(args)) return fail(-32602, 'Tool name and object arguments are required.');
    const tool = TOOLS.find((item) => item.name === name);
    if (!tool) return fail(-32602, `Unknown tool: ${name}.`);
    if (!state.allowedTools.includes(name)) return fail(-32001, `Permission denied for tool: ${name}.`);
    if (name === 'search_knowledge') {
      if (typeof args.query !== 'string' || !args.query.trim() || Object.keys(args).some((key) => key !== 'query')) return fail(-32602, 'search_knowledge requires only a non-empty query string.');
      trace.push('Validated tool name, allowlist permission and query schema.');
      return { response: respond({ content: [{ type: 'text', text: 'Local demo result: validate tool schemas, permissions, ownership and untrusted outputs.' }], isError: false }), state, trace };
    }
    if (typeof args.a !== 'number' || !Number.isFinite(args.a) || typeof args.b !== 'number' || !Number.isFinite(args.b) || Object.keys(args).some((key) => key !== 'a' && key !== 'b')) return fail(-32602, 'add_numbers requires finite numeric a and b only.');
    trace.push('Validated tool name, allowlist permission and numeric argument schema.');
    return { response: respond({ content: [{ type: 'text', text: String(args.a + args.b) }], isError: false }), state, trace };
  }
  return fail(-32601, `Method not found: ${message.method}.`);
}

export function runMcpHappyPath() {
  let state = createMcpSession();
  const messages: JsonRpcMessage[] = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: MCP_PROTOCOL_VERSION, capabilities: { tools: {} }, clientInfo: { name: 'academy-demo', version: '1.0' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'add_numbers', arguments: { a: 17, b: 25 } } },
  ];
  return messages.map((message) => {
    const exchange = processMcpMessage(message, state);
    state = exchange.state;
    return { method: message.method, requestId: message.id ?? null, response: exchange.response, trace: exchange.trace };
  });
}
