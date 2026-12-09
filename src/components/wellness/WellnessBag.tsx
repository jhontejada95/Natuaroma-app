'use client'
import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { useCartStore } from '@/lib/store/cartStore'
import { BalariaIcon } from '@/components/balaria/BalariaIcon'
import { getProductImage, PRODUCT_PLACEHOLDER } from '@/lib/productImages'

const emptySubscribe = () => () => {}

function resolveBagImage(imageUrl: string | undefined, name: string): string {
  const local = getProductImage(imageUrl ? [imageUrl] : null, name)
  if (local !== PRODUCT_PLACEHOLDER) return local
  if (imageUrl && (imageUrl.startsWith('https://') || imageUrl.startsWith('/'))) return imageUrl
  return PRODUCT_PLACEHOLDER
}

export function WellnessBag({ benefitEnabled = false }: { benefitEnabled?: boolean }) {
  const ready = useSyncExternalStore(emptySubscribe, () => true, () => false)
  const { items, updateQuantity, removeItem, cartTotal } = useCartStore()
  if (!ready || !items.length) {
    return (
      <section className="wellness-card wellness-empty">
        <BalariaIcon name="bolsa" size={40} />
        <h2>Tu bolsa está esperando</h2>
        <p>Explora el catálogo de Natuaroma dentro de Balaria y agrega tus productos para continuar.</p>
        <div className="wellness-actions-row">
          <Link className="wellness-button" href="/wellness/catalogo">Explorar catálogo</Link>
          <Link className="wellness-button wellness-button-secondary" href="/wellness/productos">Ver Mis productos</Link>
        </div>
      </section>
    )
  }
  const pesos = (n: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)
  const subtotal = cartTotal()
  return (
    <div className="wellness-bag-layout">
      <div className="wellness-list">
        {items.map(item => (
          <section className="wellness-bag-item" key={item.id}>
            <div className="wellness-thumb-frame">
              <img
                src={resolveBagImage(item.image_url, item.name)}
                alt={item.name}
                onError={event => {
                  if (!event.currentTarget.src.endsWith(PRODUCT_PLACEHOLDER)) {
                    event.currentTarget.src = PRODUCT_PLACEHOLDER
                  }
                }}
              />
            </div>
            <div className="wellness-bag-info">
              <strong>{item.name}</strong>
              <small>{pesos(item.price)} c/u · Subtotal: {pesos(item.price * item.quantity)}</small>
              <div className="wellness-bag-controls">
                <span className="wellness-quantity">
                  <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={'Quitar uno de ' + item.name}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={'Agregar uno de ' + item.name}>+</button>
                </span>
                <button type="button" className="wellness-remove" onClick={() => removeItem(item.id)} aria-label={'Quitar ' + item.name}>Quitar</button>
              </div>
            </div>
          </section>
        ))}
      </div>
      <section className="wellness-card wellness-bag-summary">
        <div className="wellness-bag-total">
          <span>Subtotal estimado</span>
          <strong>{pesos(subtotal)}</strong>
        </div>
        <p>{benefitEnabled ? 'El envío y tu beneficio de cliente se calculan al continuar con la compra.' : 'El envío se calcula al continuar con la compra.'}</p>
        <div className="wellness-actions-row">
          <Link className="wellness-button" href="/wellness/compra">Continuar a compra</Link>
          <Link className="wellness-button wellness-button-secondary" href="/wellness/catalogo">Seguir en el catálogo</Link>
        </div>
      </section>
    </div>
  )
}
