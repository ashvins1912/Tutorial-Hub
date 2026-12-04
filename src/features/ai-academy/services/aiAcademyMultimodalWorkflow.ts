export type WorkflowStatus = 'draft' | 'ready' | 'running' | 'waiting_approval' | 'completed' | 'failed' | 'cancelled';
export type TaskStatus = 'pending' | 'running' | 'waiting_approval' | 'succeeded' | 'failed' | 'skipped' | 'compensated';
export type WorkflowTask = { id: string; title: string; dependsOn: string[]; requiresApproval?: boolean; idempotencyKey: string; retryLimit: number; status: TaskStatus; attempts: number };
export type WorkflowEvent = { id: string; workflowId: string; taskId: string; sequence: number; type: 'task.started' | 'task.succeeded' | 'task.failed' | 'approval.requested' | 'approval.granted' | 'approval.rejected' | 'task.compensated'; occurredAt: string };
export type MultimodalInput = { id: string; kind: 'text' | 'image' | 'audio' | 'video' | 'document'; mimeType: string; bytes: number; tenantId: string; consented: boolean; retentionClass: 'ephemeral' | 'standard' | 'regulated' };
export type ApprovalRequest = { id: string; tenantId: string; workflowId: string; taskId: string; requestedAt: string; expiresAt: string; requiredRole: string; status: 'pending' | 'approved' | 'rejected' | 'expired' };
export type ToolContract = { name: string; inputSchema: Record<string, 'string' | 'number' | 'boolean'>; sideEffect: boolean; requiredRole: string };
export type WorkflowCheckpoint = { version: 1; tenantId: string; workflowId: string; sequence: number; status: WorkflowStatus; tasks: WorkflowTask[]; completedKeys: string[]; createdAt: string };
const terminal = new Set<TaskStatus>(['succeeded','failed','skipped','compensated']);
const SAFE_ID = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/;

