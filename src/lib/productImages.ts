/** Fotos originales del inventario local. Se prefiere la foto verificada del producto. */
export const PRODUCT_PLACEHOLDER = '/products/placeholder.svg'

const localPhotos: Array<[RegExp, string]> = [
  [/siete.*yerbas|7.*yerbas/, 'ambientador-siete-yerbas-cuadrado'],
  [/aromatica.*limoncillo|limoncillo.*aromatica/, 'aromatica-limoncillo'],
  [/aceite.*cipres|cipres.*aceite/, 'aceite-cipres'],
  [/aceite.*menta|menta.*aceite/, 'aceite-menta'],
  [/aceite.*eucalipto|eucalipto.*aceite/, 'aceite-eucalipto'],
  [/aceite.*lavanda|lavanda.*aceite/, 'aceite-lavanda'],
  [/aceite.*naranja|naranja.*aceite/, 'aceite-naranja'],
  [/aceite.*romero|romero.*aceite/, 'aceite-romero'],
  [/aceite.*oregano|oregano.*aceite|oliva.*oregano/, 'aceite-oregano'],
  [/aceite.*limoncillo|limoncillo.*aceite/, 'aceite-limoncillo'],
  [/brisas.*andinas/, 'ambientador-brisas-andinas'],
  [/sales.*marinas/, 'sales'],
  [/spray.*miorrelajante/, 'spa-miorrelajante'],
  [/crema.*miorrelajante/, 'crema-miorrelajante'],
  [/shampoo|champu/, 'shampoo-romero'],
  [/brillador/, 'brillador'],
  [/ciclobacter/, 'ciclobacter'],
]

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')
}

export function getProductImage(images: string[] | null | undefined, slugOrName = ''): string {
  const storageImg = images?.find((url) => url.includes('/storage/v1/object/public/productos/'))
  if (storageImg) return storageImg
  const match = localPhotos.find(([pattern]) => pattern.test(normalize(slugOrName)))
  if (match) return `/products/${match[1]}.webp`
  return images?.find((url) => /^https:\/\//.test(url)) ?? PRODUCT_PLACEHOLDER
}
