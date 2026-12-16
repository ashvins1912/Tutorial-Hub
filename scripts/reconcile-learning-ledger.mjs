import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const read = (path) => JSON.parse(readFileSync('docs/' + path, 'utf8'));
const registry = read('learning-surface-registry.json');
const ledger = read('100_PERCENT_AUDIT_LEDGER.json');
const targets = new Map();
function add(path, role, id) {
  if (!targets.has(path)) targets.set(path, { roles: new Set(), ids: new Set() });
  const target = targets.get(path);
  target.roles.add(role);
  if (id) target.ids.add(id);
}
for (const s of registry.surfaces) {
  for (const [field, role] of Object.entries({
    componentPaths: 'component',
    dataSources: 'data',
    apiRoutes: 'api',
    testFiles: 'test',
  })) {
    for (const path of s[field]) add(path, role, s.id);
  }
}
for (const path of registry.globalTestFiles) add(path, 'global-test');
const old = new Map(ledger.paths.map((row) => [row.path, row]));
for (const path of old.keys())
  assert.ok(targets.has(path), 'Resolve removed ledger path before proceeding: ' + path);
ledger.paths = [...targets.keys()].sort().map((path) => {
  const { roles, ids } = targets.get(path);
  const row = old.get(path) ?? {
    path,
    reviewStatus: 'not_reviewed',
    learnerUnitCount: null,
    dispositionedUnitCount: 0,
    findings: [],
    evidence: [],
  };
  return { ...row, roles: [...roles].sort(), surfaceIds: [...ids].sort() };
});
const content = ledger.paths.filter((p) => p.roles.some((r) => ['api', 'data', 'component'].includes(r))).length;
const tests = ledger.paths.filter((p) => p.roles.some((r) => ['test', 'global-test'].includes(r))).length;
ledger.baseline = {
  registrySurfaceCount: registry.surfaces.length,
  contentSourcePathCount: content,
  testSourcePathCount: tests,
  allRegisteredPathCount: targets.size,
};
const count = (status) => ledger.reviewedUnits.filter((u) => u.reviewStatus === status).length;
Object.assign(ledger.counts, {
  registeredContentPathCount: content,
  testPathCount: tests,
  allPathCount: targets.size,
  reviewedPaths: ledger.paths.filter((p) => p.reviewStatus === 'reviewed').length,
  reviewedUnits: ledger.reviewedUnits.length,
  verifiedUnits: count('verified'),
  correctedUnitsAwaitingCi: count('corrected-awaiting-ci'),
  contentAddedUnitsAwaitingCi: count('content-added-awaiting-ci'),
  contentCorrectedUnitsAwaitingCi: count('content-corrected-awaiting-ci'),
  uiCorrectedUnitsAwaitingCi: count('ui-corrected-awaiting-ci'),
});
for (const severity of ['P0', 'P1'])
  ledger.counts['unresolved' + severity] = ledger.openFindings.filter(
    (f) => f.status === 'open' && f.severity === severity,
  ).length;
if (process.argv.includes('--write'))
  writeFileSync('docs/100_PERCENT_AUDIT_LEDGER.json', JSON.stringify(ledger, null, 2) + '\n');
else
  assert.deepEqual(
    read('100_PERCENT_AUDIT_LEDGER.json'),
    ledger,
    'Ledger drift. Run node scripts/reconcile-learning-ledger.mjs --write and review the changes.',
  );
console.log(ledger.baseline);