export function validateWorkflow(tasks: WorkflowTask[]): string[] {
  const errors: string[] = [], ids = new Set<string>();
  for (const task of tasks) {
    if (!SAFE_ID.test(task.id) || ids.has(task.id)) errors.push('Task ids must be safe, non-empty and unique: ' + task.id);
    ids.add(task.id);
    if (!task.idempotencyKey.trim() || task.idempotencyKey.length > 200) errors.push('Task ' + task.id + ' requires a bounded idempotency key');
    if (!Number.isInteger(task.retryLimit) || task.retryLimit < 0 || task.retryLimit > 5) errors.push('Task ' + task.id + ' retry limit must be between 0 and 5');
    if (!Number.isInteger(task.attempts) || task.attempts < 0 || task.attempts > task.retryLimit + 1) errors.push('Task ' + task.id + ' attempts exceed its retry budget');
  }
  for (const task of tasks) for (const dependency of task.dependsOn) if (!ids.has(dependency)) errors.push('Task ' + task.id + ' has unknown dependency ' + dependency);
  const visiting = new Set<string>(), visited = new Set<string>();
  const visit = (id: string) => {
    if (visiting.has(id)) { errors.push('Workflow contains a dependency cycle at ' + id); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    tasks.find((candidate) => candidate.id === id)?.dependsOn.forEach(visit);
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
  if (task.attempts >= task.retryLimit + 1) throw new Error('Retry budget exhausted for ' + task.id);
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
  if (!input.mimeType.includes('/') || input.mimeType.length > 127) errors.push('A valid MIME type is required');
  if (!Number.isFinite(input.bytes) || input.bytes < 0 || input.bytes > maxBytes) errors.push('Media size is outside the allowed limit');
  if (input.kind === 'audio' && !input.mimeType.startsWith('audio/')) errors.push('Audio input requires an audio MIME type');
  if (input.kind === 'image' && !input.mimeType.startsWith('image/')) errors.push('Image input requires an image MIME type');
  if (input.kind === 'video' && !input.mimeType.startsWith('video/')) errors.push('Video input requires a video MIME type');
  if (input.kind === 'document' && !['application/','text/'].some((prefix) => input.mimeType.startsWith(prefix))) errors.push('Document input requires an application or text MIME type');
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
  plan.push('Retry only transient failures; cap attempts and cost', 'Compensate reversible completed steps in reverse order', 'Emit redacted operational traces; never record hidden reasoning or secrets');
  return plan;
}
export function retryDecision(input: { failure: 'transient' | 'permanent' | 'rate_limit' | 'timeout'; attempt: number; maxAttempts: number; cancelled?: boolean }): { retry: boolean; delayMs: number; reason: string } {
  if (input.cancelled) return { retry: false, delayMs: 0, reason: 'Workflow was cancelled' };
  if (input.failure === 'permanent') return { retry: false, delayMs: 0, reason: 'Permanent failures are not retried' };
  if (!Number.isInteger(input.attempt) || input.attempt < 1 || input.attempt >= input.maxAttempts) return { retry: false, delayMs: 0, reason: 'Retry budget exhausted' };
  const base = input.failure === 'rate_limit' ? 2000 : input.failure === 'timeout' ? 1000 : 500;
  return { retry: true, delayMs: Math.min(30_000, base * (2 ** (input.attempt - 1))), reason: 'Bounded exponential backoff; add randomized jitter in production' };
}
export function createApprovalRequest(input: Omit<ApprovalRequest, 'status'>, now: string): ApprovalRequest {
  if (!input.tenantId || !input.workflowId || !input.taskId || !input.requiredRole) throw new Error('Approval scope and role are required');
  const expires = Date.parse(input.expiresAt), created = Date.parse(now);
  if (!Number.isFinite(expires) || !Number.isFinite(created) || expires <= created) throw new Error('Approval expiry must be after request time');
  return { ...input, requestedAt: now, status: 'pending' };
}
export function decideApproval(request: ApprovalRequest, actor: { tenantId: string; roles: string[] }, decision: 'approve' | 'reject', now: string): ApprovalRequest {
  if (request.status !== 'pending') throw new Error('Approval is no longer pending');
  if (actor.tenantId !== request.tenantId) throw new Error('Approval tenant mismatch');
  if (!actor.roles.includes(request.requiredRole)) throw new Error('Actor lacks required approval role');
  if (!Number.isFinite(Date.parse(now)) || Date.parse(now) >= Date.parse(request.expiresAt)) return { ...request, status: 'expired' };
  return { ...request, status: decision === 'approve' ? 'approved' : 'rejected' };
}
export function validateToolCall(input: { tool: string; args: Record<string, unknown>; tenantId: string; actorRoles: string[]; approved: boolean; budgetRemaining: number }, registry: ToolContract[]): string[] {
  const errors: string[] = [], contract = registry.find((item) => item.name === input.tool);
  if (!contract) return ['Tool is not allowlisted'];
  if (!input.tenantId) errors.push('Tenant scope is required');
  if (!input.actorRoles.includes(contract.requiredRole)) errors.push('Actor lacks tool permission');
  if (contract.sideEffect && !input.approved) errors.push('Side-effecting tool requires explicit approval');
  if (!Number.isFinite(input.budgetRemaining) || input.budgetRemaining < 1) errors.push('Workflow tool budget exhausted');
  for (const [key, kind] of Object.entries(contract.inputSchema)) if (typeof input.args[key] !== kind) errors.push('Tool argument ' + key + ' must be ' + kind);
  for (const key of Object.keys(input.args)) if (!(key in contract.inputSchema)) errors.push('Unexpected tool argument: ' + key);
  return errors;
}
export function sanitizeToolResult(value: unknown): unknown {
  const secret = /(authorization|api[-_]?key|password|token|secret|cookie)/i;
  if (Array.isArray(value)) return value.slice(0, 100).map(sanitizeToolResult);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value as Record<string, unknown>).slice(0, 100).map(([key, item]) => [key, secret.test(key) ? '[REDACTED]' : sanitizeToolResult(item)]));
  if (typeof value === 'string') return value.length > 2000 ? value.slice(0, 2000) + '…[TRUNCATED]' : value;
  return value;
}
export function acceptWorkflowEvent(event: WorkflowEvent, seenIds: string[], lastSequence: number): { accepted: boolean; duplicate: boolean; gap: boolean } {
  if (!event.id || !event.workflowId || !Number.isInteger(event.sequence) || event.sequence < 1 || !Number.isFinite(Date.parse(event.occurredAt))) throw new Error('Invalid workflow event envelope');
  if (seenIds.includes(event.id) || event.sequence <= lastSequence) return { accepted: false, duplicate: true, gap: false };
  return { accepted: event.sequence === lastSequence + 1, duplicate: false, gap: event.sequence > lastSequence };
}
export function createCheckpoint(input: Omit<WorkflowCheckpoint, 'version' | 'createdAt'>, now: string): WorkflowCheckpoint {
  if (!input.tenantId || !input.workflowId || !Number.isInteger(input.sequence) || input.sequence < 0 || validateWorkflow(input.tasks).length) throw new Error('Cannot checkpoint invalid workflow state');
  if (!Number.isFinite(Date.parse(now))) throw new Error('Checkpoint timestamp is invalid');
  return { ...input, tasks: input.tasks.map((task) => ({ ...task, dependsOn: [...task.dependsOn] })), completedKeys: [...new Set(input.completedKeys)], version: 1, createdAt: now };
}
export function restoreCheckpoint(checkpoint: WorkflowCheckpoint, trustedTenantId: string, expectedWorkflowId: string): WorkflowCheckpoint {
  if (checkpoint.version !== 1) throw new Error('Unsupported checkpoint version');
  if (checkpoint.tenantId !== trustedTenantId || checkpoint.workflowId !== expectedWorkflowId) throw new Error('Checkpoint scope mismatch');
  if (!Number.isFinite(Date.parse(checkpoint.createdAt)) || validateWorkflow(checkpoint.tasks).length) throw new Error('Checkpoint is invalid');
  return { ...checkpoint, tasks: checkpoint.tasks.map((task) => ({ ...task, dependsOn: [...task.dependsOn] })), completedKeys: [...checkpoint.completedKeys] };
}
export function enforceRunBudget(input: { steps: number; maxSteps: number; parallel: number; maxParallel: number; elapsedMs: number; maxDurationMs: number; costUnits: number; maxCostUnits: number }): string[] {
  const errors: string[] = [];
  for (const [actual, max, label] of [[input.steps,input.maxSteps,'step'],[input.parallel,input.maxParallel,'parallelism'],[input.elapsedMs,input.maxDurationMs,'duration'],[input.costUnits,input.maxCostUnits,'cost']] as const) {
    if (!Number.isFinite(actual) || !Number.isFinite(max) || actual < 0 || max < 0 || actual > max) errors.push('Workflow ' + label + ' budget exceeded or invalid');
  }
  return errors;
}

