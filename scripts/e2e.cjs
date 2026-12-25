#!/usr/bin/env node
/*
 * Small end-to-end regression suite for 小盐账本.
 *
 * Run from the project directory:
 *   PLAYWRIGHT_MODULE=/absolute/path/to/node_modules/playwright \
 *   PLAYWRIGHT_BROWSERS_PATH=/absolute/path/to/pw-browsers \
 *   node scripts/e2e.cjs
 *
 * The app itself has no npm dependencies; Playwright is only a QA tool.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright;
const BASE_URL = process.env.LEDGER_URL || 'http://127.0.0.1:4173/';
const STORAGE_KEY = 'xiaoyan-ledger-v1';

const results = [];
const squash = (text) => text.replace(/\s+/g, '');
function pass(name) {
  results.push(`✓ ${name}`);
  console.log(`✓ ${name}`);
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function waitForApp(page) {
  await page.locator('#screen .page').waitFor({ state: 'visible' });
  await page.waitForTimeout(120);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    locale: 'zh-CN',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  // ---- Onboarding + sample ledger --------------------------------------
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  assert.match(await page.title(), /小盐账本/);
  assert.match(await page.locator('body').innerText(), /你好呀/);
  assert.equal(await page.getByRole('button', { name: '先看看示例账本' }).count(), 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  pass('首次打开显示小盐引导页，无横向溢出');

  await page.getByRole('button', { name: '先看看示例账本' }).click();
  await page.locator('.hero').waitFor();
  await page.waitForTimeout(300);
  const heroText = squash(await page.locator('.hero').innerText());
  assert.match(heroText, /6,123\.40/);
  assert.match(heroText, /9,318\.50/);
  assert.match(heroText, /3,195\.10/);
  assert.equal(await page.locator('.tx-row').count(), 5);
  const initialData = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  assert.equal(initialData.transactions.length, 31);
  assert.equal(initialData.transactions.filter((item) => item.demo).length, 31);
  assert.equal(initialData.settings.isDemo, true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  assert.equal(await page.locator('#screen').evaluate((el) => el.scrollWidth - el.clientWidth), 0);
  pass('示例账本载入成功，首页汇总、预算进度与最近 5 笔正确');

  // ---- Responsive sanity at a narrow phone ----------------------------
  await page.setViewportSize({ width: 320, height: 700 });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  assert.equal(await page.locator('#screen').evaluate((el) => el.scrollWidth - el.clientWidth), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  pass('320px 窄屏布局无横向溢出');

  // ---- Offline PWA sanity --------------------------------------------
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 8000 });
  const manifest = await (await context.request.get(new URL('manifest.json', BASE_URL).href)).json();
  assert.match(manifest.name, /小盐账本/);
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) {
    const response = await context.request.get(new URL(icon.src, BASE_URL).href);
    assert.equal(response.status(), 200);
  }
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.hero').waitFor({ timeout: 8000 });
  assert.match(squash(await page.locator('.hero').innerText()), /6,123\.40/);
  await context.setOffline(false);
  pass('PWA 清单与图标有效；Service Worker 接管后断网刷新仍可打开');

  // ---- Add a transaction ----------------------------------------------
  await page.getByRole('button', { name: '快速记一笔餐饮' }).click();
  await page.locator('.sheet').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'tx-amount');
  assert.equal(await page.locator('#app-shell').evaluate((el) => el.inert), true);
  await page.fill('#tx-amount', '25.50');
  await page.locator('.cat-option').filter({ hasText: '奶茶饮品' }).click();
  await page.fill('#tx-note', '测试奶茶');
  await page.selectOption('#tx-account', 'alipay');
  await page.getByRole('button', { name: '记下这笔支出' }).click();
  await page.locator('.sheet').waitFor({ state: 'detached' });
  await page.waitForTimeout(300);
  assert.match(squash(await page.locator('.hero').innerText()), /3,220\.60/);
  assert.equal(await page.getByText('测试奶茶', { exact: false }).count(), 1);
  const afterAdd = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  const added = afterAdd.transactions.find((item) => item.note === '测试奶茶');
  assert.ok(added);
  assert.equal(added.amount, 2550);
  assert.equal(added.type, 'expense');
  assert.equal(added.categoryId, 'drink');
  assert.equal(added.accountId, 'alipay');
  assert.equal(added.date, todayStr());
  assert.equal(afterAdd.transactions.length, 32);
  pass('快捷记一笔：金额、分类、账户、备注、日期均正确写入');

  // Empty amount should show validation instead of saving.
  await page.getByRole('button', { name: '记一笔', exact: true }).click();
  await page.getByRole('button', { name: '记下这笔支出' }).click();
  assert.match(await page.locator('#toast').innerText(), /金额/);
  assert.equal(await page.locator('.sheet').count(), 1);
  await page.keyboard.press('Escape');
  await page.locator('.sheet').waitFor({ state: 'detached' });
  pass('金额为空时阻止保存并给出提示，Esc 可关闭弹层');

  // ---- Ledger search, filters, edit, delete ---------------------------
  await page.getByRole('button', { name: '明细', exact: true }).click();
  await waitForApp(page);
  assert.equal(await page.locator('.page-title').innerText(), '每一笔，都算数');
  await page.fill('#ledger-search', '测试奶茶');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.tx-row').count(), 1);
  assert.equal(await page.locator('#ledger-count').innerText(), '找到 1 笔');
  await page.getByRole('button', { name: '清空搜索' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: '收入', exact: true }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.tx-row').count(), 5);
  assert.equal(await page.locator('.tx-amount.expense').count(), 0);
  await page.getByRole('button', { name: '全部', exact: true }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.tx-row').count(), 22);
  pass('明细页：备注搜索、收支筛选、清空搜索与笔数统计正确');

  await page.getByRole('button', { name: /测试奶茶/ }).click();
  await page.locator('#sheet-title').waitFor();
  assert.equal(await page.locator('#sheet-title').innerText(), '编辑这一笔');
  await page.fill('#tx-amount', '30');
  await page.fill('#tx-note', '改好的奶茶');
  await page.getByRole('button', { name: '保存这一笔' }).click();
  await page.locator('.sheet').waitFor({ state: 'detached' });
  await page.waitForTimeout(250);
  assert.equal(await page.getByText('改好的奶茶', { exact: false }).count(), 1);
  assert.equal(await page.getByText('测试奶茶', { exact: false }).count(), 0);

  page.once('dialog', async (dialog) => {
    assert.match(dialog.message(), /删掉/);
    await dialog.accept();
  });
  await page.getByRole('button', { name: /改好的奶茶/ }).click();
  await page.getByRole('button', { name: '删掉这一笔' }).click();
  await page.locator('.sheet').waitFor({ state: 'detached' });
  await page.waitForTimeout(300);
  assert.equal(await page.getByText('改好的奶茶', { exact: false }).count(), 0);
  assert.equal(await page.locator('.tx-row').count(), 21);
  const afterDelete = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  assert.equal(afterDelete.transactions.length, 31);
  pass('点击明细可编辑金额与备注；确认后可删除并回到 31 笔示例');

  // ---- Insights -------------------------------------------------------
  await page.getByRole('button', { name: '统计', exact: true }).click();
  await waitForApp(page);
  assert.equal(await page.locator('.donut').count(), 1);
  assert.match(await page.locator('#screen').innerText(), /钱都去哪儿了/);
  assert.match(await page.locator('.finding-card').innerText(), /住房/);
  await page.getByRole('button', { name: '收入分析' }).click();
  await page.waitForTimeout(250);
  assert.match(await page.locator('#screen').innerText(), /收入从哪里来/);
  assert.match(await page.locator('.finding-card').innerText(), /工资/);
  assert.equal(await page.locator('.week-col').count(), 4);
  await page.getByRole('button', { name: '首页', exact: true }).click();
  await waitForApp(page);
  await page.getByRole('button', { name: '统计', exact: true }).click();
  await waitForApp(page);
  assert.match(await page.locator('#screen').innerText(), /收入分析/);
  pass('统计页：环形图、分类排行、周节奏与收支切换正常');

  // ---- Settings: nickname, budget, exports, import, clear ------------
  await page.getByRole('button', { name: '我的', exact: true }).click();
  await waitForApp(page);
  await page.fill('#nickname-input', '小盐');
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).settings.nickname, STORAGE_KEY), '小盐');
  await page.getByRole('button', { name: /本月预算/ }).click();
  await page.locator('#budget-amount').waitFor();
  await page.fill('#budget-amount', '5000');
  await page.getByRole('button', { name: '保存这个月的小目标' }).click();
  await page.locator('.sheet').waitFor({ state: 'detached' });
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.setting-value').first().innerText(), '¥5,000');
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).settings.budgetCents, STORAGE_KEY), 500000);
  pass('设置页：专属称呼、月预算可修改并即时持久化');

  await page.getByRole('button', { name: '首页', exact: true }).click();
  await waitForApp(page);
  assert.match(await page.locator('.page-title').innerText(), /小盐/);
  assert.match(await page.locator('.hero').innerText(), /64%/);
  pass('修改昵称与预算后首页问候、预算进度更新');

  await page.getByRole('button', { name: '我的', exact: true }).click();
  await waitForApp(page);
  const jsonDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出备份' }).click();
  const jsonDownload = await jsonDownloadPromise;
  assert.match(jsonDownload.suggestedFilename(), /小盐账本-备份-.*\.json/);
  const backupPath = await jsonDownload.path();
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  assert.equal(backup.app, 'xiaoyan-ledger');
  assert.equal(backup.transactions.length, 31);
  assert.equal(backup.settings.budgetCents, 500000);
  assert.equal(backup.settings.nickname, '小盐');

  const csvDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出表格' }).click();
  const csvDownload = await csvDownloadPromise;
  const csvBuffer = fs.readFileSync(await csvDownload.path());
  assert.equal(csvBuffer[0], 0xef);
  assert.equal(csvBuffer[1], 0xbb);
  assert.equal(csvBuffer[2], 0xbf);
  const csvText = csvBuffer.toString('utf8');
  assert.match(csvText, /日期/);
  assert.match(csvText, /住房/);
  assert.equal(csvText.split('\r\n').length, 32);
  pass('导出 JSON 备份与带 BOM 的 CSV 表格内容完整');

  const importPayload = {
    app: 'xiaoyan-ledger',
    version: 1,
    settings: { budgetCents: 360000, nickname: '盐盐' },
    transactions: [
      {
        id: 'import-1',
        type: 'expense',
        amount: 1280,
        categoryId: 'food',
        accountId: 'wechat',
        note: '导入的午餐',
        date: todayStr(),
        createdAt: Date.now(),
      },
    ],
  };
  const importDialogPromise = page.waitForEvent('dialog');
  await page.setInputFiles('#import-file', {
    name: 'xiaoyan-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(importPayload)),
  });
  const importDialog = await importDialogPromise;
  assert.match(importDialog.message(), /备份里有 1 笔记录/);
  await importDialog.accept();
  await page.locator('.hero').waitFor();
  await page.waitForTimeout(300);
  const imported = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  assert.equal(imported.transactions.length, 1);
  assert.equal(imported.transactions[0].note, '导入的午餐');
  assert.equal(imported.settings.nickname, '盐盐');
  assert.equal(imported.settings.isDemo, false);
  assert.match(await page.locator('#screen').innerText(), /导入的午餐/);
  pass('导入备份替换当前账本，昵称、预算、记录完全恢复');

  await page.getByRole('button', { name: '我的', exact: true }).click();
  await waitForApp(page);
  page.once('dialog', async (dialog) => {
    assert.match(dialog.message(), /清空所有记账记录/);
    await dialog.accept();
  });
  await page.getByRole('button', { name: '清空所有记录' }).click();
  await page.waitForTimeout(300);
  const cleared = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  assert.equal(cleared.transactions.length, 0);
  await page.getByRole('button', { name: '首页', exact: true }).click();
  await waitForApp(page);
  assert.match(await page.locator('#screen').innerText(), /这个月还没有记录/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitForApp(page);
  assert.match(await page.locator('.page-title').innerText(), /盐盐/);
  assert.equal(errors.length, 0, errors.join('\n'));
  pass('清空后显示空状态；刷新后仍保持登录态与空账本，控制台零报错');

  // ---- Fresh account, start from scratch ------------------------------
  const fresh = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN' });
  const freshPage = await fresh.newPage();
  await freshPage.goto(BASE_URL, { waitUntil: 'networkidle' });
  await freshPage.getByRole('button', { name: '从第一笔开始记' }).click();
  await freshPage.getByText('这个月还没有记录').waitFor();
  await freshPage.getByRole('button', { name: '记下第一笔' }).click();
  await freshPage.fill('#tx-amount', '12.5');
  await freshPage.fill('#tx-note', '第一杯咖啡');
  await freshPage.getByRole('button', { name: '记下这笔支出' }).click();
  await freshPage.locator('.sheet').waitFor({ state: 'detached' });
  await freshPage.waitForTimeout(300);
  assert.match(squash(await freshPage.locator('.hero').innerText()), /12\.50/);
  assert.match(await freshPage.locator('#screen').innerText(), /第一杯咖啡/);
  await fresh.close();
  pass('空白用户：从第一笔开始记，保存后首页即时出现记录');

  await context.close();
  await browser.close();
  console.log(`\nALL PASS (${results.length} checks)`);
}

main().catch((error) => {
  console.error('\nTEST FAILED');
  console.error(error);
  process.exit(1);
});
