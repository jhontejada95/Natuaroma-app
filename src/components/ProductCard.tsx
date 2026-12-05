'use client'

import Image from 'next/image'
import { useCartStore } from '@/lib/store/cartStore'
import { useState } from 'react'
import { getProductImage } from '@/lib/productImages'
import { safeProductDescription } from '@/lib/productCopy'


type ProductCardProps = {
  product: {
    id: string
    name: string
    price: number
    slug: string
    short_description?: string | null
    categories: { name: string } | null
    images: string[] | null
  }
  index?: number
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const [phase, setPhase] = useState<'idle' | 'loading' | 'added'>('idle')
  const imageUrl = getProductImage(product.images, product.slug + ' ' + product.name)
  function handleAddToCart() {
    addItem({ id: product.id, name: product.name, price: product.price, image_url: imageUrl })
    setPhase('loading')
    setTimeout(() => setPhase('added'), 260)
    setTimeout(() => setPhase('idle'), 1600)
  }

  return (
    <article className="store-product-card group flex h-full flex-col border border-outline-variant/70 bg-surface-container-low p-3 sm:p-4" data-reveal="pending">
      <a href={'/productos/' + product.slug} className="block focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4">
      <div className="store-product-image overflow-hidden bg-[#e8e4dc] aspect-[4/5] relative">
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-[1.035] transition-transform duration-500 ease-out motion-reduce:transform-none"
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
        />
      </div>

      {/* Info */}
      <div className="px-2 pt-5">
        <p className="mb-2 text-xs font-medium text-on-surface-variant">{product.categories?.name ?? 'Natuaroma'}</p>
        <h3 className="font-display text-xl leading-snug text-primary sm:text-2xl">{product.name}</h3>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-on-surface-variant">
          {safeProductDescription(product.name)}
        </p>

      <p className="mt-4 text-sm font-semibold text-primary">${product.price.toLocaleString('es-CO')} COP</p>
      </div>
      </a>
      <button
        onClick={handleAddToCart}
        disabled={phase === 'loading'}
        aria-live="polite"
        className={'store-liquid-button mt-auto flex min-h-11 w-full items-center justify-center gap-2 border border-primary px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
          (phase === 'added'
            ? 'bg-primary-fixed text-primary'
            : 'bg-primary text-white hover:bg-primary-container')}
      >
        {phase === 'loading' ? <span className="store-loader" aria-label="Agregando a la bolsa" /> : phase === 'added' ? 'Agregado a la bolsa' : 'Agregar a la bolsa'}
      </button>
    </article>
  )
}
