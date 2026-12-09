import { createAdminClient } from '@/lib/supabase/admin'
import { updateProduct } from '@/app/admin/products/actions'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ProductForm } from '@/components/admin/ProductForm'

function normalizeBenefits(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
}

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error: errorMsg } = await searchParams
  const supabase = createAdminClient()

  const [{ data: product }, { data: categories }, { data: rituals }] = await Promise.all([
    supabase.from('products').select('*').eq('id', id).single(),
    supabase.from('categories').select('id, name').order('name', { ascending: true }),
    supabase.from('product_rituals').select('id, titulo, texto, imagen_url').eq('product_id', id).order('orden', { ascending: true }).order('created_at', { ascending: true }),
  ])

  if (!product) notFound()

  const { data: destacadosRaw } = await supabase.from('products').select('id, name, catalogo_orden').eq('visible_catalogo', true).eq('catalogo_destacado', true).neq('id', id)
  const destacadosOtros = (destacadosRaw ?? []).map((p) => ({ id: p.id, name: p.name, orden: Number(p.catalogo_orden ?? 0) }))

  const updateProductWithId = updateProduct.bind(null, id)

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <a
          href="/admin/products"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-foreground/50 hover:text-primary hover:border-primary transition-colors"
        >
          <ArrowLeft size={18} />
        </a>
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Editar producto</h1>
          <p className="text-foreground/60 mt-1 text-sm font-mono">{product.slug}</p>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="p-4 bg-error-container text-on-error-container rounded-lg text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <ProductForm
        mode="edit"
        destacadosOtros={destacadosOtros}
        action={updateProductWithId}
        categories={(categories ?? []).map((cat) => ({ id: cat.id, name: cat.name }))}
        initial={{
          name: product.name ?? '',
          slug: product.slug ?? '',
          short_description: product.short_description ?? '',
          price: Number(product.price ?? 0),
          stock: Number(product.stock ?? 0),
          status: product.status ?? 'draft',
          category_id: product.category_id ?? '',
          visible_natuaroma: product.visible_natuaroma ?? false,
          visible_balaria: product.visible_balaria ?? false,
          visible_catalogo: product.visible_catalogo ?? false,
          catalogo_destacado: product.catalogo_destacado ?? false,
          catalogo_orden: product.catalogo_orden ?? 0,
          uso_detallado: product.uso_detallado ?? '',
          rituals: rituals ?? [],
          images: Array.isArray(product.images) ? product.images : [],
          presentation: product.presentation ?? '',
          long_description: product.long_description ?? '',
          ingredients: product.ingredients ?? '',
          usage: product.usage ?? '',
          warnings: product.warnings ?? '',
          benefits: normalizeBenefits(product.benefits),
        }}
      />
    </div>
  )
}
