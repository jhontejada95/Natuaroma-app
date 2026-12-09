import { existsSync } from 'fs'
import path from 'path'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import ritualContent from '@/lib/balariaContent/productos-rituales.json'
import { getProductImage } from '@/lib/productImages'
import type { LinkedProductItem } from '@/components/wellness/NovedadBodyRenderer'

const EXPECTED_REF = 'sjiyzmnoxfseforxufhf'
function matchesProject() {
  try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').hostname === EXPECTED_REF + '.supabase.co' } catch { return false }
}
const names: [RegExp, string][] = [
  [/eucalipto/i, 'aceite-eucalipto'], [/lavanda/i, 'aceite-lavanda'], [/naranja/i, 'aceite-naranja'],
  [/romero/i, 'aceite-romero'], [/or[eé]gano/i, 'aceite-oregano'], [/siete yerbas/i, 'ambientador-siete-yerbas'],
  [/limoncillo/i, 'aromatica-limoncillo'], [/brillador/i, 'brillador'],
]
const RITUAL_SLUG_ALIASES: Record<string, string> = {
  'aceite-eucalipto': 'aceite-esencial-eucalipto',
  'aceite-lavanda': 'aceite-esencial-lavanda',
  'aceite-naranja': 'aceite-esencial-naranja',
  'aceite-romero': 'aceite-esencial-romero',
  'aceite-oliva-oregano': 'aceite-oregano',
  'aceite-de-oliva-con-oregano': 'aceite-oregano',
  'aromatica-organica-limoncillo': 'aromatica-limoncillo',
  'aromatica-de-limoncillo': 'aromatica-limoncillo',
  'siete-yerbas': 'ambientador-siete-yerbas',
  'brillador': 'brillador-multiusos',
}
const RITUAL_IMAGES: Record<string, string> = {
  'aceite-esencial-eucalipto': '/products/aceite-eucalipto.webp',
  'aceite-esencial-lavanda': '/products/aceite-lavanda.webp',
  'aceite-esencial-naranja': '/products/aceite-naranja.webp',
  'aceite-esencial-romero': '/products/aceite-romero.webp',
  'aceite-oregano': '/products/aceite-oregano.webp',
  'ambientador-siete-yerbas': '/products/ambientador-siete-yerbas.webp',
  'aromatica-limoncillo': '/products/aromatica-limoncillo.webp',
  'brillador-multiusos': '/products/brillador.webp',
}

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

export interface WellnessNews {
  slug: string
  title: string
  summary: string | null
  body: string | null
  image_url: string | null
  published_at?: string | null
  productos_enlazados?: string[] | null
  linked_products?: LinkedProductItem[]
}

