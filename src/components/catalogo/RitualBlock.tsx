import Image from 'next/image'
import type { CatalogoRitual } from '@/lib/catalogo.types'

type RitualBlockProps = {
  ritual: CatalogoRitual
  productName: string
}

export function RitualBlock({ ritual, productName }: RitualBlockProps) {
  return (
    <div className="mt-4 rounded-xl border border-outline-variant/70 border-l-[3px] border-l-secondary bg-[#f4efe4] p-3.5 sm:p-4">
      <div className="flex items-start gap-3">
        {ritual.imagen && (
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#e2e9df] sm:h-24 sm:w-24">
            <Image
              src={ritual.imagen}
              alt={`Ritual ${ritual.titulo} con ${productName}`}
              fill
              loading="lazy"
              sizes="(max-width: 640px) 80px, 96px"
              className="object-cover"
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-secondary">Ritual sugerido</p>
          <h4 className="mt-0.5 font-display text-base italic leading-snug text-primary sm:text-lg">
            {ritual.titulo}
          </h4>
          <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-on-surface-variant">
            {ritual.texto}
          </p>
        </div>
      </div>
    </div>
  )
}
