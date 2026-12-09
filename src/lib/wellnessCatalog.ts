import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { getProductImage } from '@/lib/productImages'

export type WellnessCatalogItem = { id: string; slug: string; name: string; price: number; stock: number; image_url?: string }

export async function getWellnessCatalog(): Promise<WellnessCatalogItem[]> {
  try {
    const db = await createClient()
    const { data, error } = await db.from('products').select('id,slug,name,price,stock,images').eq('status', 'active').eq('visible_balaria', true).order('created_at', { ascending: false })
    if (error || !data) return []
    return data.map(item => {
      const images = Array.isArray(item.images) ? item.images : []
      return {
        id: item.id,
        slug: item.slug,
        name: item.name,
        price: Number(item.price),
        stock: Number(item.stock),
        image_url: getProductImage(images, `${item.slug} ${item.name}`),
      }
    })
  } catch { return [] }
}
