export type WorkflowStatus = 'draft' | 'ready' | 'running' | 'waiting_approval' | 'completed' | 'failed' | 'cancelled';
export type TaskStatus = 'pending' | 'running' | 'waiting_approval' | 'succeeded' | 'failed' | 'skipped' | 'compensated';
export type WorkflowTask = { id: string; title: string; dependsOn: string[]; requiresApproval?: boolean; idempotencyKey: string; retryLimit: number; status: TaskStatus; attempts: number };
export type WorkflowEvent = { id: string; workflowId: string; taskId: string; sequence: number; type: 'task.started' | 'task.succeeded' | 'task.failed' | 'approval.requested' | 'approval.granted' | 'approval.rejected' | 'task.compensated'; occurredAt: string };
export type MultimodalInput = { id: string; kind: 'text' | 'image' | 'audio' | 'video' | 'document'; mimeType: string; bytes: number; tenantId: string; consented: boolean; retentionClass: 'ephemeral' | 'standard' | 'regulated' };
export type ToolContract = { name: string; permission: string; sideEffecting: boolean; maxResultBytes: number };
export type ToolInvocation = { toolName: string; allowlist: ToolContract[]; approved: boolean; permissions: string[]; estimatedCost: number; remainingBudget: number; argumentBytes: number; maxArgumentBytes: number };
export type WorkflowCheckpoint = { workflowId: string; tenantId: string; version: number; sequence: number; tasks: WorkflowTask[]; savedAt: string };
export type ApprovalRequest = { task: WorkflowTask; approved: boolean; actorId: string; actorRoles: string[]; requiredRole: string; expiresAt: string; now: string };
const MAX_TASKS = 50;
export function validateWorkflow(tasks: WorkflowTask[]): string[] {
 const errors: string[] = [];
 if (!tasks.length) errors.push('Workflow must contain at least one task');
 if (tasks.length > MAX_TASKS) errors.push('Workflow exceeds the 50-task safety limit');
 const ids = new Set<string>();
 for (const task of tasks) {
  if (!task.id.trim() || ids.has(task.id)) errors.push('Task ids must be non-empty and unique: ' + task.id);
  ids.add(task.id);
  if (!task.title.trim()) errors.push('Task ' + task.id + ' requires a title');
  if (!task.idempotencyKey.trim()) errors.push('Task ' + task.id + ' requires an idempotency key');
  if (!Number.isInteger(task.retryLimit) || task.retryLimit < 0 || task.retryLimit > 5) errors.push('Task ' + task.id + ' retry limit must be between 0 and 5');
  if (!Number.isInteger(task.attempts) || task.attempts < 0 || task.attempts > task.retryLimit + 1) errors.push('Task ' + task.id + ' has an invalid attempt count');
  if (new Set(task.dependsOn).size !== task.dependsOn.length) errors.push('Task ' + task.id + ' contains duplicate dependencies');
 }
 for (const task of tasks) for (const dependency of task.dependsOn) {
  if (dependency === task.id) errors.push('Task ' + task.id + ' cannot depend on itself');
  else if (!ids.has(dependency)) errors.push('Task ' + task.id + ' has unknown dependency ' + dependency);
 }
 const visiting = new Set<string>(), visited = new Set<string>(), byId = new Map(tasks.map(task => [task.id, task]));
 const visit = (id: string) => {
  if (visiting.has(id)) { errors.push('Workflow contains a dependency cycle at ' + id); return; }
  if (visited.has(id)) return;
  visiting.add(id); byId.get(id)?.dependsOn.forEach(dep => { if (byId.has(dep)) visit(dep); });
  visiting.delete(id); visited.add(id);
 };
 tasks.forEach(task => visit(task.id));
 return [...new Set(errors)];
}
export function readyTasks(tasks: WorkflowTask[]): WorkflowTask[] {
 return tasks.filter(task => task.status === 'pending' && task.dependsOn.every(dep => tasks.some(candidate => candidate.id === dep && candidate.status === 'succeeded')));
}
export function startTask(task: WorkflowTask): WorkflowTask {
 if (task.status !== 'pending' && task.status !== 'failed') throw new Error('Only pending or failed tasks can start');
 if (task.attempts > task.retryLimit) throw new Error('Retry budget exhausted for ' + task.id);
 return { ...task, status: task.requiresApproval ? 'waiting_approval' : 'running', attempts: task.attempts + 1 };
}
export function resolveApproval(task: WorkflowTask, approved: boolean): WorkflowTask {
 if (task.status !== 'waiting_approval') throw new Error('Task is not waiting for approval');
 return { ...task, status: approved ? 'running' : 'skipped' };
}
export function resolveApprovalRequest(request: ApprovalRequest): WorkflowTask {
 if (request.task.status !== 'waiting_approval') throw new Error('Task is not waiting for approval');
 if (!request.actorId.trim()) throw new Error('Approval actor is required');
 if (!request.actorRoles.includes(request.requiredRole)) throw new Error('Approver lacks the required role');
 const expiry = Date.parse(request.expiresAt), now = Date.parse(request.now);
 if (!Number.isFinite(expiry) || !Number.isFinite(now) || now >= expiry) throw new Error('Approval request has expired or invalid timestamps');
 return { ...request.task, status: request.approved ? 'running' : 'skipped' };
}
export function finishTask(task: WorkflowTask, succeeded: boolean): WorkflowTask {
 if (task.status !== 'running') throw new Error('Only running tasks can finish');
 return { ...task, status: succeeded ? 'succeeded' : 'failed' };
}
export function applyIdempotency(task: WorkflowTask, completedKeys: string[]): { execute: boolean; reason: string } {
 return completedKeys.includes(task.idempotencyKey) ? { execute: false, reason: 'Duplicate execution suppressed by idempotency key' } : { execute: true, reason: 'New idempotent execution accepted' };
}
export function retryDelayMs(attempt: number, baseMs = 500, maxMs = 30000, jitterFraction = 0.2, random = 0.5): number {
 if (!Number.isInteger(attempt) || attempt < 1 || !Number.isFinite(baseMs) || baseMs < 0 || !Number.isFinite(maxMs) || maxMs < baseMs || jitterFraction < 0 || jitterFraction > 1 || random < 0 || random > 1) throw new Error('Invalid retry policy');
 const exponential = Math.min(maxMs, baseMs * (2 ** Math.min(attempt - 1, 20)));
 return Math.round(Math.min(maxMs, exponential * (1 - jitterFraction + 2 * jitterFraction * random)));
}
export function validateToolInvocation(invocation: ToolInvocation): string[] {
 const errors: string[] = [], contract = invocation.allowlist.find(tool => tool.name === invocation.toolName);
 if (!contract) errors.push('Tool is not in the server-side allowlist');
 else {
  if (!invocation.permissions.includes(contract.permission)) errors.push('Required tool permission is missing');
  if (contract.sideEffecting && !invocation.approved) errors.push('Side-effecting tool requires explicit approval');
  if (!Number.isInteger(contract.maxResultBytes) || contract.maxResultBytes < 1) errors.push('Tool result limit is invalid');
 }
 if (!Number.isFinite(invocation.estimatedCost) || invocation.estimatedCost < 0 || invocation.estimatedCost > invocation.remainingBudget) errors.push('Tool invocation exceeds the remaining run budget');
 if (!Number.isInteger(invocation.argumentBytes) || invocation.argumentBytes < 0 || invocation.argumentBytes > invocation.maxArgumentBytes) errors.push('Tool arguments exceed the configured size limit');
 return errors;
}
export function sanitizeToolResult(value: unknown, maxStringLength = 500, depth = 0): unknown {
 if (depth > 6) return '[truncated: maximum nesting depth]';
 if (typeof value === 'string') return value.length > maxStringLength ? value.slice(0, maxStringLength) + '…[truncated]' : value;
 if (Array.isArray(value)) return value.slice(0, 50).map(item => sanitizeToolResult(item, maxStringLength, depth + 1));
 if (value && typeof value === 'object') {
  const output: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>).slice(0, 50)) output[key] = /password|secret|token|authorization|api.?key|credential/i.test(key) ? '[REDACTED]' : sanitizeToolResult(child, maxStringLength, depth + 1);
  return output;
 }
 if (typeof value === 'number' && !Number.isFinite(value)) return null;
 return value;
}
export function validateMultimodalInput(input: MultimodalInput, trustedTenantId: string, maxBytes = 20000000): string[] {
 const errors: string[] = [];
 if (!input.id.trim()) errors.push('Input id is required');
 if (!input.tenantId || input.tenantId !== trustedTenantId) errors.push('Tenant scope mismatch');
 if (!input.consented) errors.push('Explicit consent is required before processing this media');
 if (!/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(input.mimeType)) errors.push('A valid MIME type is required');
 if (!Number.isFinite(input.bytes) || input.bytes < 0 || input.bytes > maxBytes) errors.push('Media size is outside the allowed limit');
 if (input.kind === 'audio' && !input.mimeType.startsWith('audio/')) errors.push('Audio input requires an audio MIME type');
 if (input.kind === 'image' && !input.mimeType.startsWith('image/')) errors.push('Image input requires an image MIME type');
 if (input.kind === 'video' && !input.mimeType.startsWith('video/')) errors.push('Video input requires a video MIME type');
 if (input.kind === 'document' && !['application/', 'text/'].some(prefix => input.mimeType.startsWith(prefix))) errors.push('Document input requires an application or text MIME type');
 return errors;
}
export function compensationPlan(tasks: WorkflowTask[]): string[] {
 return [...tasks].reverse().filter(task => task.status === 'succeeded').map(task => task.id);
}
export function buildCheckpoint(workflowId: string, tenantId: string, version: number, sequence: number, tasks: WorkflowTask[], savedAt: string): WorkflowCheckpoint {
 if (!workflowId.trim() || !tenantId.trim() || !Number.isInteger(version) || version < 1 || !Number.isInteger(sequence) || sequence < 0 || !Number.isFinite(Date.parse(savedAt))) throw new Error('Checkpoint metadata is invalid');
 const errors = validateWorkflow(tasks);
 if (errors.length) throw new Error('Cannot checkpoint invalid workflow: ' + errors.join('; '));
 return { workflowId, tenantId, version, sequence, tasks: tasks.map(task => ({ ...task, dependsOn: [...task.dependsOn] })), savedAt };
}
export function restoreCheckpoint(checkpoint: WorkflowCheckpoint, trustedTenantId: string, expectedVersion: number): WorkflowTask[] {
 if (checkpoint.tenantId !== trustedTenantId) throw new Error('Checkpoint tenant scope mismatch');
 if (checkpoint.version !== expectedVersion) throw new Error('Checkpoint workflow version mismatch');
 const errors = validateWorkflow(checkpoint.tasks);
 if (errors.length) throw new Error('Checkpoint contains invalid workflow state: ' + errors.join('; '));
 return checkpoint.tasks.map(task => ({ ...task, dependsOn: [...task.dependsOn] }));
}
export function transitionWorkflow(current: WorkflowStatus, next: WorkflowStatus): WorkflowStatus {
 const allowed: Record<WorkflowStatus, WorkflowStatus[]> = { draft: ['ready','cancelled'], ready: ['running','cancelled'], running: ['waiting_approval','completed','failed','cancelled'], waiting_approval: ['running','failed','cancelled'], completed: [], failed: ['ready','cancelled'], cancelled: [] };
 if (!allowed[current].includes(next)) throw new Error('Invalid workflow transition: ' + current + ' -> ' + next);
 return next;
}
export function buildAgentWorkflowPlan(input: { hasMedia: boolean; externalSideEffect: boolean; sensitiveData: boolean; longRunning: boolean }): string[] {
 const plan = ['Authenticate and derive tenant, actor and workflow scope on the server', 'Normalize input into typed, size-limited, consent-aware artifacts'];
 if (input.hasMedia) plan.push('Run modality-specific extraction, provenance checks and confidence scoring');
 plan.push('Create a versioned workflow graph with dependencies, budgets and idempotency keys');
 if (input.sensitiveData) plan.push('Apply data minimization, purpose limitation, redaction and retention policy');
 if (input.externalSideEffect) plan.push('Pause for a human approval before irreversible external side effects');
 if (input.longRunning) plan.push('Persist checkpoints and events; resume safely after worker restart');
 plan.push('Retry only transient failures with bounded exponential backoff and jitter');
 plan.push('Compensate reversible completed actions in reverse order');
 plan.push('Emit an auditable trace with redacted inputs, decisions, approvals and terminal outcome');
 return plan;
}
