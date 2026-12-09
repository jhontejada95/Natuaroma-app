'use client'

import Image from 'next/image'
import { useCartStore } from '@/lib/store/cartStore'
import { X, Plus, Minus, ShoppingBag, Leaf, ArrowRight, Trash2 } from 'lucide-react'
import { PRODUCT_PLACEHOLDER } from '@/lib/productImages'
import { EmptyBagParticles } from '@/components/EmptyBagParticles'
import { useEffect, useRef } from 'react'


export function CartDrawer() {
  const { items, isOpen, toggleCart, updateQuantity, removeItem, cartTotal } = useCartStore()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!isOpen) return
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') toggleCart() }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = oldOverflow; previous?.focus() }
  }, [isOpen, toggleCart])
  function trapFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || !dialogRef.current) return
    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled)'))
    if (!focusable.length) return
    const first = focusable[0], last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  return (
    <>
      <div
        className={`fixed inset-0 bg-foreground/50 z-40 transition-opacity duration-200 motion-reduce:transition-none ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={toggleCart}
      />

      <div
        ref={dialogRef}
        onKeyDown={trapFocus}
        className={`storefront fixed inset-y-0 right-0 w-full md:w-[500px] bg-background shadow-2xl z-50 flex flex-col border-l border-outline-variant transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? 'translate-x-0 visible' : 'translate-x-full hidden'
        }`}
        role="dialog"
        aria-modal={isOpen ? 'true' : undefined}
        aria-label="Tu bolsa"
        inert={!isOpen}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-7 border-b border-outline-variant bg-primary text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#dce5c9] rounded-full flex items-center justify-center">
              <Leaf size={15} className="text-primary" />
            </div>
            <h2 className="font-display font-semibold text-xl text-white">
              Tu bolsa
              {items.length > 0 && (
                <span className="ml-2 text-sm font-normal text-[#dce5c9]">
                  ({items.reduce((s, i) => s + i.quantity, 0)} {items.reduce((s, i) => s + i.quantity, 0) === 1 ? 'producto' : 'productos'})
                </span>
              )}
            </h2>
          </div>
          <button
            ref={closeRef}
            onClick={toggleCart}
            className="flex size-11 items-center justify-center text-white hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Cerrar bolsa"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="relative h-full min-h-[320px] overflow-hidden flex flex-col items-center justify-center text-center px-8 py-16 space-y-5">
              {isOpen && <EmptyBagParticles tone="light" />}
              <div className="relative z-10 w-20 h-20 rounded-full bg-surface-dim/95 border border-outline-variant/60 flex items-center justify-center shadow-sm">
                <ShoppingBag size={32} className="text-primary" />
              </div>
              <div className="relative z-10 space-y-2 rounded-2xl bg-background/88 px-4 py-2.5 backdrop-blur-[2px]">
                <p className="font-display font-semibold text-primary text-xl">Tu bolsa está vacía</p>
                <p className="text-sm text-on-surface-variant">Explora la colección y elige tu próximo aroma.</p>
              </div>
              <a href="/tienda" onClick={toggleCart} className="relative z-10 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-container mt-2">
                Explorar catálogo
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 p-5 hover:bg-surface-dim/50 transition-colors">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-surface-dim flex-shrink-0 border border-outline-variant">
                    <Image
                      src={item.image_url && (item.image_url.startsWith('https://') || item.image_url.startsWith('/products/')) ? item.image_url : PRODUCT_PLACEHOLDER}
                      alt={item.name}
                      fill
                      loading="lazy"
                      sizes="80px"
                      className="object-contain bg-white"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-semibold text-primary text-sm leading-tight line-clamp-2">{item.name}</h3>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="flex size-11 flex-shrink-0 items-center justify-center text-on-surface-variant hover:text-error focus-visible:outline-2 focus-visible:outline-primary"
                        aria-label={'Quitar ' + item.name}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex shrink-0 items-center bg-surface-dim rounded-full border border-outline-variant overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="size-11 flex items-center justify-center hover:bg-surface-container text-primary transition-colors"
                          aria-label={'Quitar una unidad de ' + item.name}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-primary">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="size-11 flex items-center justify-center hover:bg-surface-container text-primary transition-colors"
                          aria-label={'Agregar una unidad de ' + item.name}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <p className="font-display font-bold text-primary text-base tabular-nums">
                        {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-outline-variant bg-surface-container-low p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-on-surface-variant">
                <span>Productos</span>
                <span>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(cartTotal())}</span>
              </div>
              <div className="flex justify-between text-sm text-on-surface-variant">
                <span>Envío</span>
                <span className="text-primary font-medium">Se calcula al elegir tu departamento</span>
              </div>
              <div className="flex justify-between font-display font-bold text-xl text-primary border-t border-outline-variant pt-3 mt-1">
                <span>Subtotal</span>
                <span>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(cartTotal())}</span>
              </div>
            </div>

            <a
              href="/checkout"
              onClick={toggleCart}
              className="flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Continuar al envío
              <ArrowRight size={18} />
            </a>

            <button
              onClick={toggleCart}
              className="min-h-11 w-full text-center text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              Seguir explorando aromas
            </button>
          </div>
        )}
      </div>
    </>
  )
}
