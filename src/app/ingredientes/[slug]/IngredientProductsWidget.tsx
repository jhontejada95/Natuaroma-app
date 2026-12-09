'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUpRight, ChevronUp, Sparkles, X } from 'lucide-react'

export type IngredientWidgetProduct = {
  slug: string
  name: string
  category?: string
  image: string
}

export function IngredientProductsWidget({
  ingredientName,
  products,
}: {
  ingredientName: string
  products: IngredientWidgetProduct[]
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  if (products.length === 0) return null

  return (
    <aside
      ref={rootRef}
      className="nat-ingredient-widget"
      aria-label={`Productos de Natuaroma con ${ingredientName}`}
    >
      <div
        id={panelId}
        role="region"
        aria-label={`Encuentra ${ingredientName} en estos productos`}
        aria-hidden={!open}
        className={`nat-ingredient-widget-panel ${open ? 'is-open' : ''}`}
      >
        <div className="nat-ingredient-widget-head">
          <div>
            <p className="nat-ingredient-widget-kicker">En la tienda</p>
            <h2 className="nat-ingredient-widget-title">
              Encuentra {ingredientName.toLowerCase()} en
            </h2>
          </div>
          <button
            type="button"
            className="nat-ingredient-widget-close"
            aria-label="Cerrar panel de productos"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              setOpen(false)
              triggerRef.current?.focus()
            }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <ul className="nat-ingredient-widget-list">
          {products.map((product) => (
            <li key={product.slug}>
              <Link
                href={`/productos/${product.slug}`}
                tabIndex={open ? 0 : -1}
                className="nat-ingredient-widget-item"
                onClick={() => setOpen(false)}
              >
                <span className="nat-ingredient-widget-thumb">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-contain p-1.5"
                  />
                </span>
                <span className="nat-ingredient-widget-info">
                  <strong>{product.name}</strong>
                  {product.category && <small>{product.category}</small>}
                </span>
                <ArrowUpRight size={16} className="nat-ingredient-widget-arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <button
        ref={triggerRef}
        type="button"
        className={`nat-ingredient-widget-pill ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Sparkles size={15} aria-hidden="true" className="shrink-0" />
        <span>Encuentra este ingrediente en…</span>
        <span className="nat-ingredient-widget-count" aria-hidden="true">
          {products.length}
        </span>
        <ChevronUp size={16} aria-hidden="true" className="nat-ingredient-widget-chevron" />
      </button>
    </aside>
  )
}
