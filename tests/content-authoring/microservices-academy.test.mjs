import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const component = await readFile(new URL('../../src/components/MicroservicesEngineeringAcademy.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../../src/App.tsx', import.meta.url), 'utf8');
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
  assert.ok(app.includes("id: 'microservices', label: 'Microservices'"));
  assert.ok(app.includes("import('./components/MicroservicesEngineeringAcademy')"));
  assert.ok(app.includes("activeView === 'microservices' && <MicroservicesEngineeringAcademy />"));
  assert.ok(store.includes("| 'microservices'"));
});

test('progress is account-scoped and the failure simulator has no live side effects', () => {
  assert.ok(component.includes("useAccountState<Progress>('microservices-engineering-academy-v1'"));
  assert.ok(component.includes('It does not call live services or provision infrastructure.'));
  assert.ok(component.includes('Outbox rows remain pending'));
  assert.ok(component.includes('Do not claim payment success'));
});
