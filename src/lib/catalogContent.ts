import catalog from './catalogProducts.json'
import { getProductImage } from './productImages'
import type { StoreProduct } from './storePreview'

export const catalogItems = catalog.productos
export type CatalogItem = (typeof catalogItems)[number]

export function catalogItemFor(slug: string) {
  return catalogItems.find(item => item.slug === slug || `vista-${item.slug}` === slug)
}

export function catalogFallback(item: CatalogItem): StoreProduct {
  return {
    id: `catalogo-${item.slug}`,
    slug: item.slug,
    name: item.es.nombre,
    price: 0,
    stock: 0,
    short_description: item.es.frase_gancho,
    images: [getProductImage(null, `${item.slug} ${item.es.nombre}`)],
    categories: { name: item.categoria },
  }
}
