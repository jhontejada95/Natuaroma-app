/** Reemplazo local hasta recibir fotografía propia. Las imágenes publicadas viven en products.images[]. */
export const PRODUCT_PLACEHOLDER = '/products/placeholder.svg'

export function getProductImage(images: string[] | null | undefined): string {
  const first = images?.find((url) => /^https:\/\//.test(url))
  return first ?? PRODUCT_PLACEHOLDER
}
