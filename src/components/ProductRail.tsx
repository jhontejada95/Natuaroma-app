'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ProductCard } from './ProductCard'
import type { StoreProduct } from '@/lib/storePreview'

export function ProductRail({ products }: { products: StoreProduct[] }) {
  const rail = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  useEffect(() => {
    const node = rail.current
    if (!node) return
    const update = () => { setAtStart(node.scrollLeft <= 2); setAtEnd(node.scrollLeft + node.clientWidth >= node.scrollWidth - 2) }
    update()
    node.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update); observer.observe(node)
    return () => { node.removeEventListener('scroll', update); observer.disconnect() }
  }, [products])
  const move = (direction: number) => rail.current?.scrollBy({ left: direction * (rail.current.querySelector('article')?.getBoundingClientRect().width ?? 300) + direction * 16, behavior: 'smooth' })
  return <div className="nat-rail-wrap">
    <button type="button" className="nat-rail-arrow nat-rail-prev" aria-label="Productos anteriores" disabled={atStart} onClick={() => move(-1)}><ChevronLeft size={18} /></button>
    <div ref={rail} className="store-horizontal" aria-label="Productos destacados">{products.map(product => <ProductCard key={product.id} product={product} />)}</div>
    <button type="button" className="nat-rail-arrow nat-rail-next" aria-label="Más productos" disabled={atEnd} onClick={() => move(1)}><ChevronRight size={18} /></button>
  </div>
}
