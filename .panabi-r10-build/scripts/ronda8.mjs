import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const origin = process.env.SITE_URL || 'http://127.0.0.1:4323';
const out = '_capturas/ronda8';
await fs.mkdir(out, { recursive: true });
let browser;
try { browser = await chromium.launch({ headless: true }); }
catch (error) {
  if (!String(error).includes("Executable doesn't exist")) throw error;
  browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
}
const results = {};
for (const width of [390, 768, 1440, 1920]) {
  const height = width < 800 ? 844 : 900;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference', deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(`${origin}/en`, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const initialBytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((sum, r) => sum + (r.transferSize || 0), 0));
  const scrollTo = async (selector, offset = 0) => {
    await page.evaluate(({ selector, offset }) => { const el = document.querySelector(selector); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: 'instant' }); }, { selector, offset });
    await page.waitForTimeout(650);
  };
  const shot = async (name) => page.screenshot({ path: `${out}/${width}-${name}.jpg`, type: 'jpeg', quality: 83 });
  if (width === 390 || width === 1440) await shot('hero');
  await scrollTo('#welcome');
  if (width === 390 || width === 1440) await shot('welcome');
  const welcome = await page.locator('#welcome').boundingBox();
  const welcomeText = await page.locator('.welcome-inner').boundingBox();
  await scrollTo('#land');
  if (width === 390 || width === 1440) await shot('map');
  await scrollTo('.land-profile', -height * .25);
  if (width === 390 || width === 1440) await shot('profile');
  const profile = await page.evaluate(() => {
    const a = document.querySelector('.land-profile > div:first-child').getBoundingClientRect();
    const b = document.querySelector('.profile-visual').getBoundingClientRect();
    return { number: { top: a.top, bottom: a.bottom, height: a.height }, graphic: { top: b.top, bottom: b.bottom, height: b.height } };
  });
  await scrollTo('#light', height * 4.1);
  if (width === 390 || width === 1440) await shot('bioluminescence');
  const bio = await page.evaluate(() => ({ dots: document.querySelectorAll('.biolights i').length, parent: document.querySelector('.biolights')?.parentElement?.className, opacity: getComputedStyle(document.querySelector('.biolights')).opacity }));
  await scrollTo('.chapter-gate', -height * .25);
  if (width === 390 || width === 1440) {
    await shot('waves-a');
    await page.waitForTimeout(1300);
    await shot('waves-b');
  }
  const waveTransform = await page.locator('.wave-field path').first().evaluate(el => getComputedStyle(el).transform);
  await scrollTo('#spa');
  if (width === 390 || width === 1440) await shot('spa');
  await scrollTo('#institutional-video');
  await page.waitForTimeout(1600);
  const timeA = await page.locator('[data-institutional-video]').evaluate(v => v.currentTime);
  if (width === 390 || width === 1440) await shot('video-a');
  await page.waitForTimeout(1400);
  const timeB = await page.locator('[data-institutional-video]').evaluate(v => v.currentTime);
  if (width === 390 || width === 1440) await shot('video-b');
  const video = await page.locator('[data-institutional-video]').evaluate(v => ({ readyState: v.readyState, videoWidth: v.videoWidth, videoHeight: v.videoHeight, objectFit: getComputedStyle(v).objectFit, box: v.getBoundingClientRect().toJSON(), currentSrc: v.currentSrc, playing: !v.paused }));
  results[width] = { initialBytes, welcome, welcomeText, profile, bio, waveTransform, video: { ...video, timeA, timeB }, errors, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) };
  await page.close();
}
await browser.close();
await fs.writeFile(`${out}/resultado.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));

