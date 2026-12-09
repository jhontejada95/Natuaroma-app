import { existsSync } from 'fs'
import path from 'path'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'

const EXPECTED_REF = 'sjiyzmnoxfseforxufhf'
function matchesProject() {
  try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').hostname === EXPECTED_REF + '.supabase.co' } catch { return false }
}
const names: [RegExp, string][] = [
  [/eucalipto/i, 'aceite-eucalipto'], [/lavanda/i, 'aceite-lavanda'], [/naranja/i, 'aceite-naranja'],
  [/romero/i, 'aceite-romero'], [/or[eé]gano/i, 'aceite-oregano'], [/siete yerbas/i, 'ambientador-siete-yerbas'],
  [/limoncillo/i, 'aromatica-limoncillo'], [/brillador/i, 'brillador'],
]
export async function getWellnessProductSlugs() {
  if (!matchesProject()) return []
  const auth = await createClient()
  const { data: { user } } = await auth.auth.getUser()
  if (!user?.email) return []
  const db = auth as unknown as SupabaseClient
  const [{ data: manual }, { data: orders }] = await Promise.all([
    db.from('user_products').select('product_slug').eq('user_id', user.id),
    db.from('orders').select('id').eq('customer_email', user.email.toLowerCase()).eq('payment_status', 'paid'),
  ])
  const ids = (orders || []).map(x => x.id)
  const { data: items } = ids.length ? await db.from('order_items').select('product_name').in('order_id', ids) : { data: [] }
  return [...new Set([...(manual || []).map(x => x.product_slug), ...(items || []).map(x => names.find(([re]) => re.test(x.product_name))?.[1]).filter((x): x is string => Boolean(x))])]
}
export interface WellnessNews { slug: string; title: string; summary: string | null; body: string | null; image_url: string | null; published_at?: string | null }
export async function getWellnessNews(): Promise<WellnessNews[]> {
  if (!matchesProject()) return []
  try {
    const { data, error } = await ((await createClient()) as unknown as SupabaseClient)
      .from('novedades')
      .select('slug,title,summary,body,image_url,published_at')
      .not('published_at', 'is', null)
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })
      .limit(20)
    if (error || !Array.isArray(data)) return []
    return data as WellnessNews[]
  } catch {
    return []
  }
}
export async function getWellnessNewsBySlug(slug: string): Promise<WellnessNews | null> {
  if (!matchesProject() || !slug) return null
  try {
    const { data, error } = await ((await createClient()) as unknown as SupabaseClient)
      .from('novedades')
      .select('slug,title,summary,body,image_url,published_at')
      .eq('slug', slug)
      .not('published_at', 'is', null)
      .lte('published_at', new Date().toISOString())
      .maybeSingle()
    if (error || !data) return null
    return data as WellnessNews
  } catch {
    return null
  }
}
const BIENVENIDA_PREVIEW_KEYS = ['hoy', 'mis-productos', 'experiencias', 'novedades', 'mi-bolsa', 'yo'] as const
export function getBienvenidaPreviews(): Record<string, string> {
  const result: Record<string, string> = {}
  const baseDir = path.join(process.cwd(), 'public', 'balaria', 'bienvenida')
  for (const key of BIENVENIDA_PREVIEW_KEYS) {
    for (const ext of ['webp', 'png', 'jpg']) {
      if (existsSync(path.join(baseDir, `${key}.${ext}`))) {
        result[key] = `/balaria/bienvenida/${key}.${ext}`
        break
      }
    }
  }
  return result
}
