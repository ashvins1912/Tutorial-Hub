import test from 'node:test';
import assert from 'node:assert/strict';
import { MCP_PROTOCOL_VERSION, createMcpSession, processMcpMessage, runMcpHappyPath } from '../src/features/ai-academy/services/aiAcademyMcpProtocolLab.ts';

const request = (id, method, params = {}) => ({ jsonrpc: '2.0', id, method, params });

test('initialize negotiates the protocol version and advertises server capabilities', () => {
  const result = processMcpMessage(request('init-1', 'initialize', { protocolVersion: MCP_PROTOCOL_VERSION }));
  assert.equal(result.response?.id, 'init-1');
  assert.equal(result.state.initialized, true);
  assert.equal(result.state.negotiatedVersion, MCP_PROTOCOL_VERSION);
  assert.equal(result.response?.result?.capabilities?.tools?.listChanged, false);
});

test('unsupported protocol versions and malformed JSON-RPC are rejected', () => {
  const unsupported = processMcpMessage(request(1, 'initialize', { protocolVersion: '2099-01-01' }));
  assert.equal(unsupported.response?.error?.code, -32002);
  const malformed = processMcpMessage({ jsonrpc: '1.0', id: 2, method: 'ping' });
  assert.equal(malformed.response?.error?.code, -32600);
});

test('initialized notification has no id and produces no response', () => {
  const initialized = processMcpMessage(request(1, 'initialize', { protocolVersion: MCP_PROTOCOL_VERSION }));
  const result = processMcpMessage({ jsonrpc: '2.0', method: 'notifications/initialized' }, initialized.state);
  assert.equal(result.response, null);
  assert.match(result.trace.join(' '), /no response/i);
});

test('methods require initialization and unknown methods return method-not-found', () => {
  assert.equal(processMcpMessage(request(1, 'tools/list')).response?.error?.code, -32002);
  const initialized = processMcpMessage(request(1, 'initialize', { protocolVersion: MCP_PROTOCOL_VERSION }));
  assert.equal(processMcpMessage(request(2, 'missing/method'), initialized.state).response?.error?.code, -32601);
});

test('tools/list and tools/call preserve request ids and validate arguments', () => {
  const initialized = processMcpMessage(request(7, 'initialize', { protocolVersion: MCP_PROTOCOL_VERSION }));
  const listed = processMcpMessage(request('tools', 'tools/list'), initialized.state);
  assert.equal(listed.response?.id, 'tools');
  assert.ok(listed.response?.result?.tools?.some((tool) => tool.name === 'add_numbers'));
  const called = processMcpMessage(request(8, 'tools/call', { name: 'add_numbers', arguments: { a: 20, b: 22 } }), listed.state);
  assert.equal(called.response?.id, 8);
  assert.equal(called.response?.result?.content?.[0]?.text, '42');
  assert.equal(processMcpMessage(request(9, 'tools/call', { name: 'add_numbers', arguments: { a: '20', b: 22 } }), listed.state).response?.error?.code, -32602);
});

test('tool allowlist is enforced and tool notifications never execute', () => {
  const state = { ...createMcpSession([]), initialized: true, negotiatedVersion: MCP_PROTOCOL_VERSION };
  const denied = processMcpMessage(request(1, 'tools/call', { name: 'add_numbers', arguments: { a: 1, b: 2 } }), state);
  assert.equal(denied.response?.error?.code, -32001);
  const notification = processMcpMessage({ jsonrpc: '2.0', method: 'tools/call', params: { name: 'add_numbers', arguments: { a: 1, b: 2 } } }, state);
  assert.equal(notification.response, null);
});

test('happy path demonstrates initialize, notification, discovery and execution', () => {
  const result = runMcpHappyPath();
  assert.equal(result.length, 4);
  assert.equal(result[0].response?.result?.protocolVersion, MCP_PROTOCOL_VERSION);
  assert.equal(result[1].response, null);
  assert.equal(result[3].response?.result?.content?.[0]?.text, '42');
});
