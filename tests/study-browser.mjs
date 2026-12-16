// Launch the actual app and learning router on loopback. Only the external identity service is simulated.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import express from 'express';
import router from '../server/routes/learningEngineRoutes.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const axe = require('axe-core');
const api = express();
api.use(express.json());
api.get('/auth/v1/user', (_req, res) => res.json({ id: 'browser-test' }));
api.use('/api/learning', router);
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
    if (!url.pathname.startsWith('/api/learning/')) return route.fulfill({ status: 401, json: {} });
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
  await heading('Guided study').waitFor();
  assert.equal(study.url(), base + '?version=2');
  assert.equal(page.url(), base);
  assert.ok(await study.evaluate(() => window.opener === null));
  await study.addScriptTag({ content: axe.source });
  const failures = [];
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
  await study.getByRole('button', { name: /Files, folders and the terminal/ }).getByLabel('Saved').waitFor();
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
