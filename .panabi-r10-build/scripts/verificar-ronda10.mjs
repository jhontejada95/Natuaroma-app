import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const dist = path.resolve('dist');
const output = path.resolve('_capturas/ronda10');
await fs.mkdir(output, { recursive: true });
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const server = http.createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    else if (!path.extname(pathname)) pathname += '/index.html';
    const file = path.resolve(dist, `.${pathname}`);
    if (!file.startsWith(dist + path.sep)) throw Error('Outside dist');
    const data = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=3600', 'Accept-Ranges': 'bytes' }).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const results = [];
try {
  for (const width of [1440, 390]) for (const route of ['/', '/en', '/es']) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(`${message.text()} ${JSON.stringify(message.location())}`); });
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: path.join(output, `${width}-${route === '/' ? 'root' : route.slice(1)}-preloader.png`) });
    await page.waitForFunction(() => document.documentElement.classList.contains('preload-done'), { timeout: 6000 });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(output, `${width}-${route === '/' ? 'root' : route.slice(1)}-hero.png`) });
    const details = await page.evaluate(() => {
      const mark = document.querySelector('.footer-wordmark');
      const rect = mark?.getBoundingClientRect();
      const store = document.querySelector('.holding-footer a[href="https://www.natuaroma.shop"]');
      const app = document.querySelector('.holding-footer a[href="https://www.natuaroma.shop/app"]');
      const film = document.querySelector('[data-institutional-video]');
      const css = [...document.styleSheets].some(sheet => sheet.href?.includes('/_astro/'));
      return { title: document.title, lang: document.documentElement.lang, redirecting: document.body.textContent.includes('Redirecting'), preloaderHidden: getComputedStyle(document.querySelector('.preloader')).display === 'none', progress: document.querySelector('[data-preloader-percent]')?.textContent, wordmarkText: mark?.textContent, wordmarkFits: !!rect && rect.left >= -1 && rect.right <= innerWidth + 1 && mark.scrollWidth <= mark.clientWidth + 2, storeVisible: !!store && store.getBoundingClientRect().width > 0, appVisible: !!app && app.getBoundingClientRect().width > 0, css, fonts: { display: document.fonts.check('300 48px "Crimson Pro Variable"'), body: document.fonts.check('350 16px "Commissioner Variable"') }, videoReady: film?.readyState, videoSource: film?.currentSrc, videoWidth: film?.videoWidth, videoHeight: film?.videoHeight, poster: film?.poster, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    await page.locator('#institutional-video').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(output, `${width}-${route === '/' ? 'root' : route.slice(1)}-video.png`) });
    const videoTime = await page.locator('[data-institutional-video]').evaluate(video => video.currentTime);
    await page.locator('.holding-footer').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(output, `${width}-${route === '/' ? 'root' : route.slice(1)}-footer.png`) });
    results.push({ width, route, status: response.status(), ...details, videoTime, errors });
    await page.close();
  }
  for (const width of [320, 768, 1024, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(origin + '/es', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.classList.contains('preload-done'), { timeout: 6000 });
    results.push({ width, route: '/es', supplemental: true, ...await page.locator('.footer-wordmark').evaluate(mark => {
      const rect = mark.getBoundingClientRect();
      return { wordmarkFits: rect.left >= -1 && rect.right <= innerWidth + 1 && mark.scrollWidth <= mark.clientWidth + 2, overflow: document.documentElement.scrollWidth > innerWidth };
    }) });
    await page.close();
  }
  const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await noJs.goto(origin + '/es', { waitUntil: 'domcontentloaded' });
  results.push({ noJs: true, preloaderDisplay: await noJs.locator('.preloader').evaluate(el => getComputedStyle(el).display), mainVisible: await noJs.locator('#opening').isVisible() });
  await noJs.screenshot({ path: path.join(output, '390-es-no-js.png') });
  await noJs.close();
  await fs.writeFile(path.join(output, 'resultado.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally { await browser.close(); server.close(); }
