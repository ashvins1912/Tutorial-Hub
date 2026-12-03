import test from 'node:test';
import assert from 'node:assert/strict';
import { getAgentToolCatalog, runAgentToolCalls } from '../src/features/ai-academy/services/aiAcademyAgentToolCallingLab.ts';

test('tool catalog declares state-changing actions as confirmation-required', () => {
  const catalog = getAgentToolCatalog();
  assert.equal(catalog.find((tool) => tool.name === 'create_ticket')?.requiresConfirmation, true);
  assert.equal(catalog.find((tool) => tool.name === 'calculator')?.requiresConfirmation, false);
});

test('unknown and disallowed tools are rejected before execution', () => {
  const result = runAgentToolCalls([
    { id: 'unknown', tool: 'shell', input: { command: 'whoami' } },
    { id: 'not-allowed', tool: 'calculator', input: { expression: '1+1' } },
  ], { allowedTools: [] });
  assert.equal(result.results.unknown.ok, false);
  assert.equal(result.results['not-allowed'].error, 'Tool permission denied.');
  assert.ok(result.trace.every((event) => event.status === 'denied'));
});

test('state-changing tool pauses the plan until the exact call is confirmed', () => {
  const calls = [
    { id: 'ticket', tool: 'create_ticket', input: { title: 'Test', description: 'Example' } },
    { id: 'later', tool: 'calculator', input: { expression: '2+2' } },
  ];
  const pending = runAgentToolCalls(calls, { allowedTools: ['create_ticket', 'calculator'] });
  assert.equal(pending.stopped, true);
  assert.equal(pending.results.ticket.error, 'User confirmation required.');
  assert.equal(pending.results.later, undefined);
  const confirmed = runAgentToolCalls(calls, { allowedTools: ['create_ticket', 'calculator'], confirmedCallIds: ['ticket'] });
  assert.equal(confirmed.results.ticket.ok, true);
  assert.equal(confirmed.results.later.output, 4);
});

test('retryable failures retry within configured bound and recover', () => {
  const result = runAgentToolCalls([
    { id: 'calc', tool: 'calculator', input: { expression: '(12 * 3) / 2' } },
  ], { allowedTools: ['calculator'], failFirstAttemptFor: ['calc'], maxRetries: 1 });
  assert.equal(result.results.calc.output, 18);
  assert.deepEqual(result.trace.map((event) => event.status), ['started', 'retrying', 'succeeded']);
});

test('calculator rejects code-like input and handles division by zero', () => {
  const result = runAgentToolCalls([
    { id: 'code', tool: 'calculator', input: { expression: 'process.exit()' } },
    { id: 'zero', tool: 'calculator', input: { expression: '8/0' } },
  ], { allowedTools: ['calculator'] });
  assert.equal(result.results.code.ok, false);
  assert.equal(result.results.zero.ok, false);
  assert.match(result.results.zero.error ?? '', /zero/);
});

test('duplicate call IDs are rejected and execution is bounded to eight calls', () => {
  const duplicate = runAgentToolCalls([
    { id: 'same', tool: 'calculator', input: { expression: '1+1' } },
    { id: 'same', tool: 'calculator', input: { expression: '2+2' } },
  ], { allowedTools: ['calculator'] });
  assert.equal(duplicate.trace.find((event) => event.callId === 'same' && event.status === 'denied')?.status, 'denied');
  const many = Array.from({ length: 10 }, (_, index) => ({ id: String(index), tool: 'calculator', input: { expression: '1+1' } }));
  const bounded = runAgentToolCalls(many, { allowedTools: ['calculator'] });
  assert.equal(Object.keys(bounded.results).length, 8);
  assert.equal(bounded.trace.at(-1)?.callId, 'limit');
});
