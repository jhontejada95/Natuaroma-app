'use client'

import { useState, useTransition } from 'react'
import { Edit3, Check, X, Trash2, Plus } from 'lucide-react'
import { slugifyText } from '@/lib/supabase/storageUpload'

const inputClass =
  'w-full px-4 py-2.5 bg-surface-dim border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors text-sm'

export function CreateCategoryForm({
  action,
}: {
  action: (formData: FormData) => void | Promise<void>
}) {
  const [name, setName] = useState('')
  const previewSlug = slugifyText(name, 80)

  return (
    <form action={action} className="bg-surface rounded-xl border border-outline-variant p-6 space-y-4 shadow-sm">
      <h2 className="font-display font-semibold text-primary">Nueva categoría</h2>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex-1">
          <label htmlFor="new-category-name" className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5">
            Nombre
          </label>
          <input
            id="new-category-name"
            name="name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Aceites esenciales"
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-on-surface-variant">
            Slug automático:{' '}
            <code className="font-mono text-primary">
              {previewSlug || 'se-genera-al-escribir'}
            </code>
          </p>
        </div>
        <button
          type="submit"
          className="sm:mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-surface shadow-sm transition-colors hover:bg-primary-container"
        >
          <Plus size={16} />
          Crear categoría
        </button>
      </div>
    </form>
  )
}

export function CategoryRow({
  category,
  productCount,
  onRename,
  onDelete,
}: {
  category: { id: string; name: string; slug: string }
  productCount: number
  onRename: (formData: FormData) => void | Promise<void>
  onDelete: (id: string) => void | Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [nameDraft, setNameDraft] = useState(category.name)
  const [isDeleting, startDelete] = useTransition()

  const nextSlug = slugifyText(nameDraft, 80)

  function handleDelete() {
    if (productCount > 0) return
    const confirmed = window.confirm(
      `¿Eliminar la categoría "${category.name}"?\n\nEsta acción no se puede deshacer.`
    )
    if (!confirmed) return
    startDelete(async () => {
      await onDelete(category.id)
    })
  }

  return (
    <tr className="hover:bg-surface-dim/50 transition-colors">
      <td className="px-6 py-4">
        {editing ? (
          <form action={onRename} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={category.id} />
            <div className="min-w-[200px] flex-1">
              <input
                type="text"
                name="name"
                required
                minLength={2}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                autoFocus
                className="w-full rounded-lg border border-primary bg-surface px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
              <p className="mt-1 font-mono text-[11px] text-on-surface-variant">
                Slug: {nextSlug || '—'}
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-primary-container"
            >
              <Check size={14} />
              Guardar
            </button>
            <button
              type="button"
              onClick={() => {
                setNameDraft(category.name)
                setEditing(false)
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-medium text-on-surface-variant hover:bg-surface-container"
            >
              <X size={14} />
              Cancelar
            </button>
          </form>
        ) : (
          <div>
            <div className="font-semibold text-primary">{category.name}</div>
            <div className="mt-0.5 font-mono text-xs text-foreground/45">{category.slug}</div>
          </div>
        )}
      </td>

      <td className="px-6 py-4">
        <span
          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
            productCount > 0
              ? 'bg-primary-fixed text-primary'
              : 'bg-surface-container text-foreground/55'
          }`}
        >
          {productCount} producto{productCount !== 1 ? 's' : ''}
        </span>
      </td>

      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-foreground/65 transition-colors hover:bg-primary-fixed hover:text-primary"
            >
              <Edit3 size={14} />
              Renombrar
            </button>
          )}
          <button
            type="button"
            disabled={productCount > 0 || isDeleting}
            onClick={handleDelete}
            title={
              productCount > 0
                ? 'No se puede eliminar mientras tenga productos asignados'
                : 'Eliminar categoría'
            }
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-foreground/60 transition-colors hover:bg-error-container hover:text-error disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-foreground/60"
          >
            <Trash2 size={14} />
            {isDeleting ? 'Eliminando…' : 'Eliminar'}
          </button>
        </div>
      </td>
    </tr>
  )
}
