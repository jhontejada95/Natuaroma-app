import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const out={};
for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'no-preference'});
 await p.goto('http://127.0.0.1:4323/es',{waitUntil:'load'});
 await p.evaluate(()=>scrollTo({top:innerHeight*1.5,behavior:'instant'})); await p.waitForTimeout(500);
 await p.screenshot({path:`_capturas/ronda8/${width}-hero-element-es.jpg`,type:'jpeg',quality:83});
 await p.evaluate(()=>{const x=document.querySelector('.chapter-gate');scrollTo({top:x.getBoundingClientRect().top+scrollY-innerHeight*.32,behavior:'instant'});}); await p.waitForTimeout(400);
 const a=await p.locator('.chapter-gate').screenshot({path:`_capturas/ronda8/${width}-waves-isolated-a.png`}); const t1=await p.locator('.wave-field path').first().evaluate(e=>getComputedStyle(e).transform);
 await p.waitForTimeout(1400); const c=await p.locator('.chapter-gate').screenshot({path:`_capturas/ronda8/${width}-waves-isolated-b.png`}); const t2=await p.locator('.wave-field path').first().evaluate(e=>getComputedStyle(e).transform);
 out[width]={waveHashA:crypto.createHash('sha256').update(a).digest('hex'),waveHashB:crypto.createHash('sha256').update(c).digest('hex'),transformA:t1,transformB:t2,overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)};
 await p.close();
}
const reduced=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}); await reduced.goto('http://127.0.0.1:4323/en',{waitUntil:'load'}); out.reduced=await reduced.evaluate(()=>({cloud:getComputedStyle(document.querySelector('.welcome-cloud')).animationName,wave:getComputedStyle(document.querySelector('.wave-field path')).animationName})); await reduced.close();await b.close();await fs.writeFile('_capturas/ronda8/movimiento.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));
