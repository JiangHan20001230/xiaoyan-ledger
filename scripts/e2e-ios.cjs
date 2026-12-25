#!/usr/bin/env node
/*
 * iPhone-focused smoke checks using Playwright WebKit.
 * Covers the iOS install guidance, a WeChat in-app-browser warning,
 * Home-Screen standalone detection, and offline localStorage persistence.
 */

const assert = require('node:assert/strict');
const path = require('node:path');
const { webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const BASE_URL = process.env.LEDGER_URL || 'http://127.0.0.1:4173/';
const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1';
const IPHONE_WECHAT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.60(0x18003c2d) NetType/WIFI Language/zh_CN';

const results = [];
function pass(name) {
  results.push(name);
  console.log(`✓ ${name}`);
}

async function main() {
  const browser = await webkit.launch({ headless: true });

  // 1. iPhone Safari tab: show the “add to Home Screen first” card.
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    userAgent: IPHONE_SAFARI,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('.onboarding').waitFor({ timeout: 30000 });
  assert.match(await page.title(), /小盐账本/);
  assert.equal(await page.locator('.install-tip').count(), 1);
  assert.match(await page.locator('.install-tip').innerText(), /添加到主屏幕/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  await page.screenshot({ path: path.resolve(__dirname, '..', 'screenshots', 'ios-onboarding.png') });
  pass('iPhone Safari 引导页出现“先添加到主屏幕”的安装提示');

  // Wait for the service worker and prove it controls the page.
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 15000 });

  await page.getByRole('button', { name: '先看看示例账本' }).click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: '快速记一笔餐饮' }).click();
  await page.locator('.sheet').waitFor();
  await page.fill('#tx-amount', '23.50');
  await page.fill('#tx-note', '离线也会保留');
  await page.getByRole('button', { name: '记下这笔支出' }).click();
  await page.locator('.sheet').waitFor({ state: 'detached' });
  await page.waitForTimeout(300);
  const before = await page.locator('#screen').innerText();
  assert.match(before, /离线也会保留/);
  assert.match(before, /6,099/);

  // Playwright WebKit's global offline flag raises an internal error on reload;
  // verify the prerequisites here (active controller, cached shell) and keep
  // the full offline reload test in the Chromium suite.
  const swInfo = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    const cacheNames = await caches.keys();
    const cache = await caches.open(cacheNames.find((name) => name.startsWith('xiaoyan-ledger-')));
    const paths = (await cache.keys()).map((request) => new URL(request.url).pathname);
    return { active: registration.active?.state, controller: Boolean(navigator.serviceWorker.controller), paths };
  });
  assert.equal(swInfo.active, 'activated');
  assert.equal(swInfo.controller, true);
  assert.ok(swInfo.paths.some((item) => item.endsWith('/styles.css')));
  assert.ok(swInfo.paths.some((item) => item.endsWith('/app.js')));
  assert.ok(swInfo.paths.some((item) => item.endsWith('/manifest.json')));

  // A normal reload confirms the transaction remains in phone-side storage.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.hero').waitFor();
  const after = await page.locator('#screen').innerText();
  assert.match(after, /离线也会保留/);
  assert.match(after, /6,099/);
  assert.equal(after.includes('你好呀，'), false);
  pass('WebKit：Service Worker 已接管并缓存应用外壳；刷新后刚记的一笔仍在（离线重载由 Chromium 套件验证）');

  await context.close();

  // 2. WeChat in-app browser: tell the recipient to switch to Safari.
  const wechat = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    userAgent: IPHONE_WECHAT,
  });
  const wechatPage = await wechat.newPage();
  await wechatPage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  assert.equal(await wechatPage.locator('.install-tip--warn').count(), 1);
  assert.match(await wechatPage.locator('.install-tip--warn').innerText(), /Safari/);
  await wechat.close();
  pass('微信内置浏览器会提示“在默认浏览器中打开”，避免在微信里记账');

  // 3. Simulated Home Screen standalone mode: the install tip disappears.
  const standalone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    userAgent: IPHONE_SAFARI,
  });
  await standalone.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { get: () => true });
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      if (query.includes('display-mode: standalone')) {
        return { matches: true, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } };
      }
      return original(query);
    };
  });
  const standalonePage = await standalone.newPage();
  await standalonePage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  assert.equal(await standalonePage.locator('.install-tip').count(), 0);
  await standalone.close();
  pass('从主屏幕独立 Web App 打开时，不再显示多余的安装提示');

  assert.equal(errors.length, 0, errors.join('\n'));
  await browser.close();
  console.log(`\nALL PASS (${results.length} WebKit checks)`);
}

main().catch((error) => {
  console.error('\nTEST FAILED');
  console.error(error);
  process.exit(1);
});
