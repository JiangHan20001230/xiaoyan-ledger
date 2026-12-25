#!/usr/bin/env node
/*
 * Smoke test for the public HTTPS deployment (deed.page). The browser's
 * first-load network can be slow/flaky, so navigation retries a few times.
 * This is the same user flow an iPhone recipient follows: open -> demo -> add
 * offline -> reload offline.
 */

const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const BASE_URL = process.env.LEDGER_URL || 'https://xiaoyan-ledger.deed.page/';
const STORAGE_KEY = 'xiaoyan-ledger-v1';

async function gotoWithRetry(page, url, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      console.log(`  opening ${url} (attempt ${attempt})...`);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      return;
    } catch (error) {
      lastError = error;
      console.log('  retry after:', String(error.message).split('\n')[0]);
      await page.waitForTimeout(1000);
    }
  }
  throw lastError;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: 'zh-CN',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await gotoWithRetry(page, BASE_URL);
  await page.locator('.onboarding').waitFor({ timeout: 30000 });
  assert.match(await page.title(), /小盐账本/);
  assert.equal(await page.locator('link[rel="manifest"]').getAttribute('href'), './manifest.json');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('deed-hosted')), true);
  console.log('✓ Hosted HTTPS page loads; manifest link and deed-hosted layout are active');

  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 90000 });
  await page.waitForTimeout(500);
  console.log('✓ Hosted Service Worker is active and controlling the page');

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('.onboarding').waitFor({ timeout: 15000 });
  console.log('✓ Hosted page reloads while offline');

  await page.getByRole('button', { name: '先看看示例账本' }).click();
  await page.locator('.hero').waitFor();
  await page.waitForTimeout(400);
  const overlap = await page.evaluate(() => {
    const badge = document.querySelector('[data-deed-badge]');
    if (!badge) return 'missing-badge';
    const b = badge.getBoundingClientRect();
    const navbar = document.querySelector('.bottom-nav').getBoundingClientRect();
    return Array.from(document.querySelectorAll('.nav-item, .nav-add')).some((el) => {
      const r = el.getBoundingClientRect();
      return !(r.right <= b.left || r.left >= b.right || r.bottom <= b.top || r.top >= b.bottom);
    }) ? 'overlap' : 'clear';
  });
  assert.equal(overlap, 'clear');
  console.log('✓ Free-host badge does not cover bottom navigation');

  await page.getByRole('button', { name: '快速记一笔餐饮' }).click();
  await page.locator('.sheet').waitFor();
  await page.fill('#tx-amount', '20.50');
  await page.fill('#tx-note', '断网也记一笔');
  await page.getByRole('button', { name: '记下这笔支出' }).click();
  await page.locator('.sheet').waitFor({ state: 'detached' });
  await page.waitForTimeout(400);
  assert.match(await page.locator('#screen').innerText(), /断网也记一笔/);
  assert.match(await page.locator('#toast').innerText(), /自动保存/);

  await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('.hero').waitFor({ timeout: 15000 });
  assert.match(await page.locator('#screen').innerText(), /断网也记一笔/);
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  assert.ok(stored.transactions.some((item) => item.note === '断网也记一笔' && item.amount === 2050));
  await context.setOffline(false);
  console.log('✓ Offline add + offline reload: transaction stays in localStorage and is auto-saved');

  assert.equal(errors.length, 0, errors.join('\n'));
  await context.close();
  await browser.close();
  console.log('\nHOSTED SMOKE PASSED');
}

main().catch((error) => {
  console.error('\nHOSTED TEST FAILED');
  console.error(error);
  process.exit(1);
});
