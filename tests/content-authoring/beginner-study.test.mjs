import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { lessons } from '../../src/features/start/lessons.ts';
import { binaryTrace } from '../../src/features/start/trace.ts';
import { studioPrimers, dsaGuides, aiGuides } from '../../src/features/start/guides.ts';
import { exercises } from '../../src/features/start/patterns.ts';
import { DSA28_PATTERNS } from '../../src/data/dsa28Patterns.ts';
import { DSA_COMPLETE_LESSONS } from '../../src/data/dsaCompleteLessons.ts';
import { AI_ENGINEERING_CURRICULUM } from '../../src/features/ai-academy/data/aiEngineeringCurriculum.ts';

const ids = new Set(lessons.map((l) => l.id));
const registry = JSON.parse(readFileSync('docs/learning-surface-registry.json', 'utf8'));
const views = new Set(registry.surfaces.map((s) => s.id));
function checkSource(source) {
  assert.equal(new URL(source.url).protocol, 'https:');
  assert.ok(source.title && source.guide.length > 20);
}

test('start lessons resolve to earlier prerequisites and a registered studio', () => {
  assert.equal(ids.size, lessons.length);
  assert.ok(lessons.length >= 24);
  const seen = new Set();
  for (const l of lessons) {
    assert.ok(views.has(l.view), l.id);
    if (seen.size) assert.ok(l.requires.length);
    for (const id of l.requires) assert.ok(seen.has(id), l.id + ' needs ' + id);
    for (const key of [
      'goal',
      'why',
      'desi',
      'example',
      'prediction',
      'deeper',
      'debug',
      'practice',
      'transfer',
    ]) {
      assert.ok(l[key].length > 15, l.id + ' missing ' + key);
    }
    assert.ok(l.frames.length >= 2 && l.frames.every(([line, note]) => line && note.length >= 10));
    checkSource(l.reading);
    seen.add(l.id);
  }
  assert.deepEqual(new Set(['start', ...Object.keys(studioPrimers)]), views);
  for (const id of Object.values(studioPrimers)) assert.ok(ids.has(id));
});

test('all DSA modules and AI phases have reading guidance and reachable primers', () => {
  for (const [items, guides] of [
    [DSA_COMPLETE_LESSONS, dsaGuides],
    [AI_ENGINEERING_CURRICULUM, aiGuides],
  ]) {
    assert.deepEqual(new Set(Object.keys(guides)), new Set(items.map((l) => l.id)));
    for (const g of Object.values(guides)) {
      assert.ok(ids.has(g.primer));
      assert.ok(g.example.length > 40);
      checkSource(g);
    }
  }
});

// Only repository-owned examples are executed. No learner submissions or live data.
function python(code) {
  return execFileSync('python3', ['-I', '-c', code], { encoding: 'utf8', timeout: 3000 }).trim();
}
test('executable beginner examples reproduce the printed result', () => {
  for (const l of lessons) {
    const code = l.frames.map(([line]) => line).join('\n');
    if (l.language === 'Python') assert.equal(python(code), l.result, l.id);
    if (l.language === 'SQL') {
      const query = JSON.stringify(code);
      assert.equal(
        python('import sqlite3\nfor row in sqlite3.connect(":memory:").execute(' + query + '): print(*row)'),
        l.result,
      );
    }
  }
});

test('all 28 Python exercises match their worked outputs', () => {
  assert.deepEqual(new Set(Object.keys(exercises)), new Set(DSA28_PATTERNS.map((p) => p.id)));
  for (const [id, e] of Object.entries(exercises)) {
    assert.ok(e.trace.length >= 2 && e.mistake && e.transfer);
    assert.equal(python(e.code), e.output, id);
  }
});

test('empty and invalid prices stay distinct from a real zero', () => {
  const lesson = AI_ENGINEERING_CURRICULUM[0].modules[0].lessons.find((l) => l.id === 'python-data-model');
  assert.equal(
    python(
      lesson.code +
        `
assert average_price([]) is None
assert average_price([{}, {"price":None}]) is None
assert average_price([{"price":True},{"price":False}]) is None
assert average_price([{"price":0},{"price":100}]) == 50
assert average_price([{"price":"20"}, {"price":float("nan")}]) is None
`,
    ),
    '150.0',
  );
});

