'use client'

import { useSearchParams } from 'next/navigation'
import { ProductCard } from '@/components/ProductCard'
import { useState } from 'react'

type Product = {
  id: string
  name: string
  slug: string
  price: number
  images: string[] | null
  short_description: string | null
  categories: { name: string } | null
}

type Category = { id: string; name: string; slug: string }

export function TiendaClient({
  products,
  categories,
}: {
  products: Product[]
  categories: Category[]
}) {
  const searchParams = useSearchParams()
  const categoria = searchParams.get('categoria')
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('featured')

  const byCategory = categoria
    ? products.filter((p) => p.categories?.name?.toLowerCase() === categoria.toLowerCase())
    : products
  const filtered = byCategory.filter((p) => `${p.name} ${p.short_description ?? ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())).sort((a, b) => order === 'price-asc' ? a.price - b.price : order === 'price-desc' ? b.price - a.price : a.name.localeCompare(b.name, 'es'))

  return (
    <>
      <div className="mb-7 grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block text-sm font-medium text-primary">Buscar en la colección<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre o aroma" className="mt-2 min-h-12 w-full border border-outline bg-background px-4 text-on-surface placeholder:text-on-surface-variant focus-visible:outline-2 focus-visible:outline-primary" /></label>
        <label className="block text-sm font-medium text-primary">Ordenar<select value={order} onChange={(event) => setOrder(event.target.value)} className="mt-2 min-h-12 w-full border border-outline bg-background px-4 text-on-surface sm:min-w-48"><option value="featured">Nombre</option><option value="price-asc">Menor precio</option><option value="price-desc">Mayor precio</option></select></label>
      </div>
      <div className="mb-12 flex flex-wrap gap-2" aria-label="Filtrar productos por categoría">
        <a
          href="/tienda"
          className={
            'inline-flex min-h-11 items-center border px-5 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
            (!categoria
              ? 'border-primary bg-primary text-white'
              : 'border-outline bg-transparent text-primary hover:bg-primary-fixed')
          }
        >
          Todo
        </a>
        {categories.map((cat) => (
          <a
            key={cat.id}
            href={'/tienda?categoria=' + cat.name}
            className={
              'inline-flex min-h-11 items-center border px-5 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
              (categoria?.toLowerCase() === cat.name.toLowerCase()
                ? 'border-primary bg-primary text-white'
                : 'border-outline bg-transparent text-primary hover:bg-primary-fixed')
            }
          >
            {cat.name}
          </a>
        ))}
      </div>

      <p className="mb-6 text-sm text-on-surface-variant" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'producto' : 'productos'}</p>
      {filtered.length === 0 ? (
        <div className="py-24">
          <p className="font-display text-3xl italic text-primary">
            No encontramos productos con esos filtros.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </>
  )
}
