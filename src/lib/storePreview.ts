// Datos de composición visual para revisar la tienda local sin consultar Supabase.
// Solo se activan en desarrollo con ?vista=diseno; los precios son deliberadamente 0.
export const isDesignPreview = (value: string | undefined) => (process.env.NODE_ENV === 'development' || process.env.NATUAROMA_LOCAL_PREVIEW === '1') && value === 'diseno'

export type StoreProduct = { id: string; slug: string; name: string; price: number; stock: number; short_description: string | null; images: string[] | null; categories: { name: string; slug?: string } | null }
export type StoreCategory = { id: string; slug: string; name: string }

export const previewCategories: StoreCategory[] = [
  { id: 'aceites', slug: 'aceites', name: 'Aceites esenciales' },
  { id: 'hogar', slug: 'hogar', name: 'Aromas para el hogar' },
  { id: 'cuidado', slug: 'cuidado', name: 'Cuidado cotidiano' },
]

export const previewProducts: StoreProduct[] = [
  { id: 'vista-cipres', slug: 'vista-aceite-esencial-cipres', name: 'Aceite esencial de Ciprés', price: 0, stock: 0, short_description: null, images: null, categories: { name: 'Aceites esenciales', slug: 'aceites' } },
  { id: 'vista-lavanda', slug: 'vista-aceite-esencial-lavanda', name: 'Aceite esencial de Lavanda', price: 0, stock: 0, short_description: null, images: null, categories: { name: 'Aceites esenciales', slug: 'aceites' } },
  { id: 'vista-yerbas', slug: 'vista-ambientador-siete-yerbas', name: 'Ambientador Siete Yerbas', price: 0, stock: 0, short_description: null, images: null, categories: { name: 'Aromas para el hogar', slug: 'hogar' } },
  { id: 'vista-romero', slug: 'vista-shampoo-romero', name: 'Shampoo de Romero', price: 0, stock: 0, short_description: null, images: null, categories: { name: 'Cuidado cotidiano', slug: 'cuidado' } },
  { id: 'vista-eucalipto', slug: 'vista-aceite-esencial-eucalipto', name: 'Aceite esencial de Eucalipto', price: 0, stock: 0, short_description: null, images: null, categories: { name: 'Aceites esenciales', slug: 'aceites' } },
  { id: 'vista-brillador', slug: 'vista-brillador-multiusos', name: 'Brillador Multiusos', price: 0, stock: 0, short_description: null, images: null, categories: { name: 'Cuidado cotidiano', slug: 'cuidado' } },
]

