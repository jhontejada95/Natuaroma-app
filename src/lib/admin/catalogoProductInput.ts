import { createAdminClient } from '@/lib/supabase/admin'

export type RitualInput = { id?: string; titulo: string; texto: string; imagen_url: string | null; orden: number }

export function parseCatalogoFields(formData: FormData) {
  const visible_catalogo = formData.get('visible_catalogo') === 'on'
  const catalogo_destacado = visible_catalogo && formData.get('catalogo_destacado') === 'on'
  const rawOrder = String(formData.get('catalogo_orden') ?? '0').trim()
  const catalogo_orden = Number(rawOrder)
  if (!Number.isSafeInteger(catalogo_orden) || catalogo_orden < 0 || catalogo_orden > 100000) {
    throw new Error('El orden del catálogo debe ser un entero entre 0 y 100000.')
  }
  const uso_detallado = String(formData.get('uso_detallado') ?? '').trim() || null
  if (uso_detallado && uso_detallado.length > 10000) throw new Error('El uso detallado es demasiado largo.')

  let parsed: unknown
  try { parsed = JSON.parse(String(formData.get('rituals_json') ?? '[]')) }
  catch { throw new Error('Los rituales no tienen un formato válido.') }
  if (!Array.isArray(parsed) || parsed.length > 20) throw new Error('Se permiten hasta 20 rituales.')
  const rituals: RitualInput[] = parsed.map((item, orden) => {
    if (!item || typeof item !== 'object') throw new Error('Ritual inválido.')
    const row = item as Record<string, unknown>
    const id = typeof row.id === 'string' && row.id ? row.id : undefined
    if (id && !/^[0-9a-f]{8}-[0-9a-f-]{27,36}$/i.test(id)) throw new Error('ID de ritual inválido.')
    const titulo = typeof row.titulo === 'string' ? row.titulo.trim() : ''
    const texto = typeof row.texto === 'string' ? row.texto.trim() : ''
    const imagen_url = typeof row.imagen_url === 'string' ? row.imagen_url.trim() || null : null
    if (!titulo || titulo.length > 200 || !texto || texto.length > 10000) throw new Error('Completa el título y texto de cada ritual.')
    if (imagen_url && (!/^https:\/\//.test(imagen_url) || imagen_url.length > 2000)) throw new Error('La imagen del ritual debe tener una URL HTTPS válida.')
    return { id, titulo, texto, imagen_url, orden }
  })
  if (new Set(rituals.map((r) => r.id).filter(Boolean)).size !== rituals.filter((r) => r.id).length) throw new Error('Hay rituales repetidos.')
  return { visible_catalogo, catalogo_destacado, catalogo_orden, uso_detallado, rituals }
}

export async function saveProductRituals(productId: string, rituals: RitualInput[]) {
  const db = createAdminClient()
  const { data: existing, error: readError } = await db.from('product_rituals').select('id').eq('product_id', productId)
  if (readError) throw readError
  const owned = new Set((existing ?? []).map((r) => r.id))
  if (rituals.some((r) => r.id && !owned.has(r.id))) throw new Error('Un ritual no pertenece a este producto.')
  for (const ritual of rituals) {
    const { id, ...fields } = ritual
    const query = id
      ? db.from('product_rituals').update(fields).eq('id', id).eq('product_id', productId)
      : db.from('product_rituals').insert({ ...fields, product_id: productId })
    const { error } = await query
    if (error) throw error
  }
  const kept = new Set(rituals.map((r) => r.id).filter(Boolean))
  for (const id of owned) {
    if (!kept.has(id)) {
      const { error } = await db.from('product_rituals').delete().eq('id', id).eq('product_id', productId)
      if (error) throw error
    }
  }
}
