import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const out = new URL('../capturas-ronda-6/', import.meta.url);
const preview = process.env.PANABI_PREVIEW_URL || 'http://127.0.0.1:4321';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const report = [];

for (const width of [390, 768, 1440, 1920]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: width === 390 ? 2 : 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${preview}/en/`, { waitUntil: 'networkidle' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await page.screenshot({ path: fileURLToPath(new URL(`en-${width}-hero.png`, out)), animations: 'disabled' });
  await page.locator('#institutional-video').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  const first = await page.locator('[data-institutional-video]').evaluate(v => ({ time: v.currentTime, ready: v.readyState, paused: v.paused, source: v.currentSrc }));
  await page.waitForTimeout(1400);
  const second = await page.locator('[data-institutional-video]').evaluate(v => ({ time: v.currentTime, ready: v.readyState, paused: v.paused }));
  await page.screenshot({ path: fileURLToPath(new URL(`en-${width}-video.png`, out)), animations: 'disabled' });
  report.push({ width, overflow, video: { first, second, advanced: second.time > first.time + .3 }, errors });
  await page.close();
}

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${preview}/en/`, { waitUntil: 'networkidle' });
await page.locator('#light').scrollIntoViewIfNeeded();
const film = page.locator('.light-art video');
await film.waitFor({ state: 'visible' });
await page.waitForFunction(() => document.querySelector('.light-art video')?.readyState >= 2);
for (const t of [0, 2, 4]) {
  await film.evaluate((v, time) => { v.pause(); v.currentTime = time; }, t);
  await page.waitForTimeout(250);
  await page.locator('.light-art').screenshot({ path: fileURLToPath(new URL(`loop-light-${t}.png`, out)) });
}
await page.close();
await browser.close();
console.log(JSON.stringify(report, null, 2));
