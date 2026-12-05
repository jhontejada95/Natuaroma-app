import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const sizes = [320,390,768,1024,1440,1920];
const sections = ['opening','light','lineage','experiences','ecosystem','vision','proposal','contact'];
const origin = process.env.SITE_URL || 'http://127.0.0.1:4321';
await fs.mkdir('_capturas/ronda-3',{recursive:true});
let browser;
try { browser = await chromium.launch({headless:true}); }
catch (e) {
  if (!String(e).includes("Executable doesn't exist")) throw e;
  browser = await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
}
const failures = [];
for(const width of sizes){
  const height = width < 801 ? 844 : 900;
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  page.on('pageerror',e=>failures.push(`${width}: ${e.message}`));
  page.on('console',m=>{if(m.type()==='error') failures.push(`${width}: ${m.text()}`)});
  for(const lang of width===390||width===1440?['en','es']:['en']){
    await page.goto(`${origin}/${lang}`,{waitUntil:'networkidle'});
    const geometry=await page.evaluate(()=>{
      const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}};
      const intro=box('.light-heading .lead'),rail=box('.light-rail'),heading=box('.light-heading .h1');
      const overlap=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
      return {overflow:document.documentElement.scrollWidth>innerWidth+1,railIntro:overlap(intro,rail),railTitle:overlap(heading,rail),intro,rail,heading};
    });
    if(geometry.overflow||geometry.railIntro||geometry.railTitle) failures.push(`${width} ${lang}: ${JSON.stringify(geometry)}`);
    for(const id of sections){
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(120);
      await page.screenshot({path:`_capturas/ronda-3/${lang}-${width}-${id}.jpg`,type:'jpeg',quality:75});
    }
  }
  await page.close();
}
await browser.close();
console.log(`Capturas: ${(sizes.length+2)*sections.length}; fallos: ${failures.length}`);
if(failures.length){console.error(failures.join('\n'));process.exitCode=1}
