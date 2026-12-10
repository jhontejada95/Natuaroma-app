'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'

export type Block = 'slides' | 'espacios'
export type ActionResult = { error?: string; ok?: true }
type ItemInput = { id?: string; imagen_url: string; titulo: string; subtitulo?: string; texto?: string; etiqueta?: string; enlace: string; cta: string; alt?: string; object_position?: string; activo: boolean }

const table = (block: Block) => block === 'slides' ? 'home_slides' : 'home_espacios'
const internalPath = (value: string) => value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\') && !/[\u0000-\u001f\\]/.test(value)
const validUrl = (value: string) => {
  if (internalPath(value)) return true
  try { const url = new URL(value); return url.protocol === 'https:' } catch { return false }
}
const validImage = (value: string) => internalPath(value) || (validUrl(value) && value.startsWith('https://'))
const refresh = () => { revalidateTag('portada', { expire: 0 }); revalidatePath('/'); revalidatePath('/admin/portada') }

export async function saveHomeItem(block: Block, input: ItemInput): Promise<ActionResult> {
  await requireAdmin()
  const db = createAdminClient()
  const titulo = input.titulo.trim(), enlace = input.enlace.trim(), cta = input.cta.trim(), imagen_url = input.imagen_url.trim()
  if (!titulo || !cta || !imagen_url || !enlace || !validUrl(enlace) || !validImage(imagen_url)) return { error: 'Completa los campos y usa un destino interno o HTTPS válido.' }
  if (block === 'slides' && (!input.subtitulo?.trim() || !input.alt?.trim())) return { error: 'El subtítulo y el texto alternativo son obligatorios.' }
  if (block === 'espacios' && (!input.etiqueta?.trim() || !input.texto?.trim() || !input.alt?.trim())) return { error: 'La etiqueta, el texto y el alt de la imagen son obligatorios.' }
  const { data: rows, error: listError } = await db.from(table(block)).select('id,orden,activo').order('orden')
  if (listError) return { error: 'No pudimos revisar la portada. Verifica que la migración esté aplicada.' }
  const existing = rows?.find(row => row.id === input.id)
  if (input.id && !existing) return { error: 'Este elemento ya no existe. Recarga la página.' }
  const activeCount = rows?.filter(row => row.activo && row.id !== input.id).length ?? 0
  if (input.activo && activeCount >= 8) return { error: 'Máximo 8 elementos activos por bloque. Desactiva uno antes de continuar.' }
  const common = { titulo, enlace, cta, imagen_url, activo: input.activo }
  const payload = block === 'slides'
    ? { ...common, subtitulo: input.subtitulo?.trim(), alt: input.alt?.trim(), object_position: input.object_position?.trim() || null }
    : { ...common, etiqueta: input.etiqueta?.trim(), texto: input.texto?.trim(), alt: input.alt?.trim() }
  const { error } = input.id
    ? await db.from(table(block)).update(payload).eq('id', input.id)
    : await db.from(table(block)).insert({ ...payload, orden: rows?.length ? Math.max(...rows.map(row => row.orden)) + 1 : 0 })
  if (error) return { error: 'No pudimos guardar. Intenta de nuevo.' }
  refresh()
  return { ok: true }
}

export async function changeHomeItem(block: Block, id: string, operation: 'up' | 'down' | 'toggle' | 'delete'): Promise<ActionResult> {
  await requireAdmin()
  const db = createAdminClient()
  const { data: rows, error } = await db.from(table(block)).select('id,orden,activo').order('orden').order('created_at')
  if (error || !rows) return { error: 'No pudimos cargar los elementos.' }
  const index = rows.findIndex(row => row.id === id)
  if (index < 0) return { error: 'Este elemento ya no existe.' }
  if (operation === 'toggle' && !rows[index].activo && rows.filter(row => row.activo).length >= 8) return { error: 'Máximo 8 elementos activos por bloque. Desactiva uno antes de continuar.' }
  if (operation === 'delete') {
    const result = await db.from(table(block)).delete().eq('id', id)
    if (result.error) return { error: 'No pudimos eliminar el elemento.' }
  } else if (operation === 'toggle') {
    const result = await db.from(table(block)).update({ activo: !rows[index].activo }).eq('id', id)
    if (result.error) return { error: 'No pudimos cambiar su estado.' }
  } else {
    const other = rows[index + (operation === 'up' ? -1 : 1)]
    if (!other) return { ok: true }
    const oldOrder = rows[index].orden
    const newOrder = other.orden === oldOrder ? (operation === 'up' ? index - 1 : index + 1) : other.orden
    const first = await db.from(table(block)).update({ orden: newOrder }).eq('id', id)
    const second = await db.from(table(block)).update({ orden: oldOrder }).eq('id', other.id)
    if (first.error || second.error) return { error: 'No pudimos cambiar el orden. Recarga la página.' }
  }
  refresh()
  return { ok: true }
}

export async function reorderHomeItems(block: Block, ids: string[]): Promise<ActionResult> {
  await requireAdmin()
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 50 || new Set(ids).size !== ids.length) return { error: 'Orden inválido. Recarga la página.' }
  const db = createAdminClient()
  const { data: rows, error } = await db.from(table(block)).select('id').limit(100)
  if (error || !rows) return { error: 'No pudimos cargar los elementos.' }
  const known = new Set(rows.map(row => row.id))
  if (rows.length !== ids.length || ids.some(id => !known.has(id))) return { error: 'La lista cambió. Recarga la página e inténtalo de nuevo.' }
  const results = await Promise.all(ids.map((id, index) => db.from(table(block)).update({ orden: index }).eq('id', id)))
  if (results.some(result => result.error)) return { error: 'No pudimos guardar el nuevo orden. Recarga la página.' }
  refresh()
  return { ok: true }
}
