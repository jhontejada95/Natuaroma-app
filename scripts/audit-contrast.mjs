// Static WCAG AA audit for the storefront's documented foreground/background pairs.
const pairs = [
  ['Body on cream', '#1c1c19', '#fcf9f4', 4.5],
  ['Secondary on cream', '#434842', '#fcf9f4', 4.5],
  ['Forest on cream', '#223426', '#fcf9f4', 4.5],
  ['White on forest', '#ffffff', '#223426', 4.5],
  ['Hero secondary on deep forest', '#e0e9da', '#152a1d', 4.5],
  ['Hero title on deep forest', '#fbf7ed', '#152a1d', 3],
  ['Button label on sage', '#18301d', '#dce5be', 4.5],
  ['Catalog text on product surface', '#434842', '#f6f3ee', 4.5],
  ['Checkout placeholders on cream', '#565f51', '#fcf9f4', 4.5],
  ['Marquee text on sage', '#223426', '#dce5c9', 4.5],
]
const linear = (value) => { const x = value / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 }
const luminance = (hex) => {
  const rgb = hex.slice(1).match(/../g).map((v) => linear(parseInt(v, 16)))
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722
}
let failures = 0
for (const [name, foreground, background, minimum] of pairs) {
  const a = luminance(foreground), b = luminance(background)
  const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
  const pass = ratio >= minimum
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}: ${ratio.toFixed(2)}:1 (minimum ${minimum}:1)`)
}
if (failures) process.exitCode = 1
