import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getProductImage } from '@/lib/productImages'
import { deleteNovedad, updateNovedad } from '../../actions'
import { NovedadForm, type CatalogProductOption } from '../../NovedadForm'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function EditNovedadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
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

  const { id } = await params
  if (!UUID_REGEX.test(id)) {
    notFound()
  }

  const { error: errorMsg } = await searchParams

  const firstQuery = await supabase
    .from('novedades')
    .select('id, slug, title, summary, body, image_url, published_at, productos_enlazados')
    .eq('id', id)
    .maybeSingle()

  let novedad: {
    id: string
    slug: string
    title: string
    summary: string | null
    body: string | null
    image_url: string | null
    published_at: string | null
    productos_enlazados?: string[] | null
  } | null = firstQuery.data

  if (firstQuery.error) {
    // Fallback si la migración 2026-12-11_novedades_productos.sql aún no se ha aplicado
    const fallback = await supabase
      .from('novedades')
      .select('id, slug, title, summary, body, image_url, published_at')
      .eq('id', id)
      .maybeSingle()
    novedad = fallback.data
  }

  if (!novedad) {
    notFound()
  }

  const { data: rawProducts } = await createAdminClient()
    .from('products')
    .select('slug, name, images, status, price, categories(name)')
    .order('name', { ascending: true })

  const catalogProducts: CatalogProductOption[] = (rawProducts ?? []).map((p) => {
    const cat = Array.isArray(p.categories) ? p.categories[0] : p.categories
    return {
      slug: p.slug,
      name: p.name,
      image: getProductImage(p.images, `${p.slug} ${p.name}`),
      isActive: p.status === 'active',
      detail: [
        cat?.name ?? null,
        Number(p.price) > 0 ? `$${Number(p.price).toLocaleString('es-CO')}` : null,
      ]
        .filter(Boolean)
        .join(' · '),
    }
  })

  const updateWithId = updateNovedad.bind(null, id)

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-8">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/novedades"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-foreground/50 transition-colors hover:border-primary hover:text-primary"
          aria-label="Volver a novedades"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Editar novedad</h1>
          <p className="mt-1 font-mono text-sm text-on-surface-variant">{novedad.slug}</p>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {errorMsg}
        </p>
      )}

      <NovedadForm
        mode="edit"
        action={updateWithId}
        deleteAction={deleteNovedad}
        catalogProducts={catalogProducts}
        initial={{
          id: novedad.id,
          title: novedad.title,
          slug: novedad.slug,
          summary: novedad.summary ?? '',
          body: novedad.body ?? '',
          image_url: novedad.image_url ?? '',
          published_at: novedad.published_at,
          productos_enlazados: Array.isArray(novedad.productos_enlazados)
            ? novedad.productos_enlazados
            : [],
        }}
      />
    </div>
  )
}
