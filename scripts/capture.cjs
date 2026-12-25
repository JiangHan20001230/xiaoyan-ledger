#!/usr/bin/env node
/*
 * Regenerate the checked-in screenshots from the real app.
 * Requires Playwright (only for local QA / docs generation).
 */

const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const base = process.env.LEDGER_URL || 'http://127.0.0.1:4173/';
const out = path.resolve(__dirname, '..', 'screenshots');

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: 'zh-CN',
  });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(out, 'onboarding.png') });

  await page.getByRole('button', { name: '先看看示例账本' }).click();
  await page.locator('.hero').waitFor();
  await page.waitForTimeout(3300);
  await page.screenshot({ path: path.join(out, 'home.png') });

  await page.getByRole('button', { name: '快速记一笔餐饮' }).click();
  await page.locator('.sheet').waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, 'add-sheet.png') });
  await page.locator('.sheet-close').click();
  await page.locator('.sheet').waitFor({ state: 'detached' });

  const views = [
    ['ledger', '明细', 'ledger.png'],
    ['insights', '统计', 'insights.png'],
    ['settings', '我的', 'settings.png'],
  ];
  for (const [, label, file] of views) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await page.locator('#screen .page').waitFor();
    await page.waitForTimeout(650);
    await page.screenshot({ path: path.join(out, file) });
  }

  await page.getByRole('button', { name: '统计', exact: true }).click();
  await page.locator('#screen .page').waitFor();
  await page.locator('.finding-card').scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(out, 'insights-lower.png') });

  await page.getByRole('button', { name: '我的', exact: true }).click();
  await page.locator('#screen .page').waitFor();
  await page.locator('.app-foot').scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(out, 'settings-lower.png') });

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: '首页', exact: true }).click();
  await page.locator('#screen .page').waitFor();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(out, 'desktop.png') });

  await browser.close();
  console.log('screenshots refreshed in', out);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
