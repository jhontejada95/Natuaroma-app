import { Tag } from 'lucide-react'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createCategory, deleteCategory, renameCategory } from './actions'
import { CategoryRow, CreateCategoryForm } from './CategoryClientParts'

const SAVED_MESSAGES: Record<string, string> = {
  creada: 'Categoría creada correctamente.',
  actualizada: 'Categoría renombrada correctamente.',
  eliminada: 'Categoría eliminada.',
}

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>
}) {
  await requireAdmin()

  const params = await searchParams
  const supabase = createAdminClient()

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase
      .from('categories')
      .select('id, name, slug, created_at')
      .order('name', { ascending: true }),
    supabase.from('products').select('id, category_id'),
  ])

  const countByCategory = new Map<string, number>()
  for (const prod of products ?? []) {
    if (prod.category_id) {
      countByCategory.set(prod.category_id, (countByCategory.get(prod.category_id) ?? 0) + 1)
    }
  }

  const list = categories ?? []
  const savedMessage = params.saved ? SAVED_MESSAGES[params.saved] : null

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-primary">Categorías</h1>
        <p className="text-foreground/60 mt-1 text-sm">
          {list.length} categoría{list.length !== 1 ? 's' : ''} en el catálogo. Solo se pueden eliminar categorías sin productos asignados.
        </p>
      </div>

      {params.error && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {params.error}
        </p>
      )}

      {savedMessage && (
        <p role="status" className="rounded-xl bg-primary-fixed p-4 text-sm text-primary">
          {savedMessage}
        </p>
      )}

      <CreateCategoryForm action={createCategory} />

      <div className="bg-surface rounded-xl border border-outline-variant overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-dim border-b border-outline-variant">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-foreground/60 uppercase tracking-wider">
                Categoría
              </th>
              <th className="px-6 py-4 text-xs font-semibold text-foreground/60 uppercase tracking-wider">
                Productos
              </th>
              <th className="px-6 py-4 text-xs font-semibold text-foreground/60 uppercase tracking-wider text-right">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {list.map((cat) => (
              <CategoryRow
                key={cat.id}
                category={{ id: cat.id, name: cat.name, slug: cat.slug }}
                productCount={countByCategory.get(cat.id) ?? 0}
                onRename={renameCategory}
                onDelete={deleteCategory}
              />
            ))}

            {list.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-2 text-foreground/45">
                    <Tag size={32} className="opacity-35" />
                    <p className="text-sm font-medium">Aún no hay categorías creadas.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
