import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const origin = process.env.SITE_URL || 'http://127.0.0.1:4322';
let browser;
try { browser = await chromium.launch({ headless: true }); }
catch (error) {
  if (!String(error).includes("Executable doesn't exist")) throw error;
  browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
}
await fs.mkdir('_capturas/ronda7', { recursive: true });
const report = [];
for (const width of [390,768,1440,1920]) {
  const page = await browser.newPage({ viewport: { width, height: width < 800 ? 844 : 900 }, deviceScaleFactor: 1 });
  const issues = [];
  let bytes = 0;
  page.on('pageerror', e => issues.push('pageerror: '+e.message));
  page.on('console', m => { if (['warning','error'].includes(m.type())) issues.push(m.type()+': '+m.text()); });
  page.on('response', r => { if (r.status() >= 400) issues.push('HTTP '+r.status()+' '+r.url()); });
  page.on('requestfinished', async r => { if (page.url().endsWith('/en/') && !windowLoaded) { try { bytes += (await r.response())?.headers()['content-length'] * 1 || 0; } catch {} } });
  let windowLoaded = false;
  await page.goto(origin+'/en/', { waitUntil: 'load' });
  windowLoaded = true;
  const initial = bytes;
  const initialResources = width === 390 ? await page.evaluate(() => performance.getEntriesByType('resource').map(r => ({name:r.name.split('/').pop(),size:r.transferSize})).sort((a,b)=>b.size-a.size).slice(0,15)) : undefined;
  const initialTransfer = width === 390 ? await page.evaluate(() => performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.transferSize,0)) : undefined;
  const heroStates = [];
  if (width === 390) {
    const h = await page.locator('#opening').evaluate(el => el.getBoundingClientRect().height);
    for (const fraction of [0,.25,.5,.75,.95]) {
      await page.evaluate(y => scrollTo(0,y), h*fraction);
      await page.waitForTimeout(250);
      heroStates.push(await page.locator('.hero-phrase.active').textContent());
    }
  }
  for (const id of ['opening','welcome','land','light','lineage','experiences','spa','ecosystem']) {
    const target = page.locator('#'+id);
    await target.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: `_capturas/ronda7/${width}-${id}.jpg`, type:'jpeg', quality:75 });
  }
  if (width===390) {
    await page.locator('#light').evaluate(el => scrollTo(0, el.offsetTop + el.offsetHeight - innerHeight * 1.5));
    await page.waitForTimeout(650);
    await page.screenshot({path:'_capturas/ronda7/390-light-night.jpg',type:'jpeg',quality:80});
  }
  for (const cls of ['compare--slope','compare--valley']) {
    const target=page.locator('.'+cls);
    await target.scrollIntoViewIfNeeded();
    await target.locator('img').first().waitFor({state:'visible'});
    await page.waitForFunction(selector => [...document.querySelectorAll(selector+' img')].every(img => img.complete && img.naturalWidth > 0), '.'+cls);
    await target.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    await target.screenshot({path:`_capturas/ronda7/${width}-${cls}.jpg`,type:'jpeg',quality:75});
    await target.locator('input').fill('75');
  }
  const valleyMetrics=width===390?await page.locator('.compare--valley').evaluate(el=>[...el.querySelectorAll('img')].map(img=>({src:img.currentSrc.split('/').pop(),natural:img.naturalWidth,rect:img.getBoundingClientRect().toJSON(),opacity:getComputedStyle(img).opacity,visibility:getComputedStyle(img).visibility}))) : undefined;
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  report.push({width,initial,initialTransfer,initialResources,heroStates,valleyMetrics,overflow,issues});
  await page.close();
}
for (const width of [390,1440]) {
  const page=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
  const issues=[];
  page.on('pageerror',e=>issues.push(e.message));
  page.on('console',m=>{if(['warning','error'].includes(m.type()))issues.push(m.text())});
  await page.goto(origin+'/es/',{waitUntil:'load'});
  await page.locator('#welcome').scrollIntoViewIfNeeded();
  await page.locator('#welcome img').evaluate(img=>img.decode());
  await page.screenshot({path:`_capturas/ronda7/${width}-es-welcome.jpg`,type:'jpeg',quality:75});
  await page.locator('#spa').scrollIntoViewIfNeeded();
  await page.screenshot({path:`_capturas/ronda7/${width}-es-spa.jpg`,type:'jpeg',quality:75});
  report.push({width,lang:'es',reducedMotion:true,overflow:await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),issues});
  await page.close();
}
{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  await page.goto(origin+'/en/',{waitUntil:'load'});
  await page.locator('.water-film').scrollIntoViewIfNeeded();
  await page.locator('.water-film img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  await page.locator('.water-film').screenshot({path:'_capturas/ronda7/390-water-2x.jpg',type:'jpeg',quality:90});
  const water=await page.locator('.water-film img').evaluateAll(imgs=>imgs.map(img=>({src:img.currentSrc.split('/').pop(),naturalWidth:img.naturalWidth,displayWidth:img.getBoundingClientRect().width,ratio:img.naturalWidth/(img.getBoundingClientRect().width*2)})));
  report.push({width:390,dpr:2,water});
  await page.close();
}
await browser.close();
await fs.writeFile('_capturas/ronda7/resultado.json',JSON.stringify(report,null,2));
console.log(report);