test('binary trace shrinks on every comparison and agrees with membership', () => {
  for (let n = 0; n <= 32; n++) {
    const a = Array.from({ length: n }, (_, i) => Math.floor(i / 2) - 3);
    for (let k = -5; k < 16; k++) {
      const { frames, index } = binaryTrace(a.join(','), String(k));
      assert.equal(index >= 0, a.includes(k));
      if (index >= 0) assert.equal(a[index], k);
      frames.forEach(({ left, right, mid }, i) => {
        if (i) assert.ok(right - left < frames[i - 1].right - frames[i - 1].left);
        if (mid >= 0) assert.ok(mid >= left && mid <= right);
        else assert.ok(left > right);
      });
    }
  }
  for (const input of ['2,1', '1,', '1.5', 'oops', '9007199254740992', Array(33).fill('2').join(',')]) {
    assert.throws(() => binaryTrace(input, '3'));
  }
  assert.throws(() => binaryTrace('1,2', ''));
});

test('48 formative checks expose no answer keys and require valid selections', async () => {
  const { checks, readChecks, gradeCheck } = await import('../../server/data/startChecks.ts');
  assert.deepEqual(new Set(Object.keys(checks)), ids);
  for (const { id } of lessons) {
    const items = readChecks(id);
    assert.equal(items.length, 2);
    items.forEach((item, i) => {
      assert.deepEqual(Object.keys(item), ['prompt', 'options']);
      assert.equal(new Set(item.options).size, 2);
      const answers = item.options.map((_, j) => gradeCheck(id, i, j));
      assert.equal(answers.filter((a) => a.correct).length, 1);
      assert.ok(answers.every((a) => a.explanation.length > 20));
    });
  }
  assert.equal(gradeCheck('constructor', 0, 0), null);
  assert.equal(gradeCheck('loops', -1, 0), null);
  assert.equal(gradeCheck('loops', 0, '1'), null);
  assert.equal(gradeCheck('loops', 0, 1).correct, true);
});

test('the reference checkout runs as downloaded and rejects invalid or conflicting requests', async () => {
  const { checkout } = await import('../../src/features/start/checkout.ts');
  assert.equal(python(checkout), 'Total 90\nTotal 90\nOrders 1');
  assert.equal(
    python(
      checkout +
        `
assert make_receipt(["sample"],prices) == (0,10)
assert make_receipt(["tea","rice","tea"],prices) == (100,0)
for bad in ([], ["unknown"]):
    try:
        make_receipt(bad,prices)
    except ValueError:
        continue
    raise AssertionError(bad)
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders(request_key TEXT PRIMARY KEY, basket TEXT, subtotal INTEGER, fee INTEGER)")
save_order(db,"same",["tea"],prices)
try:
    save_order(db,"same",["rice"],prices)
except ValueError:
    print("rejected")
`,
    ),
    'Total 90\nTotal 90\nOrders 1\nrejected',
  );
});

test('every PDF physical page has a nonempty guide with a known primer', async () => {
  const { books } = await import('../../src/features/start/books.ts');
  assert.deepEqual(
    books.map((b) => b.pages.length),
    [21, 18, 20, 20],
  );
  for (const b of books) {
    assert.ok(ids.has(b.primer));
    assert.ok(
      readFileSync('public/assets/aistudio/' + b.file)
        .subarray(0, 5)
        .equals(Buffer.from('%PDF-')),
    );
    assert.ok(b.pages.every((text) => text.length > 40));
  }
});

test('cosine and retry models preserve their boundary conditions', async () => {
  const { cosine, simulateRetry } = await import('../../src/features/start/trace.ts');
  assert.equal(cosine(3, 4, 6, 8).score, 1);
  assert.equal(cosine(3, 4, -4, 3).score, 0);
  assert.equal(cosine(3, 4, -3, -4).score, -1);
  assert.equal(cosine(0, 0, 3, 4).score, null);
  for (const changed of [true, false]) {
    assert.equal(simulateRetry(false, true, changed).count, 1);
    assert.equal(simulateRetry(true, false, changed).count, 2);
    assert.equal(simulateRetry(true, true, changed).count, 1);
  }
  assert.match(simulateRetry(true, true, true).outcome, /Reject/);
  assert.match(simulateRetry(true, true, false).outcome, /Return order 42/);
});

