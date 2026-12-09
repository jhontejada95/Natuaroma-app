import { createAdminClient } from '@/lib/supabase/admin'
import { updateProduct } from '@/app/admin/products/actions'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { CloudinaryUpload } from '@/components/CloudinaryUpload'

const inputClass =
  'w-full px-4 py-2.5 bg-surface-dim border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors text-sm'
const labelClass = 'block text-sm font-semibold text-foreground mb-1.5'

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

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from('products').select('*').eq('id', id).single(),
    supabase.from('categories').select('id, name'),
  ])

  if (!product) notFound()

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
          <h1 className="text-3xl font-display font-bold text-primary">Editar Producto</h1>
          <p className="text-foreground/60 mt-1 text-sm font-mono">{product.slug}</p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-error-container text-on-error-container rounded-lg text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <form action={updateProductWithId} className="space-y-6">
        {/* Información básica */}
        <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-6">
          <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
            Información básica
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className={labelClass}>Nombre del Producto</label>
              <input
                type="text" id="name" name="name" required
                defaultValue={product.name}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="slug" className={labelClass}>Slug (URL)</label>
              <input
                type="text" id="slug" name="slug" required
                defaultValue={product.slug}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="description" className={labelClass}>Descripción</label>
            <textarea
              id="description" name="description" rows={3}
              defaultValue={product.short_description ?? ''}
              className={`${inputClass} resize-none`}
            />
          </div>
        </div>

        {/* Precio, stock y estado */}
        <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-6">
          <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
            Precio e inventario
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="price" className={labelClass}>Precio (COP)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50 text-sm font-medium">$</span>
                <input
                  type="number" id="price" name="price" required min="0" step="100"
                  defaultValue={product.price}
                  className={`${inputClass} pl-7`}
                />
              </div>
            </div>
            <div>
              <label htmlFor="stock" className={labelClass}>Inventario</label>
              <input
                type="number" id="stock" name="stock" required min="0"
                defaultValue={product.stock}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="status" className={labelClass}>Estado</label>
              <select id="status" name="status" defaultValue={product.status ?? 'active'} className={inputClass}>
                <option value="active">Activo — visible en tienda</option>
                <option value="draft">Sin publicar — oculto</option>
              </select>
            </div>
          </div>
        </div>

        {/* Organización */}
        <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-6">
          <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
            Organización
          </h2>
          <div>
            <label htmlFor="category_id" className={labelClass}>Categoría</label>
            <select
              id="category_id" name="category_id"
              defaultValue={product.category_id ?? ''}
              className={`${inputClass} max-w-xs`}
            >
              <option value="">Sin categoría</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-3">
            <span className="block text-sm font-semibold text-foreground">Visibilidad</span>
            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2.5 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  name="visible_natuaroma"
                  defaultChecked={product.visible_natuaroma ?? true}
                  className="h-4 w-4 accent-primary rounded"
                />
                <span>Visible en Natuaroma</span>
              </label>
              <label className="inline-flex items-center gap-2.5 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  name="visible_balaria"
                  defaultChecked={product.visible_balaria ?? true}
                  className="h-4 w-4 accent-primary rounded"
                />
                <span>Visible en Balaria</span>
              </label>
            </div>
          </div>
        </div>

        {/* Imagen */}
        <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-4">
          <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
            Imagen del producto
          </h2>
          <CloudinaryUpload
            name="image_url"
            defaultValue={product.images?.[0] ?? ''}
          />
        </div>

        {/* Acciones */}
        <div className="flex justify-end gap-4 pt-2">
          <a
            href="/admin/products"
            className="px-6 py-2.5 text-foreground/70 hover:text-foreground font-medium transition-colors border border-outline-variant rounded-lg"
          >
            Cancelar
          </a>
          <button
            type="submit"
            className="bg-primary text-surface px-8 py-2.5 rounded-lg hover:bg-primary-container transition-colors font-semibold shadow-sm"
          >
            Guardar Cambios
          </button>
        </div>
      </form>
    </div>
  )
}
