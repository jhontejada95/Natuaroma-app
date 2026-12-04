'use client'

import Image from 'next/image'
import { useCartStore } from '@/lib/store/cartStore'
import { useState } from 'react'
import { getProductImage } from '@/lib/productImages'


const CARD_SHAPES = ['organic-pebble', 'organic-pebble-alt', 'organic-card-1']
const CARD_BG = [
  'bg-surface-container-low',
  'bg-surface-variant',
  'bg-primary-fixed-dim/30',
  'bg-surface-container-highest',
]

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

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const [added, setAdded] = useState(false)
  const imageUrl = getProductImage(product.images)
  const shape = CARD_SHAPES[index % CARD_SHAPES.length]
  const bg = CARD_BG[index % CARD_BG.length]

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    addItem({ id: product.id, name: product.name, price: product.price, image_url: imageUrl })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <a
      href={'/productos/' + product.slug}
      className={'group block ' + bg + ' ' + shape + ' p-6 transition-all duration-500 hover:product-shadow hover:-translate-y-2 relative overflow-hidden'}
    >
      {/* Product image with organic mask */}
      <div className="organic-pebble-img overflow-hidden mb-6 bg-surface-dim aspect-[4/5] relative">
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          unoptimized
        />
      </div>

      {/* Info */}
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-display text-xl text-primary leading-tight">{product.name}</h3>
        <span className="font-body text-sm text-on-surface-variant mt-1 ml-2 flex-shrink-0">
          ${product.price.toLocaleString('es-CO')}
        </span>
      </div>

      {product.short_description && (
        <p className="font-body text-sm text-on-surface-variant mb-5 line-clamp-2 leading-relaxed">
          {product.short_description}
        </p>
      )}

      {product.categories?.name && (
        <p className="font-body text-[10px] uppercase tracking-widest text-outline mb-4">
          {product.categories.name}
        </p>
      )}

      <button
        onClick={handleAddToCart}
        className={'w-full py-3 rounded-full font-body text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 ' +
          (added
            ? 'bg-primary-fixed text-primary'
            : 'bg-secondary-fixed text-on-secondary-fixed hover:bg-secondary hover:text-on-secondary')}
      >
        {added ? 'Agregado!' : 'Agregar al ritual'}
      </button>
    </a>
  )
}
