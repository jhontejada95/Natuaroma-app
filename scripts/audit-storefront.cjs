/* eslint-disable @typescript-eslint/no-require-imports */
// Uso: node scripts/audit-storefront.cjs <directorio-capturas> <before|after> <slug-producto>
// Solo ejecutarlo cuando el destino de datos de la app esté verificado según AGENTS.md.
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')

const [output, phase, productSlug] = process.argv.slice(2)
if (!output || !['before', 'after'].includes(phase) || !productSlug) {
  throw new Error('Uso: node scripts/audit-storefront.cjs <directorio> <before|after> <slug-producto>')
}
const routes = [
  ['home', '/'], ['tienda', '/tienda'], ['producto', `/productos/${productSlug}`],
  ['checkout', '/checkout'], ['nosotros', '/nosotros'],
  ['envios', '/envios-y-devoluciones'], ['terminos', '/terminos'], ['404', '/no-existe-auditoria'],
]
const widths = [390, 768, 1440]

async function run() {
  const browser = await chromium.launch()
  const findings = []
  fs.mkdirSync(path.join(output, phase), { recursive: true })
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    for (const [name, route] of routes) {
      await page.goto(`http://localhost:3000${route}`, { waitUntil: 'networkidle' })
      await page.screenshot({ path: path.join(output, phase, `${name}-${width}.png`), fullPage: true })
      if (name === 'tienda') {
        const openBag = page.getByRole('button', { name: /abrir bolsa/i }).first()
        if (await openBag.count()) {
          await openBag.click()
          await page.screenshot({ path: path.join(output, phase, `carrito-vacio-${width}.png`) })
          await page.getByRole('button', { name: /cerrar bolsa/i }).click()
        }
      }
      for (const state of ['normal', 'hover', 'focus']) {
        const controls = page.locator('a,button,input,select,textarea')
        const trials = state === 'normal' ? 1 : Math.min(await controls.count(), 100)
        for (let controlIndex = 0; controlIndex < trials; controlIndex++) {
          if (state !== 'normal') {
            const target = controls.nth(controlIndex)
            if (!await target.isVisible() || !await target.isEnabled()) continue
            if (state === 'hover') await target.hover()
            else await target.focus()
          }
        const issues = await page.evaluate(() => {
          const parse = (value) => {
            const parts = value.match(/[\d.]+/g)?.map(Number) || []
            return parts.length >= 3 ? [parts[0], parts[1], parts[2], parts[3] ?? 1] : null
          }
          const blend = (front, back) => front.slice(0, 3).map((n, i) => n * front[3] + back[i] * (1 - front[3]))
          const lum = (rgb) => rgb.slice(0, 3).map((n) => { const v = n / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 })
            .reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0)
          const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
          const background = (el) => {
            let color = [255, 255, 255]
            const chain = []
            for (let n = el; n; n = n.parentElement) chain.unshift(n)
            for (const n of chain) {
              const value = parse(getComputedStyle(n).backgroundColor)
              if (value) color = blend(value, color)
            }
            return color
          }
          return [...document.querySelectorAll('body *')].flatMap((el) => {
            const cs = getComputedStyle(el)
            const rect = el.getBoundingClientRect()
            if (rect.width < 2 || rect.height < 2 || cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return []
            const bg = background(el)
            const base = `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}: ${(el.textContent || '').trim().slice(0, 52)}`
            const out = []
            const text = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim())
            const size = parseFloat(cs.fontSize)
            const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700)
            if (text) {
              const fg = parse(cs.color)
              if (fg) { const value = ratio(blend(fg, bg), bg); if (value < (large ? 3 : 4.5)) out.push({ kind: 'text', element: base, ratio: +value.toFixed(2) }) }
            }
            if (el.matches('input,textarea')) {
              const fg = parse(getComputedStyle(el, '::placeholder').color)
              if (fg) { const value = ratio(blend(fg, bg), bg); if (value < 4.5) out.push({ kind: 'placeholder', element: base, ratio: +value.toFixed(2) }) }
            }
            if (el.matches('input,select,textarea,button,a') && parseFloat(cs.borderTopWidth) >= 1) {
              const fg = parse(cs.borderTopColor)
              if (fg) { const value = ratio(blend(fg, bg), bg); if (value < 3) out.push({ kind: 'border', element: base, ratio: +value.toFixed(2) }) }
            }
            if (document.activeElement === el && cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1) {
              const fg = parse(cs.outlineColor)
              if (fg) { const value = ratio(blend(fg, bg), bg); if (value < 3) out.push({ kind: 'focus', element: base, ratio: +value.toFixed(2) }) }
            }
            return out
          })
        })
        for (const [index, issue] of issues.entries()) {
          const file = `${name}-${width}-${state}-${controlIndex}-falla-${index + 1}.png`
          await page.screenshot({ path: path.join(output, phase, file), fullPage: false })
          findings.push({ route, width, state, controlIndex, ...issue, screenshot: `${phase}/${file}` })
        }
        }
      }
      if (name === 'producto') {
        const add = page.getByRole('button', { name: /agregar al/i }).first()
        if (await add.count() && await add.isEnabled()) {
          await add.click()
          await page.screenshot({ path: path.join(output, phase, `carrito-con-producto-${width}.png`) })
          await page.getByRole('button', { name: /cerrar bolsa/i }).click()
        }
      }
    }
    await context.close()
  }
  fs.writeFileSync(path.join(output, `${phase}-contraste.json`), JSON.stringify(findings, null, 2))
  await browser.close()
  console.log(`${findings.length} hallazgos; ${routes.length} rutas × ${widths.length} anchos + carrito`)
}
run().catch((error) => { console.error(error); process.exitCode = 1 })
