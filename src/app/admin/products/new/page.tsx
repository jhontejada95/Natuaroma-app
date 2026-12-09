import { createAdminClient } from '@/lib/supabase/admin'
import { createProduct } from './actions'
import { ArrowLeft } from 'lucide-react'
import { ProductForm } from '@/components/admin/ProductForm'

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error: errorMsg } = await searchParams
  const supabase = createAdminClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .order('name', { ascending: true })

  const { data: destacadosRaw } = await supabase.from('products').select('id, name, catalogo_orden').eq('visible_catalogo', true).eq('catalogo_destacado', true)
  const destacadosOtros = (destacadosRaw ?? []).map((p) => ({ id: p.id, name: p.name, orden: Number(p.catalogo_orden ?? 0) }))

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <a
          href="/admin/products"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-foreground/50 hover:text-primary hover:border-primary transition-colors"
        >
          <ArrowLeft size={18} />
        </a>
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Nuevo producto</h1>
          <p className="text-foreground/60 mt-1 text-sm">
            Se crea en borrador por defecto para que puedas completarlo con calma antes de publicarlo.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="p-4 bg-error-container text-on-error-container rounded-lg text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <ProductForm
        mode="create"
        destacadosOtros={destacadosOtros}
        action={createProduct}
        categories={(categories ?? []).map((cat) => ({ id: cat.id, name: cat.name }))}
      />
    </div>
  )
}
