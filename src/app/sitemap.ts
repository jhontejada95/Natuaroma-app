import { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.natuaroma.shop'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: BASE_URL + '/tienda', lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: BASE_URL + '/app', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: BASE_URL + '/nosotros', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: BASE_URL + '/envios-y-devoluciones', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: BASE_URL + '/terminos', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
  ]

  let products: Array<{ slug: string; updated_at?: string | null }> = []
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('products')
      .select('slug, updated_at')
      .eq('status', 'active')
      .eq('visible_natuaroma', true)
    products = (data ?? []) as unknown as Array<{ slug: string; updated_at?: string | null }>
  } catch {
    products = []
  }

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: BASE_URL + '/productos/' + p.slug,
    lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [...staticPages, ...productPages]
}
