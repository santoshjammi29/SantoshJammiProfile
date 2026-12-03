import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from '../scripts/preview.js';
import { roleOrder } from '../scripts/content.js';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const base = '/SantoshJammiProfile/';
const server = preview('dist', base);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const root = origin + base;
const screenshots = process.env.PORTFOLIO_SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });
let browser;

async function navigate(page, route = '') {
  const response = await page.goto(root + route);
  assert.equal(response.status(), 200, route);
}

async function accessibility(page, label) {
  await page.evaluate(axeSource);
  const results = await page.evaluate(() => window.axe.run({
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  }));
  assert.deepEqual(results.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]), [], label);
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  context.on('weberror', (event) => errors.push(event.error().message));
  await page.addInitScript(() => {
    window.labMetrics = { lcp: 0, cls: 0 };
    if (PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
      new PerformanceObserver((list) => {
        window.labMetrics.lcp = list.getEntries().at(-1).startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    }
    if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
      new PerformanceObserver((list) => {
        window.labMetrics.cls += list.getEntries().filter((entry) => !entry.hadRecentInput)
          .reduce((sum, entry) => sum + entry.value, 0);
      }).observe({ type: 'layout-shift', buffered: true });
    }
  });
  await navigate(page);
  await page.locator('.hero h1').waitFor();
  await page.waitForFunction(() => window.labMetrics.lcp > 0);
  console.log('Desktop homepage local lab metrics', await page.evaluate(() => window.labMetrics));
  if (screenshots) await page.screenshot({ path: join(screenshots, 'desktop.png'), fullPage: true });
  await accessibility(page, 'Home light');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to content');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await accessibility(page, 'Home dark');
  if (screenshots) await page.screenshot({ path: join(screenshots, 'desktop-dark.png'), fullPage: true });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Tracks' }).click();
  for (const id of roleOrder) {
    await page.locator(`.role-grid a[href$="roles/${id}/"]`).click();
    assert.equal(page.url(), root + `roles/${id}/`);
    assert.ok(await page.getByText('Competency matrix', { exact: true }).isVisible());
    await page.locator('.matrix-group summary').first().press('Enter');
    assert.equal(await page.locator('.matrix-group[open]').count(), 1);
    await page.goBack();
    assert.equal(page.url(), root + 'roles/');
    await page.goForward();
    assert.equal(page.url(), root + `roles/${id}/`);
    await navigate(page, `roles/${id}/`);
    await page.reload();
    assert.equal(await page.locator('h1').count(), 1);
    await accessibility(page, id);
    await page.goBack();
    await navigate(page, 'roles/');
  }

  await navigate(page, 'experience/');
  assert.ok(await page.getByRole('heading', { name: 'Professional experience' }).isVisible());
  assert.ok(await page.getByText('Senior Data Engineer', { exact: false }).first().isVisible());
  await accessibility(page, 'Professional experience');
  await navigate(page, 'engineering-lab/cdc-replay/');
  const conflict = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Conflicting version' }) }).last();
  await conflict.locator('summary').press('Enter');
  assert.ok(await conflict.getByText('Batch rejected.', { exact: false }).isVisible());
  await accessibility(page, 'CDC replay lab');
  await navigate(page, 'engineering-lab/');
  assert.equal(await page.locator('.card h3 a').count(), 28);
  await page.getByRole('link', { name: 'Spark partition calculator' }).click();
  await page.getByLabel('Input size (MiB)').fill('2049');
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await page.getByText('Result updated.', { exact: true }).waitFor();
  assert.ok(await page.getByRole('row', { name: 'Partitions 17' }).isVisible());
  await page.getByRole('button', { name: 'Reset' }).click();
  assert.ok(await page.getByRole('row', { name: 'Partitions 8' }).isVisible());
  await navigate(page, 'engineering-lab/sql-plan/');
  await page.getByRole('button', { name: 'Load example' }).click();
  assert.match(await page.locator('#lab-output').innerText(), /COVERING INDEX/);
  await accessibility(page, 'SQL plan explorer');

  await navigate(page, 'projects/');
  await page.locator('select[name="role"]').selectOption('ai-data-engineer');
  await page.locator('select[name="evidence"]').selectOption('implemented');
  assert.equal(await page.locator('[data-filter-item]:visible').count(), 2);
  assert.ok(await page.getByRole('link', { name: 'LLM Evaluation Lab' }).isVisible());
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.locator('select[name="tech"]').selectOption('DAX');
  assert.ok(await page.getByRole('link', { name: 'Fabric Analytics Platform' }).isVisible());
  await accessibility(page, 'Projects filtered');
  await navigate(page, 'skills/');
  const allSkills = await page.locator('[data-filter-item]:visible').count();
  await page.locator('select[name="role"]').selectOption('senior-data-engineer');
  await page.locator('select[name="evidence"]').selectOption('implemented');
  const filteredSkills = page.locator('[data-filter-item]:visible');
  assert.ok(await filteredSkills.count() > 0 && await filteredSkills.count() < allSkills);
  assert.ok(await filteredSkills.evaluateAll((rows) => rows.every((row) =>
    row.dataset.evidence === 'implemented' && row.dataset.role.split(' ').includes('senior-data-engineer'))));
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.getByRole('searchbox').fill('DAB');
  assert.ok(await page.getByRole('heading', { name: 'Declarative Automation Bundles', exact: true }).isVisible());
  await navigate(page, 'search/');
  await page.getByRole('searchbox').fill('rollback');
  assert.ok(await page.getByRole('heading', { name: 'Rollback', exact: true }).isVisible());

  await navigate(page, 'roles/ai-data-engineer/');
  await page.getByRole('button', { name: 'Copy LinkedIn About' }).click();
  await page.getByText('Copied to clipboard.', { exact: true }).waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /retrieval pipelines/);
  await navigate(page, 'resume/');
  const resumeLinks = page.locator('.card h3 a');
  assert.equal(await resumeLinks.count(), roleOrder.length + 1);
  for (const link of await resumeLinks.all()) {
    assert.equal(await link.getAttribute('download'), null);
    const href = await link.getAttribute('href');
    const opened = page.waitForEvent('popup');
    await link.click();
    const resume = await opened;
    await resume.waitForLoadState();
    assert.equal(resume.url(), new URL(href, page.url()).href);
    assert.ok(await resume.getByRole('heading', { name: 'Professional experience' }).isVisible());
    assert.ok(await resume.getByRole('heading', { name: 'Selected Projects' }).isVisible());
    await accessibility(resume, 'Résumé ' + href);
    if (screenshots) {
      const id = new URL(resume.url()).pathname.split('/').filter(Boolean).at(-1);
      await resume.screenshot({ path: join(screenshots, 'resume-' + id + '.png'), fullPage: true });
    }
    await resume.close();
  }
  await navigate(page, 'roles/ai-data-engineer/');
  const opened = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Open role résumé' }).click();
  const resume = await opened;
  await resume.waitForLoadState();
  assert.equal(resume.url(), root + 'resume/ai-data-engineer/');
  await resume.close();
  await navigate(page, 'resume/ai-data-engineer/');
  const pdfLink = page.getByRole('link', { name: 'Open PDF' });
  assert.equal(await pdfLink.getAttribute('target'), '_blank');
  assert.equal(await pdfLink.getAttribute('download'), null);
  const pdf = await page.request.get(root + 'resume/ai-data-engineer/resume.pdf');
  assert.equal(pdf.headers()['content-type'], 'application/pdf');
  assert.doesNotMatch(pdf.headers()['content-disposition'] ?? '', /attachment/i);
  assert.equal(await page.getByRole('link', { name: 'Download DOCX' }).getAttribute('download'), 'Santosh-Jammi-ai-data-engineer.docx');
  assert.match((await page.request.get(root + 'resume/ai-data-engineer/resume.docx')).headers()['content-type'], /wordprocessingml/);
  assert.match(await (await page.request.get(root + 'resume/ai-data-engineer/resume.md')).text(), /^# Santosh Jammi/);
  assert.equal((await (await page.request.get(root + 'resume/ai-data-engineer/resume.json')).json()).id, 'ai-data-engineer');
  assert.match(await (await page.request.get(root + 'resume/ai-data-engineer/resume.txt')).text(), /LLM Evaluation Lab/);
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.resume-job-heading h3').first().evaluate((heading) => getComputedStyle(heading).color),
    'rgb(21, 40, 61)');
  assert.equal(await page.locator('.site-header').isVisible(), false);
  assert.equal(await page.locator('.resume-tools').isVisible(), false);
  assert.equal(await page.locator('.resume-sheet').isVisible(), true);
  if (screenshots) await page.pdf({ path: join(screenshots, 'html-print.pdf'), preferCSSPageSize: true });
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();

  await navigate(page, 'match/?role=ai-data-engineer');
  const requestUrls = [];
  page.on('request', (request) => requestUrls.push([request.url(), request.method(), request.postData()]));
  await page.locator('textarea').fill('Required: Python, RAG and 5+ years in an Azure role.\nPreferred: C++ and no-leak-marker\nResponsibilities: Operate retrieval and mentor engineers.');
  await page.getByRole('button', { name: 'Compare requirements' }).click();
  await page.getByText('Comparison ready.').waitFor();
  assert.match(await page.locator('#match-results').innerText(), /Python \(required\)/);
  assert.match(await page.locator('#match-results').innerText(), /LLM Evaluation Lab/);
  assert.ok(requestUrls.some(([url]) => url === root + 'matcher-data.json'));
  for (const [url, method, body] of requestUrls) {
    assert.ok([root + 'matcher-data.json', root + 'matcher.js', root + 'mark.png'].includes(url), url);
    assert.equal(method, 'GET');
    assert.equal(body, null);
  }
  assert.equal(new URL(page.url()).searchParams.has('description'), false);
  assert.equal(await page.evaluate(() => JSON.stringify({ localStorage, sessionStorage }).includes('no-leak-marker')), false);
  await accessibility(page, 'Matcher results');

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 2, reducedMotion: 'reduce', colorScheme: 'light' });
  const mobileSession = await mobile.context().newCDPSession(mobile);
  await mobileSession.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await mobile.addInitScript(() => {
    window.mobileMetrics = {};
    new PerformanceObserver((list) => { window.mobileMetrics.lcp = list.getEntries().at(-1).startTime; })
      .observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await mobile.bringToFront();
  await navigate(mobile);
  await mobile.waitForFunction(() => window.mobileMetrics.lcp > 0);
  console.log('Mobile homepage local lab metrics, 4x CPU throttle', await mobile.evaluate(() => window.mobileMetrics));
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const menu = mobile.getByRole('button', { name: 'Menu' });
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  await menu.click();
  assert.equal(await mobile.getByRole('navigation', { name: 'Main' }).isVisible(), true);
  await mobile.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.equal(await mobile.evaluate(() => document.activeElement.textContent), 'Menu');
  assert.equal(await mobile.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
  await accessibility(mobile, 'Homepage mobile');
  if (screenshots) await mobile.screenshot({ path: join(screenshots, 'mobile.png'), fullPage: true });
  await mobile.setViewportSize({ width: 320, height: 700 });
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await mobile.setViewportSize({ width: 390, height: 844 });
  await navigate(mobile, 'resume/ai-data-engineer/');
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await accessibility(mobile, 'Résumé mobile');
  if (screenshots) await mobile.screenshot({ path: join(screenshots, 'resume-mobile.png'), fullPage: true });
  await mobile.setViewportSize({ width: 320, height: 700 });
  await navigate(mobile, 'resume/');
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await navigate(fallback, 'match/');
  assert.equal(await fallback.locator('textarea').isDisabled(), true);
  assert.ok(await fallback.getByRole('navigation', { name: 'Main' }).isVisible());
  await navigate(fallback, 'public-resume/');
  assert.ok(await fallback.getByRole('link', { name: 'View general résumé' }).isVisible());
  assert.equal((await page.request.get(root + 'private/history.json')).status(), 404);
  assert.equal((await page.request.get(root + '%2e%2e%2fREADME.md')).status(), 404);
  const missing = await page.request.get(root + 'roles/invalid/');
  assert.equal(missing.status(), 404);
  assert.match(await missing.text(), /<h1>Page not found<\/h1>/);
  await navigate(page, 'recruiter/devops-engineer/');
  assert.ok(await page.getByRole('heading', { name: 'Hiring for DevOps / DataOps Engineer' }).isVisible());
  assert.ok(await page.getByRole('link', { name: 'Download PDF' }).isVisible());
  await accessibility(page, 'DataOps recruiter brief');
  await navigate(page, 'privacy/');
  await accessibility(page, 'Privacy');
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await navigate(page, 'engineering-lab/workload-cost/');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Lab reflows at ' + width);
  }
  assert.deepEqual(errors, []);
  console.log('Chromium passed subpath navigation, all role routes, theme, filters, search, clipboard, downloads, print, matcher privacy, keyboard, reduced motion and 28 axe checks.');
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
