import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const source = 'C:/workspace/fotos-natuaroma'
const output = path.resolve('public/products')
const photos = {
  'aceite-cipres': 'Aceite Esencial de Ciprés/Front_Cipres.png',
  'aceite-menta': 'Aceite Esencial de Menta/Front_Menta.png',
  'aceite-eucalipto': 'Aceite Esencial Eucalipto/Front_Eucalipto.png',
  'aceite-lavanda': 'Aceite Esencial Lavanda/Front_Lavanda.png',
  'aceite-naranja': 'Aceite Esencial Naranja/Front_Naranja.png',
  'aceite-romero': 'Aceite Esencial Romero/Front_Romero.png',
  'aceite-oregano': 'Aceite_Oregano/Front_Aceite_oregano.png',
  'ambientador-siete-yerbas': 'Ambientador_Siete_yerbas/front.png',
  'aromatica-limoncillo': 'Aromática_limoncillo/Front_aromatica_limoncillo.png',
  'brillador': 'Brillador/Front_Brillador.png',
  'ciclobacter': 'Ciclobacter/Front_Ciclobacter.png',
  'crema-miorrelajante': 'crema_miorrelajante/Front_crema.png',
  'shampoo-romero': 'Shampoo_Romero/Front_Shampoo.png',
}

await mkdir(output, { recursive: true })
for (const [slug, relative] of Object.entries(photos)) {
  const file = path.join(source, relative)
  const metadata = await sharp(file).metadata()
  for (const requested of [480, 960, metadata.width]) {
    const width = Math.min(requested, metadata.width)
    const suffix = requested === metadata.width ? '' : `-${requested}`
    if (requested !== metadata.width && width !== requested) continue
    await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(path.join(output, `${slug}${suffix}.webp`))
  }
  console.log(`${slug}: ${metadata.width}x${metadata.height}`)
}
for (const [name, file] of [
  ['ambientador-siete-yerbas-lateral', 'Ambientador_Siete_yerbas/left.png'],
  ['ambientador-siete-yerbas-trasera', 'Ambientador_Siete_yerbas/back.png'],
  ['ambientador-siete-yerbas-derecha', 'Ambientador_Siete_yerbas/right.png'],
  ['ambientador-siete-yerbas-presentacion', 'Ambientador_Siete_yerbas/01_ambientador_7_yerbas.png'],
  ...[1, 2, 3, 4].map(number => [`ambientador-siete-yerbas-foto-${number}`, `Ambientador_Siete_yerbas/Photo ${number}.png`]),
  ...[1, 2, 3, 4, 5, 6].map(number => [`ambientador-siete-yerbas-estudio-${number}`, `Ambientador_Siete_yerbas/natuaroma_sesion_fotos_separadas/natuaroma_7_yerbas_studio_${number}.png`]),
]) {
  const input = path.join(source, file)
  const { width } = await sharp(input).metadata()
  for (const requested of [480, 960, width]) {
    if (requested !== width && requested > width) continue
    const suffix = requested === width ? '' : `-${requested}`
    await sharp(input).resize({ width: requested, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(path.join(output, `${name}${suffix}.webp`))
  }
}
