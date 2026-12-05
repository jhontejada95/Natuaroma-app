/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')

const source = process.argv[2]
if (!source) throw new Error('Indica la carpeta de fotografías originales.')

const names = {
  'aceite ciprés': 'aceite-cipres',
  'aceite limoncillo.jpg': 'aceite-limoncillo',
  'aceite romero': 'aceite-romero',
  'Ambientador Brisas Andinas': 'ambientador-brisas-andinas',
  'Ambientador Siete Yerbas': 'ambientador-siete-yerbas',
  'Ambientador Siete Yerbas 2': 'ambientador-siete-yerbas-2',
  'Aromatica.jpg': 'aromatica',
  'Brillador Multiusos': 'brillador-multiusos',
  'ciclobacter.jpg': 'ciclobacter',
  'crema miorrelajante': 'crema-miorrelajante',
  'sales.jpg': 'sales',
  'shampoo': 'shampoo',
  'Spa Miorrelajante': 'spa-miorrelajante',
}

async function main() {
  const target = path.resolve(__dirname, '../public/products')
  fs.mkdirSync(target, { recursive: true })
  for (const [filename, slug] of Object.entries(names)) {
    const input = path.join(source, filename)
    const meta = await sharp(input).metadata()
    for (const width of [480, 960]) {
      if (width > meta.width) continue // Nunca agrandar una foto.
      await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(path.join(target, `${slug}-${width}.webp`))
    }
    await sharp(input).rotate().webp({ quality: 82, effort: 5 }).toFile(path.join(target, `${slug}.webp`))
    console.log(`${slug}: ${meta.width}x${meta.height}`)
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
