export type WorkflowStatus = 'draft' | 'ready' | 'running' | 'waiting_approval' | 'completed' | 'failed' | 'cancelled';
export type TaskStatus = 'pending' | 'running' | 'waiting_approval' | 'succeeded' | 'failed' | 'skipped' | 'compensated';
export type WorkflowTask = { id: string; title: string; dependsOn: string[]; requiresApproval?: boolean; idempotencyKey: string; retryLimit: number; status: TaskStatus; attempts: number };
export type WorkflowEvent = { id: string; workflowId: string; taskId: string; sequence: number; type: 'task.started' | 'task.succeeded' | 'task.failed' | 'approval.requested' | 'approval.granted' | 'approval.rejected' | 'task.compensated'; occurredAt: string };
export type MultimodalInput = { id: string; kind: 'text' | 'image' | 'audio' | 'video' | 'document'; mimeType: string; bytes: number; tenantId: string; consented: boolean; retentionClass: 'ephemeral' | 'standard' | 'regulated' };
const terminal = new Set<TaskStatus>(['succeeded','failed','skipped','compensated']);
export function validateWorkflow(tasks: WorkflowTask[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const task of tasks) {
    if (!task.id.trim() || ids.has(task.id)) errors.push('Task ids must be non-empty and unique: ' + task.id);
    ids.add(task.id);
    if (!task.idempotencyKey.trim()) errors.push('Task ' + task.id + ' requires an idempotency key');
    if (!Number.isInteger(task.retryLimit) || task.retryLimit < 0 || task.retryLimit > 5) errors.push('Task ' + task.id + ' retry limit must be between 0 and 5');
  }
  for (const task of tasks) for (const dependency of task.dependsOn) if (!tasks.some((candidate) => candidate.id === dependency)) errors.push('Task ' + task.id + ' has unknown dependency ' + dependency);
  const visiting = new Set<string>(), visited = new Set<string>();
  const visit = (id: string) => {
    if (visiting.has(id)) { errors.push('Workflow contains a dependency cycle at ' + id); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    const task = tasks.find((candidate) => candidate.id === id);
    task?.dependsOn.forEach(visit);
    visiting.delete(id); visited.add(id);
  };
  tasks.forEach((task) => visit(task.id));
  return [...new Set(errors)];
}
export function readyTasks(tasks: WorkflowTask[]): WorkflowTask[] {
  return tasks.filter((task) => task.status === 'pending' && task.dependsOn.every((dependency) => tasks.some((candidate) => candidate.id === dependency && candidate.status === 'succeeded')));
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
export function finishTask(task: WorkflowTask, succeeded: boolean): WorkflowTask {
  if (task.status !== 'running') throw new Error('Only running tasks can finish');
  return { ...task, status: succeeded ? 'succeeded' : 'failed' };
}
export function applyIdempotency(task: WorkflowTask, completedKeys: string[]): { execute: boolean; reason: string } {
  if (completedKeys.includes(task.idempotencyKey)) return { execute: false, reason: 'Duplicate execution suppressed by idempotency key' };
  return { execute: true, reason: 'New idempotent execution accepted' };
}
export function validateMultimodalInput(input: MultimodalInput, trustedTenantId: string, maxBytes = 20_000_000): string[] {
  const errors: string[] = [];
  if (!input.id.trim()) errors.push('Input id is required');
  if (!input.tenantId || input.tenantId !== trustedTenantId) errors.push('Tenant scope mismatch');
  if (!input.consented) errors.push('Explicit consent is required before processing this media');
  if (!input.mimeType.includes('/')) errors.push('A valid MIME type is required');
  if (!Number.isFinite(input.bytes) || input.bytes < 0 || input.bytes > maxBytes) errors.push('Media size is outside the allowed limit');
  if (input.kind === 'audio' && !input.mimeType.startsWith('audio/')) errors.push('Audio input requires an audio MIME type');
  if (input.kind === 'image' && !input.mimeType.startsWith('image/')) errors.push('Image input requires an image MIME type');
  if (input.kind === 'video' && !input.mimeType.startsWith('video/')) errors.push('Video input requires a video MIME type');
  return errors;
}
export function compensationPlan(tasks: WorkflowTask[]): string[] {
  return [...tasks].reverse().filter((task) => task.status === 'succeeded').map((task) => task.id);
}
export function transitionWorkflow(current: WorkflowStatus, next: WorkflowStatus): WorkflowStatus {
  const allowed: Record<WorkflowStatus, WorkflowStatus[]> = {
    draft:['ready','cancelled'], ready:['running','cancelled'], running:['waiting_approval','completed','failed','cancelled'],
    waiting_approval:['running','failed','cancelled'], completed:[], failed:['ready','cancelled'], cancelled:[]
  };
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
  plan.push('Retry only transient failures; deduplicate side effects and compensate completed reversible steps');
  plan.push('Emit an auditable trace with redacted inputs, decisions, approvals and terminal outcome');
  return plan;
}

export type ToolInvocation = { toolName: string; tenantId: string; actorId: string; permissionGranted: boolean; approvalGranted: boolean; sideEffecting: boolean; arguments: Record<string, unknown> };
export function authorizeToolInvocation(input: ToolInvocation, trusted: { tenantId: string; actorId: string }, allowlist: string[]): string[] {
 const errors: string[] = [];
 if (!allowlist.includes(input.toolName)) errors.push('Tool is not on the server-side allowlist');
 if (!input.tenantId || input.tenantId !== trusted.tenantId) errors.push('Tool invocation tenant scope mismatch');
 if (!input.actorId || input.actorId !== trusted.actorId) errors.push('Tool invocation actor scope mismatch');
 if (!input.permissionGranted) errors.push('Required tool permission is missing');
 if (input.sideEffecting && !input.approvalGranted) errors.push('Side-effecting tool requires an explicit approval');
 if (!input.arguments || typeof input.arguments !== 'object' || Array.isArray(input.arguments)) errors.push('Tool arguments must be a JSON object');
 return errors;
}
export type WorkflowCheckpoint = { workflowId: string; tenantId: string; version: number; sequence: number; status: WorkflowStatus; tasks: WorkflowTask[]; completedEventIds: string[] };
export function validateCheckpoint(checkpoint: WorkflowCheckpoint, trustedTenantId: string): string[] {
 const errors: string[] = [];
 if (!checkpoint.workflowId.trim()) errors.push('Checkpoint workflow id is required');
 if (!checkpoint.tenantId || checkpoint.tenantId !== trustedTenantId) errors.push('Checkpoint tenant scope mismatch');
 if (!Number.isInteger(checkpoint.version) || checkpoint.version < 1) errors.push('Checkpoint version must be a positive integer');
 if (!Number.isInteger(checkpoint.sequence) || checkpoint.sequence < 0) errors.push('Checkpoint sequence must be a non-negative integer');
 if (validateWorkflow(checkpoint.tasks).length) errors.push('Checkpoint contains an invalid workflow graph');
 if (new Set(checkpoint.completedEventIds).size !== checkpoint.completedEventIds.length) errors.push('Checkpoint event ids must be unique');
 return errors;
}
export function resumeCheckpoint(checkpoint: WorkflowCheckpoint, trustedTenantId: string, expectedVersion: number): WorkflowCheckpoint {
 const errors = validateCheckpoint(checkpoint, trustedTenantId);
 if (errors.length) throw new Error(errors.join('; '));
 if (checkpoint.version !== expectedVersion) throw new Error('Checkpoint version conflict');
 if (['completed','cancelled'].includes(checkpoint.status)) throw new Error('Terminal workflow cannot be resumed');
 return { ...checkpoint, tasks: checkpoint.tasks.map(task => task.status === 'running' ? { ...task, status: 'pending' } : task) };
}
export function retryTask(task: WorkflowTask): WorkflowTask {
 if (task.status !== 'failed') throw new Error('Only failed tasks can be retried');
 if (task.attempts > task.retryLimit) throw new Error('Retry budget exhausted for ' + task.id);
 return { ...task, status: 'pending' };
}
