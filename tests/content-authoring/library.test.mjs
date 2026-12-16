import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ALL_CONTENT_BUNDLE_KEYS, getCanonicalFallbackBundle } from '../../src/data/canonicalDataRegistry.ts';
import { getStaticSearchDocuments } from '../../src/data/globalSearchCatalog.ts';
import { buildLibrary } from '../../src/features/library/catalog.ts';
import { Detail } from '../../src/features/library/Reader.tsx';
import {
  studios,
  subjects,
  aiModes,
  systemModes,
  bankModes,
  parseLocation,
  hrefFor,
  initialView,
  searchDestination,
} from '../../src/features/library/navigation.ts';
import { AI_ENGINEERING_CURRICULUM } from '../../src/features/ai-academy/data/aiEngineeringCurriculum.ts';
import { curriculum } from '../../src/features/library/designCurriculum.ts';
import { interviewHints } from '../../shared/interviewHints.ts';
import { aiGuides } from '../../src/features/start/guides.ts';

const library = buildLibrary();
const find = (id) => library.find((c) => c.id === id);
test('Every registered studio is present, with a subject and a working versioned route', () => {
  const { surfaces } = JSON.parse(readFileSync('docs/learning-surface-registry.json', 'utf8'));
  assert.deepEqual(
    Object.keys(studios).sort(),
    surfaces
      .map((s) => s.id)
      .filter((s) => s !== 'start')
      .sort(),
  );
  for (const [view, [subject]] of Object.entries(studios)) {
    assert.ok(subjects[subject]);
    assert.equal(initialView(hrefFor({ view })), view);
  }
  assert.equal(initialView('?version=2&view=constructor'), 'start');
  assert.equal(parseLocation('?subject=__proto__').subject, undefined);
  for (const key of ['lesson', 'sharedProblem'])
    assert.equal(initialView('?version=2&view=algorithms&' + key + '=abc'), 'ai-engineering');
  for (const [view, tabs] of Object.entries({
    'ai-engineering': aiModes,
    'system-design': systemModes,
    roadmap: bankModes,
  })) {
    for (const mode of Object.keys(tabs)) assert.equal(parseLocation(hrefFor({ view, mode })).mode, mode);
  }
});

test('All canonical lists and records reach the reader in their original order, including hydrated data', () => {
  assert.deepEqual(new Set(library.map((c) => c.bundle).filter(Boolean)), new Set(ALL_CONTENT_BUNDLE_KEYS));
  for (const key of ALL_CONTENT_BUNDLE_KEYS) {
    const data = getCanonicalFallbackBundle(key);
    const groups = Array.isArray(data)
      ? [[key, data]]
      : Object.entries(data)
          .filter(([, v]) => Array.isArray(v))
          .map(([part, rows]) => [key + '.' + part, rows]);
    assert.ok(groups.length, key);
    for (const [id, rows] of groups) {
      const c = find(id);
      assert.equal(c.bundle, key);
      assert.equal(c.entries.length, rows.length, id);
      for (const [i, row] of rows.entries()) assert.equal(c.entries[i].data, row, id);
    }
  }
  const live = { id: 'updated', title: 'New title' };
  assert.equal(
    buildLibrary({ 'algorithms-catalog': [live] }).find((c) => c.id === 'algorithms-catalog').entries[0].data,
    live,
  );
});

test('Deep courses, labs, and related resources remain available beyond the introductory lessons', () => {
  for (const [key, count] of Object.entries({
    'dsa-complete-lessons.lessons': 23,
    'complete-dsa-roadmap.topics': 55,
    'curriculum-topics': 22,
    'dsa-28-patterns.patterns': 28,
    'algorithms-catalog': 94,
    'alg-boards': 94,
    'alg-practice': 94,
    interviews: 293,
    'case-studies': 30,
    'design-course': 103,
    'backend-days': 30,
    'agent-qa': 200,
    masterbooks: 4,
  })) {
    assert.ok(find(key).entries.length >= count, key);
  }
  for (const entry of find('interviews').entries) assert.ok(interviewHints[entry.id], entry.id);
  assert.deepEqual(
    find('design-course').entries.map((e) => e.id),
    curriculum.flatMap((c) => c.topics.map((t) => t.id)),
  );
  for (const phase of AI_ENGINEERING_CURRICULUM) {
    assert.ok(aiGuides[phase.id]);
    assert.deepEqual(
      find('academy-' + phase.id).entries.map((e) => e.id),
      phase.modules.flatMap((m) => m.lessons.map((l) => l.id)),
    );
  }
});

test('Every collection and item has an unambiguous URL and can render its source material safely', () => {
  assert.equal(new Set(library.map((c) => c.id)).size, library.length);
  const urls = new Set();
  for (const c of library) {
    assert.ok(studios[c.view] && subjects[c.subject] && c.entries.length, c.id);
    for (const e of c.entries) {
      assert.ok(e.id && e.title.trim(), c.id);
      const d = { subject: c.subject, shelf: c.id, item: e.id, q: 'x & y' };
      const url = hrefFor(d);
      assert.deepEqual(parseLocation(url), d);
      assert.ok(!urls.has(url), url);
      urls.add(url);
      const html = renderToStaticMarkup(createElement(Detail, { value: e.data, field: 'material' }));
      assert.ok(html.length && !html.includes('<script>'), url);
    }
  }
  assert.ok(urls.size >= 4036);
  assert.match(
    renderToStaticMarkup(
      createElement(Detail, { value: { answer: '<script>alert(1)</script>' }, field: 'sample' }),
    ),
    /Reveal answer.*&lt;script&gt;/,
  );
});

test('Global search destinations resolve against the library index', () => {
  const mapped = getStaticSearchDocuments().map(searchDestination).filter(Boolean);
  assert.ok(mapped.length > 300);
  for (const dest of mapped) {
    const shelf = find(dest.shelf);
    assert.ok(shelf, dest.shelf);
    if (dest.item)
      assert.ok(
        shelf.entries.some((e) => e.id === dest.item),
        JSON.stringify(dest),
      );
    if (dest.q)
      assert.ok(
        shelf.entries.some((e) => e.data.module === dest.q),
        dest.q,
      );
  }
});
