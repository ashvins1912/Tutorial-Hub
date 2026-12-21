import { catalog } from '../../shared/brainCatalog.ts';
import { problems } from '../../shared/brainProblems.ts';
import { target } from '../../shared/brainDrill.ts';
import { round } from '../../src/features/dsa-games/engine/interviewGames.ts';
import { labs, sample } from '../../src/features/dsa-games/engine/advanced.ts';
import { quizFor } from '../../src/features/dsa-games/engine/coach.ts';
import { buildRounds, scoreKey } from '../../src/features/dsa-games/engine/reasoning.ts';
import { drills, switchTasks } from '../../src/features/dsa-games/engine/coachDrills.ts';
import { interview, profileKey } from '../../src/features/dsa-games/engine/coach.ts';
import { DSA_GAME_CHALLENGES } from '../../src/features/dsa-games/data/challenges.ts';
import { ALL_SYSTEM_CRISIS_SCENARIOS } from '../../src/features/dsa-games/data/allSystemDesignScenarios.ts';
import { SQL_GAME_CHALLENGES } from '../../src/features/dsa-games/data/sqlChallenges.ts';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium' });
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false } });
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
p.setDefaultTimeout(30000);
const errors = [];
p.on('response', (response) => {
  if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
});
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 100));
});
const click = async (name) =>
  p
    .getByRole('button', { name, exact: typeof name === 'string' })
    .first()
    .click();
