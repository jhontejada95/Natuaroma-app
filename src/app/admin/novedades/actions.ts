'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isExpectedBalariaSupabaseProject } from '@/lib/balariaAcceso'

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function requireAdminSession() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/admin/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.role !== 'admin') {
    redirect('/')
  }

  return { supabase, user }
}

function normalizeNewlines(value: string): string {
  return value.replace(/\r\n?/g, '\n')
}

function parseLinkedProducts(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const seen = new Set<string>()
    const result: string[] = []
    for (const item of parsed) {
      const clean = typeof item === 'string' ? item.trim().toLowerCase() : ''
      if (clean && SLUG_REGEX.test(clean) && !seen.has(clean)) {
        seen.add(clean)
        result.push(clean)
      }
    }
    return result
  } catch {
    return []
  }
}

function parsePublishedAt(
  raw: string,
  intent: string,
  wasAlreadyPublished: boolean
): { value: string | null; savedKey: string; error?: string } {
  if (intent === 'publish') {
    return { value: new Date().toISOString(), savedKey: 'publicada' }
  }
  if (intent === 'unpublish') {
    return { value: null, savedKey: 'despublicada' }
  }

  // intent === 'save': NUNCA publica un borrador por accidente.
  const trimmed = raw.trim()
  if (!trimmed) {
    return { value: null, savedKey: wasAlreadyPublished ? 'despublicada' : 'borrador' }
  }

  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) {
    return { value: null, savedKey: 'borrador', error: 'La fecha de publicación no es válida.' }
  }

  const nowMs = Date.now()
  if (parsed.getTime() > nowMs) {
    return { value: parsed.toISOString(), savedKey: 'programada' }
  }

  if (!wasAlreadyPublished) {
    return {
      value: null,
      savedKey: 'borrador',
      error:
        'Guardar nunca publica de inmediato. Deja la fecha vacía para guardar como borrador, elige una fecha futura para programar o usa el botón Publicar.',
    }
  }

  return { value: parsed.toISOString(), savedKey: 'actualizada' }
}

function validateImageUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return null
  }
  return 'La imagen debe ser una URL válida (https://...) o una ruta local (/...).'
}

function revalidateNovedades(slug?: string | null) {
  revalidatePath('/admin/novedades')
  revalidatePath('/wellness')
  revalidatePath('/wellness/novedades')
  if (slug) {
    revalidatePath(`/wellness/novedades/${slug}`)
  }
}

export async function createNovedad(formData: FormData) {
  const { supabase } = await requireAdminSession()

  if (!isExpectedBalariaSupabaseProject()) {
    redirect('/admin/novedades/new?error=' + encodeURIComponent('Destino Supabase no verificado.'))
  }

  const title = String(formData.get('title') || '').trim()
  const slug = String(formData.get('slug') || '').trim().toLowerCase()
  const summary = normalizeNewlines(String(formData.get('summary') || '')).trim()
  const body = normalizeNewlines(String(formData.get('body') || '')).trim()
  const imageUrl = String(formData.get('image_url') || '').trim()
  const publishedAtRaw = String(formData.get('published_at') || '')
  const intent = String(formData.get('intent') || 'save').trim()
  const linkedProducts = parseLinkedProducts(formData.get('productos_enlazados'))

  if (title.length < 3) {
    redirect('/admin/novedades/new?error=' + encodeURIComponent('El título debe tener al menos 3 caracteres.'))
  }

  if (!SLUG_REGEX.test(slug)) {
    redirect(
      '/admin/novedades/new?error=' +
        encodeURIComponent('El slug solo puede tener letras minúsculas, números y guiones (ej. mi-novedad).')
    )
  }

  const imageError = validateImageUrl(imageUrl)
  if (imageError) {
    redirect('/admin/novedades/new?error=' + encodeURIComponent(imageError))
  }

  const published = parsePublishedAt(publishedAtRaw, intent, false)
  if (published.error) {
    redirect('/admin/novedades/new?error=' + encodeURIComponent(published.error))
  }

  const { error } = await supabase.from('novedades').insert({
    title,
    slug,
    summary: summary || null,
    body: body || null,
    image_url: imageUrl || null,
    published_at: published.value,
    productos_enlazados: linkedProducts,
  })

  if (error) {
    const msg =
      error.code === '23505'
        ? 'Ya existe una novedad con ese slug. Elige otro.'
        : 'No pudimos guardar la novedad. Verifica que las migraciones 2026-12-10_novedades_editor.sql y 2026-12-11_novedades_productos.sql estén aplicadas.'
    redirect('/admin/novedades/new?error=' + encodeURIComponent(msg))
  }

  revalidateNovedades(slug)
  redirect('/admin/novedades?saved=' + encodeURIComponent(published.savedKey))
}

