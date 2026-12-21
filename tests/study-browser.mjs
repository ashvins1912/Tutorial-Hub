// Launch the actual app and learning router on loopback. Only the external identity service is simulated.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import express from 'express';
import profile from '../server/routes/profileRoutes.ts';
import router from '../server/routes/learningEngineRoutes.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const axe = require('axe-core');
const api = express();
api.use(express.json());
api.get('/auth/v1/user', (_req, res) => res.json({ id: 'browser-test' }));
api.use('/api/learning', router);
api.use('/api/profile', profile);
const server = api.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
process.env.SUPABASE_URL = origin;
process.env.SUPABASE_ANON_KEY = 'local-fixture';
let vite, browser;
try {
  vite = await createServer({
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    plugins: [
      {
        name: 'study-fixture',
        enforce: 'pre',
        transform(code, id) {
          if (id.endsWith('/src/main.tsx'))
            return code.replace(
              "import { AuthGate } from './auth/AuthGate';",
              "import AuthGate from './App';",
            );
        },
      },
    ],
  });
  await vite.listen();
  const base = vite.resolvedUrls.local[0];
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium' });
  const context = await browser.newContext({
    viewport: { width: 1360, height: 850 },
    reducedMotion: 'reduce',
  });
  context.setDefaultTimeout(45000);
  const errors = [];
  context.on('page', (page) => page.on('pageerror', (err) => errors.push(err.message)));
  await context.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.pathname !== '/api/profile/stats' && !url.pathname.startsWith('/api/learning/'))
      return route.fulfill({ status: 401, json: {} });
    const response = await route.fetch({
      url: origin + url.pathname,
      headers: { ...req.headers(), authorization: 'Bearer local-fixture' },
    });
    await route.fulfill({ response });
  });
  const page = await context.newPage();
  await page.goto(base);
  const popup = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'New version' }).click();
  const study = await popup;
  const button = (name, p = study) => p.getByRole('button', { name, exact: true });
  const heading = (name) => study.getByRole('heading', { name, exact: true });
  await heading('Learning library').waitFor();
  assert.equal(study.url(), base + '?version=2');
  assert.equal(page.url(), base);
  assert.ok(await study.evaluate(() => window.opener === null));
  await study.addScriptTag({ content: axe.source });
  const failures = [];
  const library = study.locator('.lib');
  const libraryLink = (name) => library.getByRole('link', { name, exact: true });
  const menu = (name) =>
    study.getByRole('navigation', { name: 'Application version' }).getByRole('link', { name, exact: true });
  const libraryAudit = async (label) => {
    const issues = await study.evaluate(async () => {
      const result = await window.axe.run('.lib', {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
      return result.violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary]);
    });
    console.log(label, JSON.stringify(issues));
    failures.push(...issues);
    assert.ok(await study.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
  };
  await libraryAudit('Library home');
  const { studios } = await import('../src/features/library/navigation.ts');
  assert.deepEqual((await library.locator('.lib-chips a').evaluateAll(links =>
    links.map(link => new URL(link.href).searchParams.get('view')))).sort(), Object.keys(studios).sort());
  // Exercise the actual lazy imports and mounts, not just the presence of a link.
  for (const href of await library
    .locator('.lib-chips a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))) {
    const view = new URL(href, base).searchParams.get('view');
    await library.locator('.lib-chips a[href="' + href + '"]').click();
    await study.getByRole('navigation', { name: 'Studio path' }).waitFor();
    await study.waitForFunction(() => {
      const main = document.querySelector('main');
      return main && !main.querySelector('[role=status].animate-pulse') && main.innerText.trim().length > 0;
    });
    if (view === 'profile') await study.getByText('Edit Profile & Goals', { exact: true }).waitFor();
    const content = await study.locator('main').first().innerText();
    assert.doesNotMatch(content, /encountered a temporary error|needs the latest app update/, view);
    assert.equal(new URL(study.url()).searchParams.get('view'), view);
    console.log('Opened', view, content.slice(0, 45).replaceAll('\n', ' '));
    await menu('Library').click();
    await heading('Learning library').waitFor();
  }
  // Voice navigation should recognize the entire visible card, including its description.
  const dsaCard = library.locator('.lib-cards a').filter({ hasText: 'Data structures & algorithms' });
  const visibleLabel = (await dsaCard.innerText()).replace(/\s+/g, ' ').trim();
  assert.ok(visibleLabel.startsWith('Data structures & algorithms '));
  await libraryLink(visibleLabel).click();
  await library.locator('.lib-shelves a').filter({ hasText: 'Complete DSA course' }).first().click();
  await library.getByRole('heading', { name: '2. Arrays', exact: true }).click();
  await study.getByRole('heading', { name: '2. Arrays', level: 2, exact: true }).waitFor();
  assert.equal(new URL(study.url()).searchParams.get('item'), 'arrays');
  await study.reload();
  await study.getByRole('heading', { name: '2. Arrays', level: 2, exact: true }).waitFor();
  await study.addScriptTag({ content: axe.source });
  await study.goBack();
  await heading('Complete DSA course').waitFor();
  await menu('Library').click();
  await study.setViewportSize({ width: 360, height: 810 });
  await heading('Learning library').waitFor();
  await libraryAudit('Phone library');
  const search = study.getByRole('searchbox', { name: 'Search the library' });
  await search.fill('Netflix');
  const caseTitle = 'Netflix — Video Streaming Platform';
  await library
    .locator('.lib-list a[href*="shelf=case-studies"]')
    .filter({ hasText: 'Netflix' })
    .first()
    .click();
  await heading(caseTitle).waitFor();
  await libraryAudit('Case study');
  await study.setViewportSize({ width: 1360, height: 850 });
  await libraryLink('Open System Design Studio').click();
  await study.getByRole('heading', { name: caseTitle, level: 3, exact: true }).waitFor();
  assert.equal(new URL(study.url()).searchParams.get('version'), '2');
  await study.getByRole('link', { name: 'Return to reading' }).click();
  await heading(caseTitle).waitFor();
  await menu('Library').click();
  await search.fill('numpy arrays');
  const lesson = 'NumPy arrays, shapes and vectorization';
  await library.getByRole('heading', { name: lesson, exact: true }).click();
  await libraryLink('Open AI Academy').click();
  await study.getByRole('heading', { name: lesson, level: 2, exact: true }).waitFor();
  await menu('Guided study').click();
  await heading('Guided study').waitFor();
  async function audit(label) {
    await study.locator('.study fieldset').first().waitFor({ state: 'attached' });
    const issues = await study.evaluate(async () => {
      const result = await window.axe.run('.study', {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
      return result.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 4).map((n) => [n.target, n.failureSummary]),
      ]);
    });
    console.log(label, JSON.stringify(issues));
    failures.push(...issues);
    assert.ok(await study.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
  }
  await audit('first lesson');
  await button('Start here', page).click();
  // Prove that both reading positions are mounted before testing a live update.
  await button('Save', page).waitFor();
  await button('Save').click();
  await button('Saved').waitFor();
  await button('Saved', page).waitFor();
  await button('Next lesson', page).click();
  await page.getByRole('heading', { name: 'Files, folders and the terminal' }).waitFor();
  await heading('How a computer runs a program').waitFor();
  await button('Save', page).click();
  await button('Saved', page).waitFor();
  await study
    .getByRole('button', { name: /Files, folders and the terminal/ })
    .getByLabel('Saved')
    .waitFor();
  await heading('How a computer runs a program').waitFor();
  await study.setViewportSize({ width: 360, height: 810 });
  const first = study.locator('summary').filter({ hasText: 'First exercises' }).first();
  await first.focus();
  await study.keyboard.press('Enter');
  await study.getByLabel('Choose a studio').selectOption('db-internals');
  await study.getByText('Compare your reasoning', { exact: true }).first().click();
  await study.getByText('Inside the unfinished operation', { exact: false }).waitFor();
  const primer = button('Review first · SQL tables and joins');
  await primer.click();
  await study.getByRole('dialog').waitFor();
  await study.keyboard.press('Escape');
  assert.ok(await primer.evaluate((el) => el === document.activeElement));
  await audit('phone studio exercise');
  await first.click();
  const workshops = study.locator('summary').filter({ hasText: 'Pattern workshops' }).first();
  await workshops.click();
  await button('5. Master').click();
  await button('Start scored practice').click();
  const prompt = await study.getByText('Readers borrow books numbered', { exact: false }).innerText();
  const n = Number(prompt.match(/\[(\d+)/)[1]);
  await study.getByRole('spinbutton', { name: '1. Your result' }).fill(String(2 * n + 2));
  await study.getByRole('radio', { name: 'Test for membership', exact: false }).check();
  await audit('scored practice');
  await button('Check both answers').click();
  await heading('Scored practice · 2 / 2').waitFor();
  await button('Try another input').click();
  // The score is already visible on the feedback screen. Only the next round has an answer field.
  const nextAnswer = study.getByRole('spinbutton', { name: '1. Your result' });
  await nextAnswer.waitFor();
  assert.equal(await nextAnswer.inputValue(), '');
  await study.getByText('Attempts · 1 · Last 2/2', { exact: false }).waitFor();
  assert.notEqual(
    await study.getByText('Readers borrow books numbered', { exact: false }).innerText(),
    prompt,
  );
  await workshops.click();
  await study.locator('summary').filter({ hasText: 'Python practice for' }).first().click();
  await study.getByText('Two Sum', { exact: true }).first().click();
  await study.getByPlaceholder('Your predicted output').first().fill('[0,1]');
  await button('Check output').first().click();
  await study.getByText('Correct. Can you explain', { exact: false }).waitFor();
  await audit('interview practice');
  await study.getByRole('link', { name: 'Current app' }).click();
  await study.getByRole('link', { name: 'New version' }).waitFor();
  assert.equal(study.url(), base);
  assert.deepEqual(errors, []);
  assert.deepEqual(failures, []);
  console.log('Study keyboard, accessibility, navigation, scoring, prediction and mobile checks passed.');
} finally {
  await browser?.close();
  await vite?.close();
  server.close();
}
