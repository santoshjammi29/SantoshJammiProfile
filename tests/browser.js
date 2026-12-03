import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { preview } from '../scripts/preview.js';
import { roleOrder } from '../scripts/content.js';

const axeSource = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const base = '/SantoshJammiProfile/';
const server = preview('dist', base);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const root = `http://127.0.0.1:${server.address().port}${base}`;
let browser;

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  assert.equal((await page.goto(root)).status(), 200);
  assert.equal(await page.locator('h1').textContent(), 'Santosh Jammi');
  assert.equal(await page.locator('a[href^="https:"]').count(), 1);
  assert.equal(await page.locator('.resume-tools a').count(), 3);
  assert.doesNotMatch(await page.locator('body').innerText(), /selected|notes?|hands.on|\\blabs?\\b/i);

  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const reviewDir = process.env.PORTFOLIO_SCREENSHOTS;
  if (reviewDir) {
    mkdirSync(reviewDir, { recursive: true });
    await page.screenshot({ path: join(reviewDir, 'resume.png'), fullPage: true });
  }
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.resume-tools').isVisible(), false);
  assert.equal(await page.locator('.resume-sheet').isVisible(), true);
  if (reviewDir) await page.pdf({ path: join(reviewDir, 'html-print.pdf'), preferCSSPageSize: true });

  for (const path of ['resume/', 'public-resume/', 'resume/general/', 'projects/', 'case-studies/cdc-replay/', 'engineering-lab/sql-playground/',
    ...roleOrder.map((id) => `resume/${id}/`)]) {
    await page.goto(root + path);
    await page.waitForURL(root);
    assert.equal(await page.locator('h1').textContent(), 'Santosh Jammi');
  }
  for (const [file, type] of [
    ['resume.pdf', 'application/pdf'], ['Santosh_Jammi_CV.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    ['resume.txt', 'text/plain; charset=utf-8'],
  ]) {
    const response = await context.request.get(root + file);
    assert.equal(response.status(), 200);
    assert.equal(response.headers()['content-type'], type);
  }
  for (const path of ['labs/cdc_replay.py', 'labs/test_labs.py', 'matcher-data.json', 'resume/databricks-engineer/resume.pdf']) {
    assert.equal((await context.request.get(root + path)).status(), 404);
  }

  const accessibilityPage = await browser.newPage({ viewport: { width: 320, height: 900 } });
  await accessibilityPage.goto(root);
  await accessibilityPage.evaluate(axeSource);
  const audit = await accessibilityPage.evaluate(() => window.axe.run({
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  }));
  assert.deepEqual(audit.violations.map(({ id }) => id), []);
  console.log('Chromium verified the résumé, legacy redirects, downloads, print, accessibility and narrow layout.');
} finally {
  await browser?.close();
  server.close();
}