async function attachLinkedProducts(db: SupabaseClient, rows: WellnessNews[]): Promise<WellnessNews[]> {
  const uniqueSlugs = Array.from(
    new Set(
      rows.flatMap((row) =>
        Array.isArray(row.productos_enlazados)
          ? row.productos_enlazados.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          : []
      )
    )
  )

  if (uniqueSlugs.length === 0) return rows

  type DbProd = {
    slug: string
    name: string
    price: number
    images: string[] | null
    categories: { name: string } | { name: string }[] | null
  }

  let prodMap = new Map<string, DbProd>()
  try {
    const { data: prodData } = await db
      .from('products')
      .select('slug, name, price, images, categories(name)')
      .in('slug', uniqueSlugs)
      .eq('status', 'active')

    if (Array.isArray(prodData)) {
      prodMap = new Map((prodData as unknown as DbProd[]).map((p) => [p.slug, p]))
    }
  } catch {
    prodMap = new Map()
  }

  return rows.map((row) => {
    const rawSlugs = Array.isArray(row.productos_enlazados) ? row.productos_enlazados : []
    const linked: LinkedProductItem[] = []
    const seen = new Set<string>()

    for (const rawSlug of rawSlugs) {
      const cleanSlug = typeof rawSlug === 'string' ? rawSlug.trim() : ''
      if (!cleanSlug || seen.has(cleanSlug)) continue
      seen.add(cleanSlug)

      const dbProd = prodMap.get(cleanSlug)
      const normalized = RITUAL_SLUG_ALIASES[cleanSlug] || cleanSlug
      const ritual = ritualContent.productos.find((p) => p.slug === normalized)

      if (ritual) {
        const storageImg = dbProd?.images?.find((u) => u.includes('/storage/v1/object/public/productos/'))
        const img = storageImg || RITUAL_IMAGES[ritual.slug] || getProductImage(dbProd?.images, `${ritual.slug} ${ritual.nombre}`)
        linked.push({
          slug: ritual.slug,
          name: ritual.nombre,
          image: img,
          detail: `${ritual.categoria} · ${ritual.presentacion} · Ver usos y rituales`,
          href: '/wellness/producto/' + ritual.slug,
          caption: `${ritual.nombre} · ${ritual.presentacion} — ${ritual.frase_gancho}`,
        })
      } else if (dbProd) {
        const cat = Array.isArray(dbProd.categories) ? dbProd.categories[0] : dbProd.categories
        const detailParts = [
          cat?.name || null,
          Number(dbProd.price) > 0 ? `$${Number(dbProd.price).toLocaleString('es-CO')}` : null,
          'Ver producto',
        ].filter(Boolean)
        linked.push({
          slug: dbProd.slug,
          name: dbProd.name,
          image: getProductImage(dbProd.images, `${dbProd.slug} ${dbProd.name}`),
          detail: detailParts.join(' · '),
          href: '/productos/' + dbProd.slug,
          caption: dbProd.name,
        })
      }
    }

    return { ...row, linked_products: linked }
  })
}

export async function getWellnessNews(): Promise<WellnessNews[]> {
  if (!matchesProject()) return []
  try {
    const db = (await createClient()) as unknown as SupabaseClient
    const nowIso = new Date().toISOString()
    const first = await db
      .from('novedades')
      .select('slug,title,summary,body,image_url,published_at,productos_enlazados')
      .not('published_at', 'is', null)
      .lte('published_at', nowIso)
      .order('published_at', { ascending: false })
      .limit(20)

    if (!first.error && Array.isArray(first.data)) {
      return attachLinkedProducts(db, first.data as WellnessNews[])
    }

    // Fallback seguro si la migración 2026-12-11_novedades_productos.sql aún no se ha aplicado
    const fallback = await db
      .from('novedades')
      .select('slug,title,summary,body,image_url,published_at')
      .not('published_at', 'is', null)
      .lte('published_at', nowIso)
      .order('published_at', { ascending: false })
      .limit(20)

    if (fallback.error || !Array.isArray(fallback.data)) return []
    return fallback.data as WellnessNews[]
  } catch {
    return []
  }
}

export async function getWellnessNewsBySlug(slug: string): Promise<WellnessNews | null> {
  if (!matchesProject() || !slug) return null
  try {
    const db = (await createClient()) as unknown as SupabaseClient
    const nowIso = new Date().toISOString()
    const first = await db
      .from('novedades')
      .select('slug,title,summary,body,image_url,published_at,productos_enlazados')
      .eq('slug', slug)
      .not('published_at', 'is', null)
      .lte('published_at', nowIso)
      .maybeSingle()

    if (!first.error && first.data) {
      const [enriched] = await attachLinkedProducts(db, [first.data as WellnessNews])
      return enriched ?? null
    }

    if (first.error) {
      const fallback = await db
        .from('novedades')
        .select('slug,title,summary,body,image_url,published_at')
        .eq('slug', slug)
        .not('published_at', 'is', null)
        .lte('published_at', nowIso)
        .maybeSingle()
      if (fallback.error || !fallback.data) return null
      return fallback.data as WellnessNews
    }

    return null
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
