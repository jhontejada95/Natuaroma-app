import type { MetadataRoute } from 'next'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/database.types'
import { ingredients } from '@/lib/storeIngredients'
import { getSiteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl()
  const now = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/tienda`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/nosotros`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/momentos`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/app`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/envios-y-devoluciones`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/terminos`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/politica-de-datos`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ]

  const ingredientPages: MetadataRoute.Sitemap = ingredients.map((ingredient) => ({
    url: `${baseUrl}/ingredientes/${encodeURIComponent(ingredient.slug)}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  let products: Array<{ slug: string; created_at: string | null }> = []
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
      const { data } = await supabase
        .from('products')
        .select('slug, created_at')
        .eq('status', 'active')
        .eq('visible_natuaroma', true)
      products = data ?? []
    }
  } catch {
    products = []
  }

  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/productos/${encodeURIComponent(product.slug)}`,
    lastModified: product.created_at ? new Date(product.created_at) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  return [...staticPages, ...ingredientPages, ...productPages]
}
