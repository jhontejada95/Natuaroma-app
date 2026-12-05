/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('C:/Users/HP/Desktop/XCALA/06-documentos/proyectos-especiales/panabi/sitio/node_modules/playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = 'C:/Users/HP/Desktop/XCALA/06-documentos/proyectos-especiales/natuaroma-holding/_capturas/ronda3'
const routes = process.argv.slice(2)
const widths = [390, 768, 1440]

async function main() {
  fs.mkdirSync(output, { recursive: true })
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
  try {
    for (const route of routes) {
      for (const width of widths) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 })
        if (route.startsWith('/checkout?visual=')) {
          await page.addInitScript(() => localStorage.setItem('natuaroma-cart', JSON.stringify({ state: { items: [{ id: 'visual-only', name: 'Aceite esencial de romero', price: 30000, quantity: 1, image_url: '/products/aceite-romero.webp' }] }, version: 0 })))
        }
        const errors = []
        page.on('pageerror', (error) => errors.push(error.message))
        page.on('request', (request) => {
          if (/supabase\.co/.test(request.url())) errors.push('Supabase request blocked from capture: ' + request.url().split('/')[2])
        })
        const response = await page.goto(`http://localhost:3000${route}`, { waitUntil: 'networkidle' })
        if (route === '/checkout?visual=cart') {
          await page.getByRole('button', { name: /Abrir bolsa/ }).click()
          await page.waitForTimeout(400)
        }
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y)
            await new Promise((resolve) => setTimeout(resolve, 40))
          }
          window.scrollTo(0, 0)
        })
        await page.locator('img').evaluateAll(async (images) => { await Promise.all(images.map((img) => img.decode().catch(() => undefined))) })
        const name = route === '/' ? 'home' : route.replaceAll('/', '-').replace('?visual=1', '-lleno').replace('?visual=cart', '-carrito').slice(1)
        await page.screenshot({ path: path.join(output, `${name}-${width}.png`), fullPage: true })
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
        console.log(`${route} ${width}: HTTP ${response?.status()} overflow=${overflow} errors=${JSON.stringify(errors)}`)
        await page.close()
      }
    }
  } finally { await browser.close() }
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