const select = async (id) => p.getByLabel('Coach topic').selectOption(id);
const scores = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), profileKey);
async function answer(r, label = 'Prediction') {
  if (r.options.length) await click(r.answer);
  else {
    await p.getByLabel(label, { exact: true }).fill(r.answer);
    await click(label === 'Prediction' ? 'Check' : 'Check prediction');
  }
}
try {
  await server.listen();
  await p.goto(server.resolvedUrls.local[0] + 'tests/game-coach/');
  const query = p.getByLabel('Search core missions');
  await query.fill('First negative');
  await p.getByText('1 matching missions', { exact: true }).waitFor();
  await click('Play');
  await click('3. Code Judge');
  const language = p.getByLabel('Judge language');
  const editor = p.locator('textarea').first();
  const python = 'def solve(a):\n    return next((i for i,x in enumerate(a) if x<0), -1)';
  await language.selectOption('python');
  await editor.fill('def solve(a):\n    return 0');
  await click('Run Samples');
  await p.getByText(/Partial Pass/).waitFor({ timeout: 60000 });
  await editor.fill(python);
  await click('Run Samples');
  await p.getByText(/Accepted · 2\/2/).waitFor({ timeout: 60000 });
  await language.selectOption('java');
  await editor.fill(
    'public static int solve(int[] a){for(int i=0;i<a.length;i++) if(a[i]<0)return i;return -1;}',
  );
  await click('Run Samples');
  await p.getByText(/Accepted · 2\/2/).waitFor({ timeout: 60000 });
  await language.selectOption('python');
  assert.equal(await editor.inputValue(), python);
  await language.selectOption('java');
  await click('Submit & Judge');
  await p.getByText(/Code accepted · finish both puzzles/).waitFor({ timeout: 60000 });
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await click('Learning Coach');
  const id = 'pattern:hashmap-hashset-lookup';
  await select(id);
  await click('Start guided practice');
  for (const r of buildRounds(id).slice(0, 4)) {
    await answer(r, 'Integer answer');
    await click('Next level');
  }
  await p.getByLabel('Your reasoning').fill('Use complement lookup and check duplicate keys');
  await click('Compare reasoning');
  await click('Finish review');
  for (const r of drills(id, 0, 100, {})) {
    await answer(r);
    await click('Continue');
  }
  await click('Continue to linked game');
  await p.getByText('Hide 2D/3D Visualizer').waitFor();
  const challenge = DSA_GAME_CHALLENGES[0];
  async function solveMission(challenge) {
    for (const [stage, cards] of [
      ['foundation', challenge.foundationCards],
      ['pipeline', challenge.pipelineBlocks],
    ]) {
      for (const card of cards.filter((c) => c.targetSlot)) {
        await p.locator('[aria-pressed]').getByText(card.label, { exact: true }).first().click();
        await p.locator('[data-' + stage + '-slot="' + card.targetSlot + '"]').click();
      }
    }
    await p.locator('textarea').first().fill(challenge.referenceSolution);
  }
  await solveMission(challenge);
  await click('Run Samples');
  await p.locator('[data-submit-code=true]:enabled').waitFor();
  assert.equal((await scores())[id].scores.Code, undefined);
  await click('Submit & Judge');
  await p.getByLabel('Coach topic').waitFor({ timeout: 15000 });
  assert.equal((await scores())[id].scores.Code, 100);
  assert.equal((await scores())[id].scores.Pipeline, 100);
  await select('sd30:sd30-indexing');
  await click('Practise linked game');
  await click('Run SQL Judge');
  await p.locator('textarea').first().fill(SQL_GAME_CHALLENGES[1].optimalSql);
  await click('Run SQL Judge');
  await select('sd30:sd30-cdn');
  await click('Practise linked game');
  await p.getByText(/cdn/i).first().waitFor();
  for (const m of ALL_SYSTEM_CRISIS_SCENARIOS.find((s) => s.id === 'video-cdn-spike').mitigations.filter(
    (m) => !m.isTrap,
  ))
    await p.getByText(m.name, { exact: true }).first().click();
  await click('Run Crisis Test Suite');
  await select('algo:prefix-sum-hash');
  assert.equal((await scores())['sd30:sd30-cdn'].scores.Architecture, 100);
  await click('Practise linked game');
  await solveMission(DSA_GAME_CHALLENGES.find((t) => t.id === 'core-prefix-pairs'));
  await click('Submit & Judge');
  await p.getByLabel('Coach topic').waitFor();
  assert.equal((await scores())['algo:prefix-sum-hash'].scores.Code, 100);
  await select('sd30:sd30-client-server');
  await click('Practise linked game');
  await p.locator('.grid.gap-3 button').first().click();
  await click('Finish Round');
  await select(id);
  const before = await scores();
  await click(/Mock interview/);
  for (const r of interview(id, before)) await answer(r);
  await click('Save interview');
  await p.reload();
  await click('Learning Coach');
  const profile = await scores();
  assert.equal(profile[id].scores.Interview, 100);
  assert.equal(profile['sd30:sd30-indexing'].scores.SQL, 100);
  assert.equal(before['algo:prefix-sum-hash'].attempts, 3);
  assert.equal(profile['algo:prefix-sum-hash'].attempts, 4);
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
  await click('Advanced Lab');
  for (const lab of labs) {
    await click(lab.title);
    await p.getByLabel('Predicted value').fill(String(sample(lab, 0).answer));
    await click('Check prediction');
    await p.getByText(/Correct · Result/).waitFor();
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
    await click('New input');
  }
  await click('Full App Mastery');
  await p.getByPlaceholder(/Filter .*topics/).fill('Bellman');
  await click('Quiz');
  await p.getByText('Question 1 / 1').waitFor();
  await p.getByText(quizFor('pattern:shortest-path-weighted').prompt).waitFor();
  await click('Learning Coach');
  await p.getByLabel('DSA difficulty').selectOption('2');
  await click('Play Constraint Switch');
  const decisions = switchTasks(2, 0, 0);
  for (const [i, t] of decisions.entries()) {
    if (!i) await click(t.options.find((o) => o !== t.answer));
    else await answer(t);
    if (i === 1)
      assert.equal(
        await p.getByRole('link', { name: /Implement on LeetCode/ }).getAttribute('href'),
        'https://leetcode.com/problems/jump-game/',
      );
    await click('Continue');
  }
  await click('Save decisions');
  assert.equal(await p.getByLabel('Coach topic').inputValue(), decisions[0].id);
  assert.equal((await scores())[decisions[0].id].scores.Comparison, 0);
  assert.equal((await scores())[decisions[0].id].scores.Application, 100);
  await select(id);
  await click('Start guided practice');
  for (const r of buildRounds(id, 1).slice(0, 4)) {
    await answer(r, 'Integer answer');
    await click('Next level');
  }
  await p.getByLabel('Your reasoning').fill('Count prior complements to preserve distinct pairs.');
  await click('Compare reasoning');
  await click('Finish review');
  await click('Exit session');
  await p.reload();
  const history = await p.evaluate(() => JSON.parse(localStorage.getItem('tutorial-hub.reasoning.v1')));
  assert.equal(history[scoreKey(id, 0)], 4);
  assert.equal(history[scoreKey(id, 1)], 4);
  assert.equal(history.Recognition, undefined);
  await click('Learning Coach');
  await click('Interview Games');
  const session = round(0, 0);
  const attempts = (await scores())[id].attempts;
  for (const [i, c] of session.cards.entries()) {
    await click(c.move);
    assert.equal(
      await p.getByRole('link', { name: /Implement .* · (CSES|LeetCode)/ }).getAttribute('href'),
      c.url,
    );
    if (i < 4) {
      assert.equal((await scores())[id].attempts, attempts);
      await click('Continue game');
    }
  }
  assert.equal((await scores())[id].scores.Comparison, 100);
  await click('Bug Hunt');
  await click(session.cases.find((c) => c.faulty === c.expected).input);
  assert.equal((await scores())[id].scores.Debugging, 0);
  await click('Play again');
  await click(round(0, 1).cases.find((c) => c.faulty !== c.expected).input);
  assert.equal((await scores())[id].scores.Debugging, 100);
  await click('Trace Challenge');
  await p.getByLabel('Game topic').selectOption('11');
  const traceRun = round(11, 0);
  for (const [i, [q, n]] of traceRun.trace.steps.entries()) {
    await p.getByText(q, { exact: true }).waitFor();
    await p.getByLabel('Trace value').fill(String(n));
    await click('Check step');
    if (i < traceRun.trace.steps.length - 1) await click('Continue game');
  }
  assert.equal((await scores())[traceRun.mission.topic].scores.Application, 100);
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
  await p.getByText('Coding library · 60 problems').click();
  await p.getByLabel('Search coding library').fill('Flight Discount');
  await p.getByText('CSES 1195 · Flight Discount').click();
  await click('Practise this topic');
  assert.equal(await p.getByLabel('Game topic').inputValue(), '7');
  await click('Bug Hunt');
  await click(round(7, 0).cases.find((c) => c.faulty !== c.expected).input);
  await click('Review in coach');
  assert.equal(await p.getByLabel('Coach topic').inputValue(), 'algo:dijkstra-shortest-path');
  await click('Brain Drill');
  async function complete(first) {
    for (const i of target(first)) await click(first.clue_tokens[i].text);
    await click('Check clues');
    await click('Next stage');
    await click(first.pattern_options[0].label);
    await click('Next stage');
    const rows = p.locator('[draggable=true]');
    for (const [i, step] of first.logic_blocks.entries()) {
      let pos = (await rows.allTextContents()).findIndex((t) => t.includes(step));
      assert.ok(pos >= i);
      while (pos > i) await click('Move step ' + (pos-- + 1) + ' up');
    }
    await click('Validate logic');
    await click('Next stage');
    await click('Forward');
    await click('Back');
    await click(first.bug + 1 + '. ' + (first.repairs?.[first.bug] ?? first.fault));
    await p.getByText(first.problem_meta.title + ' · 4/4').waitFor();
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
    await click(first === problems[0] ? 'Return to skill tree' : 'Return to practice');
  }
  await click('Receipt pairs');
  await complete(problems[0]);
  await p.getByText('DSA practice library · 136 topics', { exact: true }).click();
  await p.getByLabel('Search drill library').fill('Fenwick');
  await click('Case · Fenwick Tree (BIT)');
  await complete(catalog.find((t) => t.id === 'algo:fenwick-tree-bit-case'));
  await p.getByText('DSA practice library · 136 topics', { exact: true }).click();
  await p.getByLabel('Search drill library').fill('Fenwick');
  await click('Transfer · Fenwick Tree (BIT)');
  await complete(catalog.find((t) => t.id === 'algo:fenwick-tree-bit-review'));
  await p.getByText('DSA practice library · 136 topics', { exact: true }).click();
  await p.getByText(/2 \/ 272 library rounds passed/).waitFor();
  await p.getByText('Skill tree · 1 / 15', { exact: true }).waitFor();
  await p.reload();
  await click('Brain Drill');
  await p.getByRole('button', { name: '✓ Receipt pairs' }).waitFor();
  await click('Learning Coach');
  await p.clock.install();
  await click(/Mock interview/);
  await p.clock.fastForward(301000);
  await p.getByText(/Time up/).waitFor();
  await click('Save interview');
  await click('Brain Drill');
  await click('5-minute warmup');
  await p.clock.fastForward(301000);
  await p.getByRole('button', { name: 'Start drill', exact: true }).waitFor();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
