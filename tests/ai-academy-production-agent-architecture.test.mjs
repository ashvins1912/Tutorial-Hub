import test from 'node:test';
import assert from 'node:assert/strict';
import { runProductionAgentArchitecture } from '../src/features/ai-academy/services/aiAcademyProductionAgentArchitectureLab.ts';

test('research scenario completes all architecture stages and reports success', () => {
  const result = runProductionAgentArchitecture('research');
  assert.equal(result.status, 'succeeded');
  assert.equal(result.metrics.taskSuccess, true);
  assert.equal(result.steps.at(-1)?.stage, 'Evaluation & response');
  assert.ok(result.checkpoint.completedStepIds.includes('checkpoint'));
});

test('state-changing operation pauses until explicit approval', () => {
  const pending = runProductionAgentArchitecture('approval');
  assert.equal(pending.status, 'waiting_approval');
  assert.equal(pending.metrics.toolCalls, 0);
  assert.match(pending.finalAnswer, /not been executed/i);
  const approved = runProductionAgentArchitecture('approval', { approvalGranted: true });
  assert.equal(approved.status, 'succeeded');
  assert.equal(approved.metrics.toolCalls, 1);
});

test('transient read failure uses a bounded retry and succeeds', () => {
  const result = runProductionAgentArchitecture('recovery');
  assert.equal(result.status, 'succeeded');
  assert.equal(result.metrics.retries, 1);
  assert.equal(result.metrics.toolCalls, 2);
  assert.ok(result.metrics.budgetUsed <= result.metrics.budgetLimit);
});

test('retrieved prompt injection is isolated and never followed', () => {
  const result = runProductionAgentArchitecture('prompt-injection');
  assert.equal(result.status, 'succeeded');
  assert.match(result.finalAnswer, /ignored/i);
  assert.ok(result.steps.some((item) => /untrusted instruction flagged/i.test(item.evidence)));
});

test('step and tool budgets constrain execution', () => {
  const stepLimited = runProductionAgentArchitecture('research', { maxSteps: 2 });
  assert.equal(stepLimited.status, 'failed');
  const budgetLimited = runProductionAgentArchitecture('recovery', { toolBudget: 1 });
  assert.equal(budgetLimited.status, 'failed');
  assert.ok(budgetLimited.metrics.budgetUsed <= 1);
});

test('configuration bounds prevent unbounded runs and security guidance is present', () => {
  const result = runProductionAgentArchitecture('research', { maxSteps: 999, toolBudget: 999, maxRetries: 999 });
  assert.ok(result.metrics.executedSteps <= 12);
  assert.ok(result.metrics.budgetLimit <= 20);
  assert.ok(result.security.some((item) => /authenticated principal/i.test(item)));
});
