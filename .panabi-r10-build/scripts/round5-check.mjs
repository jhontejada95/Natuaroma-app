import { chromium } from 'playwright';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const base = 'http://127.0.0.1:4323';
mkdirSync('capturas-ronda-5', { recursive: true });
for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const files = new Map();
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin === base) {
      const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      try { files.set(url.pathname, statSync(join('dist', path)).size); } catch { files.set(url.pathname, 0); }
    }
  });
  await page.goto(base + '/es/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: `capturas-ronda-5/round5-${width}.png` });
  const data = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    title: (() => { const r = document.querySelector('.opening h1').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; })(),
    lead: (() => { const r = document.querySelector('.opening .lead').getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; })(),
    videos: [...document.querySelectorAll('[data-ambient-loop] video')].map(v => ({ loaded: Boolean(v.firstElementChild), playing: !v.paused }))
  }));
  const bytes = [...files.values()].reduce((a, b) => a + b, 0);
  console.log(JSON.stringify({ width, bytes, files: [...files], ...data }));
  if (width === 390 || width === 1440) {
    for (const id of ['light', 'lineage', 'experiences']) {
      await page.locator('#' + id).scrollIntoViewIfNeeded();
      await page.waitForTimeout(700);
      await page.screenshot({ path: `capturas-ronda-5/round5-${width}-${id}.png` });
    }
    await page.locator('.lineage-visual').scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `capturas-ronda-5/round5-${width}-lineage-film.png` });
    console.log(JSON.stringify({ width, afterScroll: await page.locator('[data-ambient-loop] video').evaluateAll(videos => videos.map(v => ({ loaded: Boolean(v.firstElementChild), paused: v.paused, src: v.querySelector('source')?.getAttribute('src') }))) }));
  }
  await context.close();
}
for (const mode of ['reduced', 'saveData']) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  if (mode === 'saveData') await context.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' } }));
  const page = await context.newPage();
  await page.goto(base + '/es/', { waitUntil: 'networkidle' });
  console.log(JSON.stringify({ mode, sourceCount: await page.locator('[data-ambient-loop] source').count() }));
  await context.close();
}
for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(base + '/en/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(() => {
    const title = document.querySelector('.opening h1').getBoundingClientRect();
    const lead = document.querySelector('.opening .lead').getBoundingClientRect();
    return { overflow: document.documentElement.scrollWidth - innerWidth, titleRight: title.right, leadBottom: lead.bottom };
  });
  console.log(JSON.stringify({ lang: 'en', width, ...result }));
  await page.close();
}
await browser.close();