/** Separate approval payload for the local task simulator; production approval remains server-authoritative. */
export type TaskApprovalDecision = {
  task: WorkflowTask;
  approved: boolean;
  actorId: string;
  actorRoles: string[];
  requiredRole: string;
  expiresAt: string;
  now: string;
};
export type InvocationToolContract = {
  name: string;
  permission: string;
  sideEffecting: boolean;
  maxResultBytes: number;
};
export type ToolInvocation = {
  toolName: string;
  allowlist: InvocationToolContract[];
  approved: boolean;
  permissions: string[];
  estimatedCost: number;
  remainingBudget: number;
  argumentBytes: number;
  maxArgumentBytes: number;
};
export type DurableWorkflowCheckpoint = {
  workflowId: string;
  tenantId: string;
  version: number;
  sequence: number;
  tasks: WorkflowTask[];
  savedAt: string;
};

export function resolveApprovalRequest(request: TaskApprovalDecision): WorkflowTask {
  if (request.task.status !== 'waiting_approval') throw new Error('Task is not waiting for approval');
  if (!request.actorId.trim()) throw new Error('Approval actor is required');
  if (!request.actorRoles.includes(request.requiredRole)) throw new Error('Approver lacks the required role');
  const expiry = Date.parse(request.expiresAt), now = Date.parse(request.now);
  if (!Number.isFinite(expiry) || !Number.isFinite(now) || now >= expiry) throw new Error('Approval request has expired or invalid timestamps');
  return { ...request.task, status: request.approved ? 'running' : 'skipped' };
}

export function retryDelayMs(attempt: number, baseMs = 500, maxMs = 30000, jitterFraction = 0.2, random = 0.5): number {
  if (!Number.isInteger(attempt) || attempt < 1 || !Number.isFinite(baseMs) || baseMs < 0 || !Number.isFinite(maxMs) || maxMs < baseMs || !Number.isFinite(jitterFraction) || jitterFraction < 0 || jitterFraction > 1 || !Number.isFinite(random) || random < 0 || random > 1) throw new Error('Invalid retry policy');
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
  if (!Number.isFinite(invocation.estimatedCost) || invocation.estimatedCost < 0 || !Number.isFinite(invocation.remainingBudget) || invocation.remainingBudget < 0 || invocation.estimatedCost > invocation.remainingBudget) errors.push('Tool invocation exceeds the remaining run budget');
  if (!Number.isInteger(invocation.argumentBytes) || invocation.argumentBytes < 0 || !Number.isInteger(invocation.maxArgumentBytes) || invocation.maxArgumentBytes < 0 || invocation.argumentBytes > invocation.maxArgumentBytes) errors.push('Tool arguments exceed the configured size limit');
  return errors;
}

export function buildCheckpoint(workflowId: string, tenantId: string, version: number, sequence: number, tasks: WorkflowTask[], savedAt: string): DurableWorkflowCheckpoint {
  if (!workflowId.trim() || !tenantId.trim() || !Number.isInteger(version) || version < 1 || !Number.isInteger(sequence) || sequence < 0 || !Number.isFinite(Date.parse(savedAt))) throw new Error('Checkpoint metadata is invalid');
  const errors = validateWorkflow(tasks);
  if (errors.length) throw new Error('Cannot checkpoint invalid workflow: ' + errors.join('; '));
  return { workflowId, tenantId, version, sequence, tasks: tasks.map(task => ({ ...task, dependsOn: [...task.dependsOn] })), savedAt };
}
