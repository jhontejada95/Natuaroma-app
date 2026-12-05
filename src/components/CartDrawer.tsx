'use client'

import Image from 'next/image'
import { useCartStore } from '@/lib/store/cartStore'
import { X, Plus, Minus, ShoppingBag, Leaf, ArrowRight } from 'lucide-react'
import { PRODUCT_PLACEHOLDER } from '@/lib/productImages'


export function CartDrawer() {
  const { items, isOpen, toggleCart, updateQuantity, removeItem, cartTotal } = useCartStore()

  return (
    <>
      <div
        className={`fixed inset-0 bg-foreground/50 z-40 transition-opacity duration-200 motion-reduce:transition-none ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={toggleCart}
      />

      <div
        className={`storefront fixed inset-y-0 right-0 w-full md:w-[500px] bg-background shadow-2xl z-50 flex flex-col border-l border-outline-variant transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-7 border-b border-outline-variant bg-primary text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#dce5c9] rounded-full flex items-center justify-center">
              <Leaf size={15} className="text-primary" />
            </div>
            <h2 className="font-display font-semibold text-xl text-white">
              Tu Ritual
              {items.length > 0 && (
                <span className="ml-2 text-sm font-normal text-[#dce5c9]">
                  ({items.reduce((s, i) => s + i.quantity, 0)} {items.reduce((s, i) => s + i.quantity, 0) === 1 ? 'producto' : 'productos'})
                </span>
              )}
            </h2>
          </div>
          <button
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
            <div className="h-full flex flex-col items-center justify-center text-center px-8 py-16 space-y-5">
              <div className="w-20 h-20 rounded-full bg-surface-dim flex items-center justify-center">
                <ShoppingBag size={32} className="text-primary" />
              </div>
              <div className="space-y-2">
                <p className="font-display font-semibold text-primary text-xl">Tu bolsa está vacía</p>
                <p className="text-sm text-on-surface-variant">Explora la colección y elige tu próximo aroma.</p>
              </div>
              <button
                onClick={toggleCart}
                className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline mt-2"
              >
                Explorar catálogo <ArrowRight size={14} />
              </button>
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
                      className="object-cover"
                      unoptimized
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
                        <X size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center bg-surface-dim rounded-full border border-outline-variant overflow-hidden">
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
                      <p className="font-display font-bold text-primary text-base">
                        ${(item.price * item.quantity).toLocaleString('es-CO')}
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
                <span>Subtotal</span>
                <span>${cartTotal().toLocaleString('es-CO')}</span>
              </div>
              <div className="flex justify-between text-sm text-on-surface-variant">
                <span>Envío</span>
                <span className="text-primary font-medium">Calculado en checkout</span>
              </div>
              <div className="flex justify-between font-display font-bold text-xl text-primary border-t border-outline-variant pt-3 mt-1">
                <span>Total</span>
                <span>${cartTotal().toLocaleString('es-CO')}</span>
              </div>
            </div>

            <a
              href="/checkout"
              onClick={toggleCart}
              className="flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Finalizar compra
              <ArrowRight size={18} />
            </a>

            <button
              onClick={toggleCart}
              className="min-h-11 w-full text-center text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              Seguir comprando
            </button>
          </div>
        )}
      </div>
    </>
  )
}
