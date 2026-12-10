'use client'

import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, X } from 'lucide-react'
import type { CatalogoProducto } from '@/lib/catalogo.types'
import { RitualBlock } from './RitualBlock'

type DestacadoModalProps = {
  producto: CatalogoProducto | null
  onClose: () => void
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function formatPrice(precio: number): string | null {
  if (precio > 0) {
    return `$${precio.toLocaleString('es-CO')} COP`
  }
  return null
}

export function DestacadoModal({ producto, onClose }: DestacadoModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!producto) return

    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Mueve el foco al diálogo al abrir
    const focusTimer = window.requestAnimationFrame(() => {
      if (closeBtnRef.current) {
        closeBtnRef.current.focus()
      } else {
        dialogRef.current?.focus()
      }
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null || el === document.activeElement)

      if (focusables.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (event.shiftKey) {
        if (!active || active === first || !dialogRef.current.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (!active || active === last || !dialogRef.current.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.cancelAnimationFrame(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [producto, onClose])

  if (!producto) return null

  const priceLabel = formatPrice(producto.precio)

  // Se dibuja en <body> para que ninguna sección de la página (con su propio z-index) quede por encima
  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
    >
      {/* Fondo oscurecido clicable para cerrar */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="cat-modal-backdrop fixed inset-0 bg-[#162219]/60 backdrop-blur-[2px]"
      />

      {/* Bottom sheet en celular · Modal centrado en escritorio */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="cat-sheet-panel relative z-10 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#fcf9f4] text-on-surface shadow-2xl sm:max-h-[86dvh] sm:max-w-xl sm:rounded-3xl sm:border sm:border-outline-variant/80"
      >
        {/* Cabecera fija con indicador móvil y botón cerrar grande */}
        <div className="shrink-0 border-b border-outline-variant/50 bg-[#fcf9f4] px-5 pb-3 pt-2.5 sm:px-6 sm:pt-4">
          <div
            aria-hidden="true"
            className="mx-auto mb-2.5 h-1.5 w-11 rounded-full bg-outline-variant/80 sm:hidden"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="font-display text-xs italic text-secondary sm:text-sm">
              Destacado · Salento, Quindío
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle del producto"
              className="inline-flex h-11 w-11 min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-outline-variant/80 bg-surface text-primary transition-colors hover:border-primary hover:bg-primary-light"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Contenido con scroll interno */}
        <div
          ref={bodyRef}
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5"
        >
          {/* Foto del producto */}
          <div className="relative mx-auto aspect-[4/3] w-full max-w-[340px] overflow-hidden rounded-2xl bg-[#ebf0e8]">
            <Image
              src={producto.imagen}
              alt={producto.nombre}
              fill
              sizes="(max-width: 640px) 90vw, 420px"
              className="object-contain p-4"
            />
          </div>

          {/* Nombre y precio (si aplica) */}
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id={titleId}
              className="font-display text-[1.45rem] font-normal leading-tight text-primary sm:text-[1.75rem]"
            >
              {producto.nombre}
            </h2>
            {priceLabel && (
              <p className="text-sm font-semibold tabular-nums text-secondary sm:text-base">
                {priceLabel}
              </p>
            )}
          </div>

          {/* Descripción corta */}
          {producto.descripcion && (
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-on-surface-variant">
              {producto.descripcion}
            </p>
          )}

          {/* Cómo usarlo */}
          {producto.usoDetallado && (
            <div className="mt-4 border-t border-outline-variant/60 pt-3.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-primary">
                Cómo usarlo
              </h3>
              <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-on-surface-variant">
                {producto.usoDetallado}
              </p>
            </div>
          )}

          {/* Ritual sugerido */}
          {producto.ritual && (
            <RitualBlock ritual={producto.ritual} productName={producto.nombre} />
          )}
        </div>

        {/* Pie fijo con CTA hacia la tienda */}
        <div className="shrink-0 border-t border-outline-variant/60 bg-[#fcf9f4] px-5 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          <Link
            href={`/productos/${producto.slug}`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"
          >
            <span>Ver en la tienda</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>,
    document.body
  )
}