test('all 28 Java and JavaScript programs print the same results as the Python examples', async () => {
  const { translations } = await import('../../src/features/start/patternLanguages.ts');
  const { mkdtempSync, rmSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  assert.deepEqual(Object.keys(translations).sort(), Object.keys(exercises).sort());
  const dir = mkdtempSync(join(tmpdir(), 'study-examples-'));
  const run = (command, args) =>
    execFileSync(command, args, { cwd: dir, encoding: 'utf8', timeout: 20000 })
      .trim()
      .replaceAll('\r\n', '\n');
  try {
    for (const [id, { java, javascript, display }] of Object.entries(translations)) {
      const expected = exercises[id].output
        .replace('None', 'null')
        .replace('False', 'false')
        .replaceAll("'", '');
      assert.equal(display ?? exercises[id].output, expected, id);
      assert.equal(run(process.execPath, ['-e', javascript]), expected, id + ' in JavaScript');
      writeFileSync(join(dir, 'Main.java'), java);
      assert.equal(run('java', ['Main.java']), expected, id + ' in Java');
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('goal paths include every prerequisite before use and cover the full beginner course together', async () => {
  const { studyPaths } = await import('../../src/features/start/lessons.ts');
  const full = new Set();
  for (const path of studyPaths) {
    const earlier = new Set();
    for (const lesson of path.steps) {
      assert.ok(
        lesson.requires.every((id) => earlier.has(id)),
        lesson.id,
      );
      earlier.add(lesson.id);
      full.add(lesson.id);
    }
    assert.ok(path.task && path.check);
  }
  assert.deepEqual(full, ids);
});

test('every pattern has guided activities, separate answer explanations and topic readings', async () => {
  const { workshops } = await import('../../src/features/start/workshops.ts');
  assert.deepEqual(new Set(Object.keys(workshops)), new Set(Object.keys(exercises)));
  const prompts = new Set();
  for (const { id, problems } of DSA28_PATTERNS) {
    const w = workshops[id];
    checkSource(dsaGuides[w.reading]);
    for (const list of [w.concepts, w.traces, w.comparisons, w.edges]) assert.equal(list.length, 2, id);
    for (const text of [...w.concepts, ...w.comparisons, w.reflection]) assert.ok(text.length >= 35, id);
    for (const trace of w.traces) {
      assert.ok(trace.length >= 3 && trace.every((frame) => frame.trim().length > 8), id);
      assert.equal(new Set(trace).size, trace.length);
    }
    for (const [prompt, answer] of [...w.edges, w.debug, w.mixed]) {
      assert.ok(prompt.endsWith('?') && answer.length >= 14, id + ' ' + prompt);
      assert.ok(!prompts.has(prompt), prompt);
      prompts.add(prompt);
    }
    assert.ok(new Set(problems.map((p) => p.url)).size >= 3, id);
    for (const p of problems) assert.ok(p.keyIdea && p.url.startsWith('https://'), id);
  }
});

test('saves and scheduled reviews preserve other tab changes and reject repeated early reviews', async () => {
  const { applyStudyAction: change, due } = await import('../../src/features/start/notes.ts');
  const start = { current: 'loops', reviews: {}, saved: [] };
  const a = change(start, { type: 'bookmark', id: 'loops', save: true });
  const b = change(a, { type: 'go', id: 'binary' });
  const c = change(b, { type: 'bookmark', id: 'binary', save: true });
  assert.deepEqual(c.saved, ['loops', 'binary']);
  assert.deepEqual(change(c, { type: 'bookmark', id: 'loops', save: false }).saved, ['binary']);
  let state = c;
  const now = 12345;
  for (const day of [0, 1, 3, 7, 14, 30]) {
    const at = now + day * 86400000;
    if (day) assert.equal(due(state.reviews.loops), at);
    const action = { type: 'practice', id: 'loops', at };
    state = change(state, action);
    assert.equal(change(state, action), state);
    assert.equal(state.current, 'binary');
  }
  assert.equal(due(state.reviews.loops), undefined);
  assert.equal(state.reviews.loops.length, 6);
  assert.deepEqual(start.saved, []);
});

test('each studio includes a distinct exercise, reasoning, variation and guided source', async () => {
  const { activities } = await import('../../src/features/start/studioActivities.ts');
  assert.deepEqual(Object.keys(activities).sort(), Object.keys(studioPrimers).sort());
  const titles = new Set();
  for (const [id, [title, concept, exercise, answer, change, name, url, guide]] of Object.entries(
    activities,
  )) {
    titles.add(title);
    checkSource({ title: name, url, guide });
    for (const part of [concept, exercise, answer, change]) assert.ok(part.length >= 50, id + ' ' + part);
    assert.notEqual(answer, exercise);
  }
  assert.equal(titles.size, views.size - 1);
});
