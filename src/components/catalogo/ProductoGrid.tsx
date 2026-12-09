import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { CatalogoProducto } from '@/lib/catalogo.types'

type ProductoGridProps = {
  productos: CatalogoProducto[]
}

export function ProductoGrid({ productos }: ProductoGridProps) {
  if (!productos.length) return null

  return (
    <section
      id="coleccion"
      aria-labelledby="catalogo-otros-title"
      className="mx-auto max-w-5xl scroll-mt-20 px-3 py-7 sm:px-6 sm:py-10"
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-xs italic text-secondary sm:text-sm">
            Del laboratorio a tu casa
          </p>
          <h2
            id="catalogo-otros-title"
            className="mt-0.5 font-display text-[1.45rem] font-normal leading-tight text-primary sm:text-[1.95rem]"
          >
            Otros aromas de la <em className="italic">colección</em>
          </h2>
        </div>

        <Link
          href="/tienda"
          className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline hover:underline-offset-4 sm:inline-flex"
        >
          Ver toda la tienda
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {/* Cuadrícula compacta: 3 columnas en celular, 4 en tablet y 5 en escritorio */}
      <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
        {productos.map((producto) => {
          const hasPrice = producto.precio > 0
          return (
            <article
              key={producto.id}
              className="cat-card group flex flex-col overflow-hidden rounded-xl border border-outline-variant/80 bg-surface"
            >
              <Link
                href={`/tienda/${producto.slug}`}
                className="flex flex-1 flex-col"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#edf1ea]">
                  <Image
                    src={producto.imagen}
                    alt={producto.nombre}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 32vw, (max-width: 1024px) 24vw, 19vw"
                    className="object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transform-none sm:p-3"
                  />
                </div>

                <div className="flex flex-1 flex-col p-2 sm:p-2.5">
                  <h3 className="line-clamp-2 font-display text-[12px] font-normal leading-snug text-primary sm:text-[13.5px]">
                    {producto.nombre}
                  </h3>

                  <div className="mt-auto flex items-center justify-between gap-1 pt-1.5">
                    <span className="truncate text-[11px] font-semibold tabular-nums text-secondary sm:text-xs">
                      {hasPrice
                        ? `$${producto.precio.toLocaleString('es-CO')}`
                        : 'Ver'}
                    </span>
                    <ArrowRight
                      size={12}
                      aria-hidden="true"
                      className="shrink-0 text-primary transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                    />
                  </div>
                </div>
              </Link>
            </article>
          )
        })}
      </div>

      <div className="mt-6 flex justify-center sm:hidden">
        <Link
          href="/tienda"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-container"
        >
          Explorar toda la tienda
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
