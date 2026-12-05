import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const origin = process.env.SITE_URL || 'http://127.0.0.1:4323';
const dir = '_capturas/ronda8b';
await fs.mkdir(dir, { recursive: true });
let browser;
try { browser = await chromium.launch({ headless: true }); }
catch (error) {
  if (!String(error).includes("Executable doesn't exist")) throw error;
  browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
}
const results = {};
for (const width of [390, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('requestfinished', async request => { const response = await request.response(); if (response) requests.push({ url: request.url(), bytes: Number(response.headers()['content-length'] || 0) }); });
  await page.goto(`${origin}/en`, { waitUntil: 'load' });
  const initialBytes = requests.reduce((sum, item) => sum + item.bytes, 0);
  await page.locator('#welcome').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.screenshot({ path: `${dir}/${width}-welcome.jpg`, type: 'jpeg', quality: 85 });
  const welcome = await page.evaluate(() => {
    const section = document.querySelector('#welcome').getBoundingClientRect();
    const label = document.querySelector('.welcome-inner > p').getBoundingClientRect();
    const wordmark = document.querySelector('.welcome h2').getBoundingClientRect();
    const inner = document.querySelector('.welcome-inner').getBoundingClientRect();
    return { sectionCenter: section.x + section.width/2, labelCenter: label.x + label.width/2, wordmarkCenter: wordmark.x + wordmark.width/2, blockCenterY: inner.y + inner.height/2 };
  });
  await page.locator('#institutional-video').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const t0 = await page.locator('[data-institutional-video]').evaluate(video => video.currentTime);
  await page.waitForTimeout(1100);
  const video = await page.locator('[data-institutional-video]').evaluate(video => ({ currentTime: video.currentTime, readyState: video.readyState, videoWidth: video.videoWidth, videoHeight: video.videoHeight, fit: getComputedStyle(video).objectFit, rect: video.getBoundingClientRect().toJSON() }));
  await page.screenshot({ path: `${dir}/${width}-video.jpg`, type: 'jpeg', quality: 85 });
  const spa = [];
  for (let i=0;i<8;i++) {
    const image = page.locator('.spa-ritual .spa-image img').nth(i);
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(img => img.decode());
    await page.waitForTimeout(120);
    await image.screenshot({ path: `${dir}/${width}-spa-${String(i+1).padStart(2,'0')}.jpg`, type: 'jpeg', quality: 85 });
    spa.push(await image.evaluate(img => ({ src: img.currentSrc.split('/').at(-1), naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, renderedWidth: Math.round(img.getBoundingClientRect().width), renderedHeight: Math.round(img.getBoundingClientRect().height), fit: getComputedStyle(img).objectFit, complete: img.complete })));
  }
  results[width] = { initialBytes, welcome, video: { startTime: t0, ...video }, spa, errors };
  await page.close();
  const reduced = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
  await reduced.goto(`${origin}/en`, { waitUntil: 'load' });
  await reduced.locator('#welcome').scrollIntoViewIfNeeded();
  await reduced.screenshot({ path: `${dir}/${width}-welcome-reduced.jpg`, type: 'jpeg', quality: 85 });
  results[width].reducedCloudAnimation = await reduced.locator('.welcome-cloud--front').evaluate(el => getComputedStyle(el).animationName);
  await reduced.close();
}
await browser.close();
await fs.writeFile(`${dir}/resultado.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify({ mobileInitialBytes: results[390].initialBytes, videoAdvance390: results[390].video.currentTime-results[390].video.startTime, videoAdvance1440: results[1440].video.currentTime-results[1440].video.startTime, errors: [...results[390].errors,...results[1440].errors] }, null, 2));
