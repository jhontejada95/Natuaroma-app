'use client'

import Image from 'next/image'
import { ChevronRight } from 'lucide-react'
import type { CatalogoProducto } from '@/lib/catalogo.types'
import { Reveal } from './Reveal'

type DestacadoCardProps = {
  producto: CatalogoProducto
  index: number
  onSelect: (producto: CatalogoProducto, trigger: HTMLButtonElement) => void
}

const SURFACE_TONES = [
  'bg-[#ebf0e8]',
  'bg-[#f2ede3]',
  'bg-[#e8efe7]',
] as const

export function DestacadoCard({ producto, index, onSelect }: DestacadoCardProps) {
  const tone = SURFACE_TONES[index % SURFACE_TONES.length]
  const isPriority = index < 2

  return (
    <Reveal delay={index * 80} className="h-full">
    <article className="h-full">
      <button
        type="button"
        onClick={(event) => onSelect(producto, event.currentTarget)}
        aria-haspopup="dialog"
        aria-label={`Ver detalles y ritual de ${producto.nombre}`}
        className="cat-card group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface text-left shadow-[0_6px_20px_rgba(34,52,38,0.05)]"
      >
        {/* Foto grande protagonista */}
        <div className={`relative aspect-square w-full overflow-hidden ${tone}`}>
          <Image
            src={producto.imagen}
            alt={producto.nombre}
            fill
            priority={isPriority}
            loading={isPriority ? undefined : 'lazy'}
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 320px"
            className="object-contain p-2.5 transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transform-none sm:p-4"
          />
        </div>

        {/* Nombre + indicador sutil */}
        <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
          <h3 className="line-clamp-2 font-display text-[14.5px] font-normal leading-snug text-primary sm:text-[17px]">
            {producto.nombre}
          </h3>

          <span className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-secondary sm:text-xs">
            <span>Toca para ver</span>
            <ChevronRight
              size={13}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
            />
          </span>
        </div>
      </button>
    </article>
    </Reveal>
  )
}
