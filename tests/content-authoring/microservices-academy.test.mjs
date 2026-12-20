import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const curriculum = await readFile(new URL('../../src/features/library/microservicesCurriculum.ts',import.meta.url),'utf8');
const component = curriculum + await readFile(new URL('../../src/components/MicroservicesEngineeringAcademy.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../../src/App.tsx', import.meta.url), 'utf8');
const microFrontends = await readFile(new URL('../../src/shell/microFrontends.ts', import.meta.url), 'utf8');
const store = await readFile(new URL('../../src/store/usePatternForgeStore.ts', import.meta.url), 'utf8');

test('microservices academy defines all five curriculum phases and 29 lessons', () => {
  for (const phase of ['Architecture & decomposition', 'Data management & consistency', 'Communication & routing', 'Resilience & reliability', 'Deployment, security & observability']) {
    assert.ok(component.includes(phase), 'missing phase: ' + phase);
  }
  const lessonIds = [...component.matchAll(/\{ id: '([a-z0-9-]+)', title:/g)].map((match) => match[1]);
  assert.equal(lessonIds.length, 29);
  assert.equal(new Set(lessonIds).size, 29, 'lesson IDs must be unique');
});

test('microservices academy covers the required architecture patterns', () => {
  for (const pattern of [
    'Business capability', 'Bounded Context', 'Strangler Fig', 'Database per Service',
    'Saga', 'CQRS', 'Event Sourcing', 'API Composition', 'Transactional Outbox',
    'API Gateway', 'BFF', 'Service Registry', 'Asynchronous Messaging', 'REST',
    'Bulkhead', 'Circuit Breaker', 'Retry', 'Timeout', 'Rate Limiting',
    'Sidecar', 'Service Mesh', 'Externalized Configuration', 'Distributed Tracing',
    'Log Aggregation', 'Health Check API', 'Blue-Green', 'Canary',
  ]) assert.ok(component.includes(pattern), 'missing pattern: ' + pattern);
});

test('academy is reachable from application navigation and registered in TopView', () => {
  assert.ok(microFrontends.includes("id: 'microservices', label: 'Microservices'"));
  assert.ok(microFrontends.includes("import('../components/MicroservicesEngineeringAcademy')"));
  assert.ok(app.includes("activeView === 'microservices'"));
  assert.ok(app.includes('<MicroFrontends.MicroservicesEngineeringAcademy'));
  assert.ok(store.includes("| 'microservices'"));
});

test('progress is account-scoped and the failure simulator has no live side effects', () => {
  assert.ok(component.includes("useAccountState<Progress>('microservices-engineering-academy-v1'"));
  assert.ok(component.includes('It does not call live services or provision infrastructure.'));
  assert.ok(component.includes('Outbox rows remain pending'));
  assert.ok(component.includes('Do not claim payment success'));
});


test('every lesson exposes the complete engineering decision workflow', () => {
  for (const field of ['summary:', 'why:', 'mechanics:', 'tradeoffs:', 'exercise:', 'failure:', 'patterns:']) {
    const count = (component.match(new RegExp(field.replace(':', '') + ':', 'g')) || []).length;
    assert.ok(count >= 29, 'expected every lesson to include ' + field);
  }
  assert.ok(component.includes('End-to-end capstone: resilient checkout platform'));
  for (const required of [
    'UNKNOWN, not DECLINED', 'Idempotency-Key', 'OrderCreated.v1',
    'Failure-injection acceptance tests', 'Security and operations gates',
    'Required portfolio evidence', 'reconciliation',
  ]) assert.ok(component.includes(required), 'missing capstone requirement: ' + required);
});

test('curriculum documentation defines production design and delivery evidence', async () => {
  const docs = await readFile(new URL('../../docs/MICROSERVICES_ENGINEERING_ACADEMY.md', import.meta.url), 'utf8');
  for (const heading of [
    'Reference capstone architecture', 'Service ownership and invariants',
    'API and event contract examples', 'Consistency and recovery model',
    'Security threat model', 'Reliability objectives and observability',
    'Failure-injection test matrix', 'Deployment and rollback runbook',
    'Portfolio acceptance rubric',
  ]) assert.ok(docs.includes(heading), 'missing documentation section: ' + heading);
});
