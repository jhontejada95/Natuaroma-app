'use client'

import { useSearchParams } from 'next/navigation'
import { ProductCard } from '@/components/ProductCard'
import { useEffect, useState } from 'react'
import { LayoutGrid, List } from 'lucide-react'
import hooks from '@/lib/storeHooks.json'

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

const VIEW_STORAGE_KEY = 'natuaroma_tienda_mobile_view'

export function TiendaClient({
  products,
  categories,
}: {
  products: Product[]
  categories: Category[]
}) {
  const searchParams = useSearchParams()
  const categoria = searchParams.get('categoria')
  const previewSuffix = searchParams.get('vista') === 'diseno' ? 'vista=diseno' : ''
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('featured')
  const [mobileView, setMobileView] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_STORAGE_KEY)
      if (saved === 'list' || saved === 'grid') {
        setMobileView(saved)
      }
    } catch {
      // Sin acceso a localStorage (navegación privada o restricciones)
    }
  }, [])

  const selectMobileView = (next: 'grid' | 'list') => {
    setMobileView(next)
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  const byCategory = categoria
    ? products.filter((p) => p.categories?.name?.toLowerCase() === categoria.toLowerCase())
    : products
  const filtered = byCategory
    .filter((p) =>
      `${p.name} ${p.short_description ?? ''}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .includes(query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())
    )
    .sort((a, b) =>
      order === 'price-asc'
        ? a.price - b.price
        : order === 'price-desc'
        ? b.price - a.price
        : a.name.localeCompare(b.name, 'es')
    )

  return (
    <>
      <div id="coleccion" className="nat-shop-tools mb-7 grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block text-sm font-medium text-primary">
          Buscar en la colección
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nombre o aroma"
            className="mt-2 min-h-12 w-full border border-outline bg-background px-4 text-on-surface placeholder:text-on-surface-variant focus-visible:outline-2 focus-visible:outline-primary"
          />
        </label>
        <label className="block text-sm font-medium text-primary">
          Ordenar
          <select
            value={order}
            onChange={(event) => setOrder(event.target.value)}
            className="mt-2 min-h-12 w-full border border-outline bg-background px-4 text-on-surface sm:min-w-48"
          >
            <option value="featured">Nombre</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
          </select>
        </label>
      </div>
      <div className="nat-shop-filters mb-12 flex flex-wrap gap-2" aria-label="Filtrar productos por categoría">
        <a
          href={previewSuffix ? '/tienda?' + previewSuffix : '/tienda'}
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
            href={'/tienda?categoria=' + encodeURIComponent(cat.name) + (previewSuffix ? '&' + previewSuffix : '')}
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

      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-sm text-on-surface-variant" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'producto' : 'productos'}
        </p>

        {/* Selector lista / cuadrícula compacta: SOLO móvil */}
        <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-1 sm:hidden" role="group" aria-label="Cambiar vista del catálogo">
          <button
            type="button"
            onClick={() => selectMobileView('grid')}
            aria-pressed={mobileView === 'grid'}
            aria-label="Vista cuadrícula compacta"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              mobileView === 'grid'
                ? 'bg-primary text-white'
                : 'text-primary hover:bg-surface-container'
            }`}
          >
            <LayoutGrid size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => selectMobileView('list')}
            aria-pressed={mobileView === 'list'}
            aria-label="Vista lista"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              mobileView === 'list'
                ? 'bg-primary text-white'
                : 'text-primary hover:bg-surface-container'
            }`}
          >
            <List size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-24">
          <p className="font-display text-3xl italic text-primary">
            {query ? `No encontramos «${query}» por aquí` : hooks.microcopys_tienda.estados_vacios.categoria_vacia.titulo}
          </p>
          <p className="mt-4 max-w-xl text-on-surface-variant">
            {query
              ? hooks.microcopys_tienda.estados_vacios.busqueda_sin_resultados.descripcion
              : hooks.microcopys_tienda.estados_vacios.categoria_vacia.descripcion}
          </p>
          <a href="/tienda" className="nat-btn-secondary mt-6">
            Ver todos los productos
          </a>
        </div>
      ) : (
        <div
          className={
            mobileView === 'list'
              ? 'nat-shop-list-mobile grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3'
              : 'nat-shop-grid-compact grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3'
          }
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  )
}
