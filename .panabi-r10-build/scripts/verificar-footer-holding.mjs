import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const outDir = path.resolve('_capturas/footer-holding');
await fs.mkdir(outDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.json': 'application/json; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/' || relPath === '') relPath = '/en/index.html';
    else if (!path.extname(relPath)) relPath = path.join(relPath, 'index.html');
    const filePath = path.resolve(distDir, '.' + relPath);
    if (!filePath.startsWith(distDir)) {
      res.writeHead(403).end();
      return;
    }
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

let browser;
try {
  browser = await chromium.launch({ headless: true });
} catch (error) {
  if (!String(error).includes("Executable doesn't exist")) throw error;
  browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
}

const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

const results = { checks: {}, reducedMotion: {}, errors: [] };

try {
  for (const lang of ['en', 'es']) {
    results.checks[lang] = {};
    for (const vp of viewports) {
      const page = await browser.newPage({
        viewport: vp,
        deviceScaleFactor: 1,
        reducedMotion: 'no-preference',
      });
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await page.goto(`${origin}/${lang}`, { waitUntil: 'load' });
      await page.locator('footer.holding-footer').scrollIntoViewIfNeeded();
      await page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
      });
      await page.waitForTimeout(350);

      const audit = await page.evaluate(() => {
        const footer = document.querySelector('footer.holding-footer');
        const contact = document.querySelector('#contact');
        const whatsappLinks = [...document.querySelectorAll('#contact a.whatsapp-link')].map((a) => ({
          href: a.getAttribute('href'),
          text: a.textContent?.trim(),
        }));
        const projectLinks = [...(footer?.querySelectorAll('.holding-footer__project-link') || [])].map((a) => ({
          href: a.getAttribute('href'),
          text: a.querySelector('span')?.textContent?.trim(),
          ariaCurrent: a.getAttribute('aria-current'),
          target: a.getAttribute('target'),
          rel: a.getAttribute('rel'),
          height: Math.round(a.getBoundingClientRect().height),
        }));
        const secondaryLinks = [...(footer?.querySelectorAll('.holding-footer__link-list a') || [])].map((a) => ({
          href: a.getAttribute('href'),
          text: a.querySelector('span')?.textContent?.trim(),
          height: Math.round(a.getBoundingClientRect().height),
        }));
        const allFooterEls = footer ? [footer, ...footer.querySelectorAll('*')] : [];
        const hasTransitionAll = allFooterEls.some((el) => {
          const style = getComputedStyle(el);
          const props = style.transitionProperty.split(',').map((p) => p.trim());
          const durs = style.transitionDuration.split(',').map((d) => parseFloat(d) || 0);
          return props.some((prop, idx) => prop === 'all' && (durs[idx] ?? durs[0] ?? 0) > 0);
        });
        const mobileBar = document.querySelector('.mobile-bar');
        const mobileBarVisible = mobileBar ? getComputedStyle(mobileBar).display !== 'none' : false;
        const mobileBarRect = mobileBar ? mobileBar.getBoundingClientRect() : null;
        const legalRect = footer?.querySelector('.holding-footer__legal')?.getBoundingClientRect() || null;
        const legalClearedMobileBar =
          !mobileBarVisible || !mobileBarRect || !legalRect
            ? true
            : legalRect.bottom <= mobileBarRect.top + 1;

        const footerRect = footer?.getBoundingClientRect() || null;
        const horizontalOverflow = document.documentElement.scrollWidth > window.innerWidth;
        const isTopLevelFooter = footer?.parentElement?.tagName === 'BODY';
        const navCount = footer?.querySelectorAll('nav[aria-label]').length || 0;

        return {
          hasFooter: Boolean(footer),
          footerAriaLabel: footer?.getAttribute('aria-label'),
          isTopLevelFooter,
          navCount,
          hasContactSection: Boolean(contact),
          whatsappCount: whatsappLinks.length,
          whatsappLinks,
          projectLinks,
          secondaryLinks,
          hasTransitionAll,
          horizontalOverflow,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          mobileBarVisible,
          legalClearedMobileBar,
          footerHeight: footerRect ? Math.round(footerRect.height) : 0,
        };
      });

      results.checks[lang][vp.width] = { ...audit, errors };
      if (errors.length) results.errors.push({ lang, width: vp.width, errors });

      if (vp.width === 390 || vp.width === 1440) {
        await page.screenshot({
          path: path.join(outDir, `${vp.width}-${lang}-footer.jpg`),
          type: 'jpeg',
          quality: 88,
        });
        const footerLoc = page.locator('footer.holding-footer');
        await footerLoc.screenshot({
          path: path.join(outDir, `${vp.width}-${lang}-footer-only.jpg`),
          type: 'jpeg',
          quality: 88,
        });
      }
      if ((vp.width === 768 && lang === 'es') || (vp.width === 1920 && lang === 'en')) {
        await page.screenshot({
          path: path.join(outDir, `${vp.width}-${lang}-footer.jpg`),
          type: 'jpeg',
          quality: 88,
        });
      }
      if (vp.width === 390 && lang === 'en') {
        await page.locator('#contact .contact-aside').scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(outDir, `390-en-whatsapp-cierre.jpg`),
          type: 'jpeg',
          quality: 88,
        });
      }

      await page.close();
    }
  }

  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      reducedMotion: 'reduce',
    });
    await page.goto(`${origin}/es`, { waitUntil: 'load' });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    results.reducedMotion[width] = await page.evaluate(() => {
      const link = document.querySelector('.holding-footer__project-link');
      const arrow = document.querySelector('.holding-footer__arrow');
      return {
        linkTransitionProperty: link ? getComputedStyle(link).transitionProperty : null,
        linkTransitionDuration: link ? getComputedStyle(link).transitionDuration : null,
        arrowTransitionProperty: arrow ? getComputedStyle(arrow).transitionProperty : null,
        arrowTransitionDuration: arrow ? getComputedStyle(arrow).transitionDuration : null,
      };
    });
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

await fs.writeFile(path.join(outDir, 'resultado.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
