'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth/requireAdmin'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function slugifyCategory(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function revalidateCategories() {
  revalidatePath('/admin/categories')
  revalidatePath('/admin/products')
  revalidatePath('/admin/products/new')
  revalidatePath('/tienda')
  revalidatePath('/')
}

export async function createCategory(formData: FormData) {
  await requireAdmin()

  const name = String(formData.get('name') ?? '').trim()
  if (name.length < 2) {
    redirect('/admin/categories?error=' + encodeURIComponent('El nombre debe tener al menos 2 caracteres.'))
  }

  const slug = slugifyCategory(name)
  if (!slug) {
    redirect('/admin/categories?error=' + encodeURIComponent('No se pudo generar un slug válido para ese nombre.'))
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('categories').insert({ name, slug })

  if (error) {
    const msg =
      error.code === '23505'
        ? 'Ya existe una categoría con ese nombre o slug.'
        : 'No pudimos crear la categoría.'
    redirect('/admin/categories?error=' + encodeURIComponent(msg))
  }

  revalidateCategories()
  redirect('/admin/categories?saved=creada')
}

export async function renameCategory(formData: FormData) {
  await requireAdmin()

  const id = String(formData.get('id') ?? '').trim()
  const name = String(formData.get('name') ?? '').trim()

  if (!UUID_REGEX.test(id)) {
    redirect('/admin/categories?error=' + encodeURIComponent('Identificador de categoría inválido.'))
  }

  if (name.length < 2) {
    redirect('/admin/categories?error=' + encodeURIComponent('El nombre debe tener al menos 2 caracteres.'))
  }

  const slug = slugifyCategory(name)
  if (!slug) {
    redirect('/admin/categories?error=' + encodeURIComponent('No se pudo generar un slug válido para ese nombre.'))
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from('categories')
    .update({ name, slug })
    .eq('id', id)

  if (error) {
    const msg =
      error.code === '23505'
        ? 'Ya existe otra categoría con ese nombre o slug.'
        : 'No pudimos renombrar la categoría.'
    redirect('/admin/categories?error=' + encodeURIComponent(msg))
  }

  revalidateCategories()
  redirect('/admin/categories?saved=actualizada')
}

export async function deleteCategory(id: string) {
  await requireAdmin()

  if (!UUID_REGEX.test(id)) {
    redirect('/admin/categories?error=' + encodeURIComponent('Identificador de categoría inválido.'))
  }

  const supabase = createAdminClient()
  const { count, error: countError } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id)

  if (countError) {
    redirect('/admin/categories?error=' + encodeURIComponent('No pudimos verificar los productos de esta categoría.'))
  }

  if ((count ?? 0) > 0) {
    redirect(
      '/admin/categories?error=' +
        encodeURIComponent('No se puede eliminar la categoría porque tiene productos asignados.')
    )
  }

  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) {
    redirect('/admin/categories?error=' + encodeURIComponent('No pudimos eliminar la categoría.'))
  }

  revalidateCategories()
  redirect('/admin/categories?saved=eliminada')
}