export async function updateNovedad(id: string, formData: FormData) {
  const { supabase } = await requireAdminSession()

  if (!UUID_REGEX.test(id)) {
    redirect('/admin/novedades?error=' + encodeURIComponent('Identificador de novedad inválido.'))
  }

  if (!isExpectedBalariaSupabaseProject()) {
    redirect(`/admin/novedades/${id}/edit?error=` + encodeURIComponent('Destino Supabase no verificado.'))
  }

  const title = String(formData.get('title') || '').trim()
  const summary = normalizeNewlines(String(formData.get('summary') || '')).trim()
  const body = normalizeNewlines(String(formData.get('body') || '')).trim()
  const imageUrl = String(formData.get('image_url') || '').trim()
  const publishedAtRaw = String(formData.get('published_at') || '')
  const intent = String(formData.get('intent') || 'save').trim()
  const linkedProducts = parseLinkedProducts(formData.get('productos_enlazados'))

  if (title.length < 3) {
    redirect(`/admin/novedades/${id}/edit?error=` + encodeURIComponent('El título debe tener al menos 3 caracteres.'))
  }

  const imageError = validateImageUrl(imageUrl)
  if (imageError) {
    redirect(`/admin/novedades/${id}/edit?error=` + encodeURIComponent(imageError))
  }

  const { data: current } = await supabase
    .from('novedades')
    .select('published_at')
    .eq('id', id)
    .maybeSingle()

  const wasAlreadyPublished = Boolean(
    current?.published_at && new Date(current.published_at).getTime() <= Date.now()
  )

  const published = parsePublishedAt(publishedAtRaw, intent, wasAlreadyPublished)
  if (published.error) {
    redirect(`/admin/novedades/${id}/edit?error=` + encodeURIComponent(published.error))
  }

  const { data: updated, error } = await supabase
    .from('novedades')
    .update({
      title,
      summary: summary || null,
      body: body || null,
      image_url: imageUrl || null,
      published_at: published.value,
      productos_enlazados: linkedProducts,
    })
    .eq('id', id)
    .select('slug')
    .maybeSingle()

  if (error) {
    redirect(
      `/admin/novedades/${id}/edit?error=` +
        encodeURIComponent('No pudimos actualizar la novedad. Verifica permisos y la migración 2026-12-11_novedades_productos.sql.')
    )
  }

  revalidateNovedades(updated?.slug)
  redirect('/admin/novedades?saved=' + encodeURIComponent(published.savedKey))
}

export async function togglePublishNovedad(formData: FormData) {
  const { supabase } = await requireAdminSession()

  if (!isExpectedBalariaSupabaseProject()) {
    redirect('/admin/novedades?error=' + encodeURIComponent('Destino Supabase no verificado.'))
  }

  const id = String(formData.get('id') || '').trim()
  const actionType = String(formData.get('action') || '').trim()

  if (!UUID_REGEX.test(id) || (actionType !== 'publish' && actionType !== 'unpublish')) {
    redirect('/admin/novedades?error=' + encodeURIComponent('Solicitud inválida.'))
  }

  const nextPublishedAt = actionType === 'publish' ? new Date().toISOString() : null

  const { data: updated, error } = await supabase
    .from('novedades')
    .update({ published_at: nextPublishedAt })
    .eq('id', id)
    .select('slug')
    .maybeSingle()

  if (error) {
    redirect(
      '/admin/novedades?error=' +
        encodeURIComponent('No pudimos cambiar el estado de publicación.')
    )
  }

  revalidateNovedades(updated?.slug)
  redirect('/admin/novedades?saved=' + encodeURIComponent(actionType === 'publish' ? 'publicada' : 'despublicada'))
}

export async function deleteNovedad(id: string) {
  const { supabase } = await requireAdminSession()

  if (!UUID_REGEX.test(id)) {
    redirect('/admin/novedades?error=' + encodeURIComponent('Identificador de novedad inválido.'))
  }

  if (!isExpectedBalariaSupabaseProject()) {
    redirect('/admin/novedades?error=' + encodeURIComponent('Destino Supabase no verificado.'))
  }

  const { data: existing } = await supabase
    .from('novedades')
    .select('slug')
    .eq('id', id)
    .maybeSingle()

  const { error } = await supabase.from('novedades').delete().eq('id', id)

  if (error) {
    redirect('/admin/novedades?error=' + encodeURIComponent('No pudimos eliminar la novedad.'))
  }

  revalidateNovedades(existing?.slug)
  redirect('/admin/novedades?saved=eliminada')
}
