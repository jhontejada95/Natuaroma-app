import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { unstable_cache } from 'next/cache'
import { getProductImage } from '@/lib/productImages'
import balariaContent from '@/lib/balariaContent/productos-rituales.json'
import type { CatalogoData, CatalogoProducto } from '@/lib/catalogo.types'

const readCatalogo = unstable_cache(async (): Promise<CatalogoData> => {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
  const { data: products, error } = await db.from('products')
    .select('id, slug, name, price, images, short_description, usage, uso_detallado, catalogo_destacado, catalogo_orden, visible_catalogo')
    .eq('status', 'active').or('visible_catalogo.eq.true,visible_natuaroma.eq.true')
    .order('catalogo_orden', { ascending: true }).order('name', { ascending: true })
  if (error) throw error
  const ids = (products ?? []).map((p) => p.id)
  const { data: rituals, error: ritualError } = ids.length
    ? await db.from('product_rituals').select('product_id, titulo, texto, imagen_url, orden, created_at')
      .in('product_id', ids).order('orden', { ascending: true }).order('created_at', { ascending: true })
    : { data: [], error: null }
  if (ritualError) throw ritualError
  const firstRitual = new Map<string, { titulo: string; texto: string; imagen?: string }>()
  const balariaBySlug = new Map(balariaContent.productos.map((product) => [product.slug, product]))
  // Los slugs de la tienda y los de Balaria no siempre coinciden (p. ej. aceite-de-lavanda-10ml vs aceite-esencial-lavanda)
  const balariaFor = (slug: string) =>
    balariaBySlug.get(slug) ??
    balariaBySlug.get(slug.replace(/-\d+ml$/, '').replace(/^aceite-de-/, 'aceite-esencial-'))
  for (const ritual of rituals ?? []) {
    if (!firstRitual.has(ritual.product_id)) firstRitual.set(ritual.product_id, {
      titulo: ritual.titulo,
      texto: ritual.texto,
      ...(ritual.imagen_url ? { imagen: ritual.imagen_url } : {}),
    })
  }
  const destacados: CatalogoProducto[] = []
  const otros: CatalogoProducto[] = []
  for (const p of products ?? []) {
    const item: CatalogoProducto = {
      id: p.id,
      slug: p.slug,
      nombre: p.name,
      precio: Number(p.price),
      imagen: getProductImage(Array.isArray(p.images) ? p.images : [], `${p.slug} ${p.name}`),
      ...(p.short_description ? { descripcion: p.short_description } : {}),
      ...((() => {
        const uso = p.uso_detallado || p.usage ||
          (balariaFor(p.slug)?.usos_cotidianos?.[0]
            ? balariaFor(p.slug)!.usos_cotidianos[0].titulo + '. ' + balariaFor(p.slug)!.usos_cotidianos[0].pasos.join(' ')
            : '')
        return uso ? { usoDetallado: uso } : {}
      })()),
      ...(firstRitual.has(p.id)
        ? { ritual: firstRitual.get(p.id) }
        : balariaBySlug.get(p.slug)?.rituales[0]
          ? { ritual: {
              titulo: balariaBySlug.get(p.slug)!.rituales[0].titulo,
              texto: balariaBySlug.get(p.slug)!.rituales[0].pasos.join('\n'),
            } }
          : {}),
      destacado: Boolean(p.catalogo_destacado && p.visible_catalogo),
    }
    if (item.destacado) destacados.push(item)
    else otros.push(item)
  }
  return { destacados, otros }
}, ['catalogo-web'], { revalidate: 300, tags: ['catalogo-web'] })

export async function getCatalogo(): Promise<CatalogoData> {
  return readCatalogo()
}
