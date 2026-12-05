import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const origin = process.env.SITE_URL || 'http://127.0.0.1:4321';
const sections = ['opening','land','light','lineage','experiences','ecosystem','proposal','contact'];
await fs.mkdir('_capturas', { recursive: true });
let browser;
try { browser = await chromium.launch({ headless: true }); }
catch (error) {
  if (!String(error).includes("Executable doesn't exist")) throw error;
  browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
}
const errors = [];
for (const [name, viewport] of Object.entries({ movil: { width: 390, height: 844 }, escritorio: { width: 1440, height: 900 } })) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(`${name}: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') errors.push(`${name}: ${message.text()}`); });
  for (const lang of ['en','es']) {
    await page.goto(`${origin}/${lang}`, { waitUntil: 'networkidle' });
    for (const id of sections) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      await page.screenshot({ path: `_capturas/${lang}-${name}-${id}.jpg`, type: 'jpeg', quality: 82 });
    }
  }
  await page.close();
}
await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('32 capturas, consola sin errores');
