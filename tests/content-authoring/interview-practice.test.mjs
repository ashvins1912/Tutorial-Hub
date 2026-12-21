import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MASTER_INTERVIEW_PROBLEM_ADDITIONS as inventory } from '../../shared/masterInterviewInventory.ts';

test('all catalog practice links resolve to a solution, independent calls and recorded source lines', () => {
  const read = (name) => JSON.parse(readFileSync('src/features/start/' + name + '.json', 'utf8'));
  const { programs, aliases } = read('interviewPrograms');
  const traces = read('interviewTraces');
  assert.deepEqual(Object.keys(traces).sort(), Object.keys(programs).sort());
  assert.deepEqual(
    [...Object.keys(programs), ...Object.keys(aliases)].sort(),
    inventory.map((q) => q.slug).sort(),
  );
  for (const { slug } of inventory) {
    const key = aliases[slug] ?? slug;
    const { prompt, lines, cost, cases } = programs[key];
    assert.ok(prompt.length > 20 && cost && lines[0].startsWith('def solve('), slug);
    assert.ok(new Set(cases.map(([call]) => call)).size >= 2, slug);
    assert.ok(traces[key].length > 0 && traces[key].length <= 24);
    for (const [line, fn, values] of traces[key]) {
      assert.ok(lines[line - 1]?.trim() && fn && typeof values === 'string', slug);
      assert.doesNotMatch(values, / at 0x[0-9a-f]+>/i);
    }
  }
});
for (const file of ['scripts/interview-examples.py', 'tests/content-authoring/interview-reference.py']) {
  test('execute repository-owned interview practice checks in ' + file, () => {
    const output = execFileSync('python3', ['-I', '-B', file], { timeout: 30000, encoding: 'utf8' });
    assert.match(output, /Checked/);
  });
}

test('the new version has a dedicated tab and preserves original entry points', async () => {
  const { initialStudio, studyHref } = await import('../../src/features/start/version.ts');
  assert.equal(initialStudio(studyHref), 'start');
  for (const query of ['', '?version=1', '?version=2&sharedProblem=123', '?lesson=abc&version=2']) {
    assert.equal(initialStudio(query), 'ai-engineering');
  }
  const shell = readFileSync('src/App.tsx', 'utf8');
  assert.match(shell, /<AppHeader\b/);
  const header = readFileSync('src/shell/AppHeader.tsx', 'utf8');
  assert.match(header, /href=\{studyHref\}\s+target="_blank"\s+rel="noopener noreferrer"/);
});

test('downloaded scripts match the display and the prediction checker for every Python case', async () => {
  const { pythonDownload, matchesOutput } = await import('../../src/features/start/predictions.ts');
  const { programs } = JSON.parse(readFileSync('src/features/start/interviewPrograms.json', 'utf8'));
  const scripts = Object.values(programs).map(pythonDownload);
  const lines = execFileSync(
    'python3',
    ['-I', '-c', 'import sys,json\nfor src in json.load(sys.stdin): exec(src,{})'],
    { input: JSON.stringify(scripts), encoding: 'utf8' },
  )
    .trimEnd()
    .split('\n');
  const expected = Object.values(programs).flatMap((p) => p.cases.map((c) => c[1]));
  assert.deepEqual(lines, expected);
  assert.ok(lines.every((s, i) => matchesOutput(s, expected[i])));
  assert.ok(matchesOutput(' [0,1] ', '[0, 1]'));
  assert.ok(!matchesOutput('1 2', '12'));
  assert.ok(!matchesOutput("'a b'", "'ab'"));
  assert.ok(!matchesOutput('true', 'True'));
});
