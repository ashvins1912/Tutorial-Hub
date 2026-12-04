import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCheckpoint, resolveApprovalRequest, retryDelayMs, validateToolInvocation,
  startTask, type WorkflowTask
} from '../src/features/ai-academy/services/aiAcademyMultimodalWorkflow.ts';

const task: WorkflowTask = {
  id: 'approval-task', title: 'Approve action', dependsOn: [], idempotencyKey: 'key-approval',
  retryLimit: 1, status: 'waiting_approval', attempts: 1, requiresApproval: true
};

test('approval decision requires actor, role and unexpired request', () => {
  const base = { task, actorId: 'reviewer-1', actorRoles: ['finance.approve'], requiredRole: 'finance.approve', expiresAt: '2026-12-05T00:00:00Z', now: '2026-12-04T00:00:00Z' };
  assert.equal(resolveApprovalRequest({ ...base, approved: true }).status, 'running');
  assert.equal(resolveApprovalRequest({ ...base, approved: false }).status, 'skipped');
  assert.throws(() => resolveApprovalRequest({ ...base, actorRoles: ['reader'], approved: true }), /required role/);
  assert.throws(() => resolveApprovalRequest({ ...base, now: '2026-12-06T00:00:00Z', approved: true }), /expired/);
});

test('retry delay is bounded, deterministic with supplied jitter and validates policy', () => {
  assert.equal(retryDelayMs(1), 500);
  assert.equal(retryDelayMs(3, 500, 30000, 0.2, 1), 2400);
  assert.equal(retryDelayMs(20, 500, 1200), 1200);
  assert.throws(() => retryDelayMs(0), /Invalid retry policy/);
});

test('tool invocation checks allowlist, permission, approval, budget and argument size', () => {
  const allowlist = [{ name: 'send', permission: 'payments.write', sideEffecting: true, maxResultBytes: 4096 }];
  const valid = { toolName: 'send', allowlist, approved: true, permissions: ['payments.write'], estimatedCost: 2, remainingBudget: 3, argumentBytes: 128, maxArgumentBytes: 256 };
  assert.deepEqual(validateToolInvocation(valid), []);
  assert.ok(validateToolInvocation({ ...valid, approved: false }).some(x => x.includes('approval')));
  assert.ok(validateToolInvocation({ ...valid, permissions: [] }).some(x => x.includes('permission')));
  assert.ok(validateToolInvocation({ ...valid, estimatedCost: 4 }).some(x => x.includes('budget')));
  assert.ok(validateToolInvocation({ ...valid, argumentBytes: 512 }).some(x => x.includes('size')));
  assert.ok(validateToolInvocation({ ...valid, toolName: 'shell' }).some(x => x.includes('allowlist')));
});

test('checkpoint validates metadata and clones task dependencies', () => {
  const tasks = [{ ...task, status: 'pending' as const, attempts: 0 }];
  const checkpoint = buildCheckpoint('wf-1', 'tenant-1', 1, 3, tasks, '2026-12-04T00:00:00Z');
  assert.equal(checkpoint.workflowId, 'wf-1');
  assert.notEqual(checkpoint.tasks[0].dependsOn, tasks[0].dependsOn);
  assert.throws(() => buildCheckpoint('', 'tenant-1', 1, 3, tasks, '2026-12-04T00:00:00Z'), /metadata/);
  assert.throws(() => buildCheckpoint('wf-1', 'tenant-1', 0, 3, tasks, '2026-12-04T00:00:00Z'), /metadata/);
});
