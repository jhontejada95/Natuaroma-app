'use client'

import { useEffect, useState, useTransition } from 'react'
import { Trash2, X } from 'lucide-react'

type Props = {
  id: string
  title: string
  onDelete: (id: string) => void | Promise<void>
  variant?: 'inline' | 'button'
}

export function DeleteNovedadModalButton({ id, title, onDelete, variant = 'inline' }: Props) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPending) setOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, isPending])

  function handleConfirm() {
    startTransition(async () => {
      await onDelete(id)
    })
  }

  return (
    <>
      {variant === 'button' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-error/40 bg-error-container/50 px-5 py-2.5 text-sm font-semibold text-on-error-container transition-colors hover:bg-error-container"
        >
          <Trash2 size={16} />
          Eliminar
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-foreground/60 transition-colors hover:bg-error-container hover:text-error"
          title="Eliminar novedad"
        >
          <Trash2 size={14} />
          Eliminar
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`delete-novedad-title-${id}`}
          onClick={() => {
            if (!isPending) setOpen(false)
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id={`delete-novedad-title-${id}`} className="font-display text-xl font-semibold text-primary">
                Eliminar novedad
              </h2>
              <button
                type="button"
                disabled={isPending}
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="rounded-lg p-1 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
              ¿Seguro que quieres eliminar <strong className="text-on-surface">&ldquo;{title}&rdquo;</strong>? Esta acción no se puede deshacer.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setOpen(false)}
                className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirm}
                className="rounded-lg bg-error px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
              >
                {isPending ? 'Eliminando…' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
