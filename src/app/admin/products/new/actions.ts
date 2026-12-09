'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { revalidatePath, revalidateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { parseCatalogoFields, saveProductRituals, validarDestacados } from '@/lib/admin/catalogoProductInput'

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function parseImagesJson(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((url) => url.startsWith('https://') || url.startsWith('http://') || url.startsWith('/'))
  } catch {
    return []
  }
}

function parseBenefitsJson(raw: FormDataEntryValue | null): string[] | null {
  if (typeof raw !== 'string' || !raw.trim()) return null
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    const clean = parsed
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
    return clean.length > 0 ? clean : null
  } catch {
    return null
  }
}

function optionalText(value: FormDataEntryValue | null): string | null {
  if (typeof value !== 'string') return null
  const clean = value.replace(/\r\n?/g, '\n').trim()
  return clean.length > 0 ? clean : null
}

export async function createProduct(formData: FormData) {
  await requireAdmin()

  const supabase = createAdminClient()

  const name = String(formData.get('name') ?? '').trim()
  const slug = String(formData.get('slug') ?? '').trim().toLowerCase()
  const price = parseFloat(String(formData.get('price') ?? ''))
  const rawStock = String(formData.get('stock') ?? '').trim()
  const parsedStock = rawStock === '' ? 0 : parseInt(rawStock, 10)
  const stock = Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 0
  const category_id = String(formData.get('category_id') ?? '').trim()
  const rawStatus = String(formData.get('status') ?? 'draft').trim()
  const status = rawStatus === 'active' ? 'active' : 'draft'
  const short_description = optionalText(formData.get('description'))
  const images = parseImagesJson(formData.get('images_json'))
  const visible_natuaroma = formData.get('visible_natuaroma') === 'on'
  const visible_balaria = formData.get('visible_balaria') === 'on'
  let catalogo: ReturnType<typeof parseCatalogoFields>
  try { catalogo = parseCatalogoFields(formData) }
  catch (cause) { redirect('/admin/products/new?error=' + encodeURIComponent(cause instanceof Error ? cause.message : 'Datos de catálogo inválidos.')) }
  try { await validarDestacados(null, catalogo) }
  catch (cause) { redirect('/admin/products/new?error=' + encodeURIComponent(cause instanceof Error ? cause.message : 'No se pudo validar los destacados.')) }

  const presentation = optionalText(formData.get('presentation'))
  const long_description = optionalText(formData.get('long_description'))
  const ingredients = optionalText(formData.get('ingredients'))
  const usage = optionalText(formData.get('usage'))
  const warnings = optionalText(formData.get('warnings'))
  const benefits = parseBenefitsJson(formData.get('benefits_json'))

  if (name.length < 2) {
    redirect('/admin/products/new?error=' + encodeURIComponent('El nombre debe tener al menos 2 caracteres.'))
  }

  if (!SLUG_REGEX.test(slug)) {
    redirect(
      '/admin/products/new?error=' +
        encodeURIComponent('El slug solo puede tener letras minúsculas, números y guiones.')
    )
  }

  if (Number.isNaN(price) || price < 0) {
    redirect('/admin/products/new?error=' + encodeURIComponent('Ingresa un precio válido (0 o mayor).'))
  }

  const { data: created, error } = await supabase.from('products').insert({
    name,
    slug,
    price,
    stock,
    category_id: category_id || null,
    status,
    short_description,
    images,
    visible_natuaroma,
    visible_balaria,
    visible_catalogo: catalogo.visible_catalogo,
    catalogo_destacado: catalogo.catalogo_destacado,
    catalogo_orden: catalogo.catalogo_orden,
    uso_detallado: catalogo.uso_detallado,
    presentation,
    long_description,
    ingredients,
    usage,
    warnings,
    benefits,
  }).select('id').single()

  if (error) {
    console.error('Error creating product:', error)
    const msg =
      error.code === '23505'
        ? 'Ya existe un producto con ese slug. Elige otro.'
        : 'Ocurrió un error al crear el producto. Verifica los campos y la migración 2026-12-11_productos_panel.sql.'
    redirect('/admin/products/new?error=' + encodeURIComponent(msg))
  }

  try { await saveProductRituals(created.id, catalogo.rituals) }
  catch (cause) {
    console.error('Error guardando rituales:', cause)
    redirect(`/admin/products/${created.id}/edit?error=` + encodeURIComponent('Producto creado; no se pudieron guardar los rituales. Revisa la migración del catálogo.'))
  }

  revalidatePath('/admin/products')
  revalidatePath('/tienda')
  revalidatePath(`/productos/${slug}`)
  revalidatePath('/wellness/catalogo')
  revalidatePath('/catalogo')
  revalidateTag('catalogo-web', 'max')
  revalidatePath('/')
  redirect('/admin/products')
}
