import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'

const ecosystemItems = [
  {
    name: 'Natuaroma',
    subtitle: 'Herbolaria y tienda',
    description: 'Conoce nuestra historia en Salento, los ingredientes y toda la colección botánica.',
    href: '/',
    external: false,
    cta: 'Ir a Natuaroma',
  },
  {
    name: APP_NAME,
    subtitle: 'Bienestar cotidiano',
    description: 'Tu pausa empieza aquí: respiraciones breves, hábitos y rituales guiados con tus aromas.',
    href: '/app',
    external: false,
    cta: `Descubrir ${APP_NAME}`,
  },
  {
    name: 'Nubaria',
    subtitle: 'Naturaleza y descanso',
    description: 'Una experiencia de pausa y conexión entre el bosque de niebla del Quindío.',
    href: 'https://nubaria.natuaroma.shop',
    external: true,
    cta: 'Visitar Nubaria',
  },
] as const

export function HoldingLinks() {
  return (
    <section
      aria-labelledby="catalogo-ecosistema-title"
      className="cat-dark-surface mx-auto max-w-5xl px-4 pb-14 pt-6 sm:px-6 sm:pb-20"
    >
      <div className="rounded-3xl bg-[#223426] p-5 text-[#f6f3ee] sm:p-9">
        <p className="font-display text-sm italic text-[#e1c385]">
          Un mismo origen en la montaña
        </p>
        <h2
          id="catalogo-ecosistema-title"
          className="mt-1.5 font-display text-[1.75rem] font-normal leading-tight text-white sm:text-[2.25rem]"
        >
          Sigue explorando nuestro <em className="italic text-[#d2e8d2]">universo</em>
        </h2>

        <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
          {ecosystemItems.map((item) => {
            const cardClasses =
              'group flex flex-col rounded-2xl border border-white/15 bg-white/[0.06] p-4 transition-colors hover:border-[#e1c385]/60 hover:bg-white/[0.11]'

            const inner = (
              <>
                <span className="text-xs text-[#d2e8d2]">{item.subtitle}</span>
                <span className="mt-1 font-display text-xl text-white">
                  {item.name}
                </span>
                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[#dbe4da]">
                  {item.description}
                </p>
                <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#fedf9e]">
                  {item.cta}
                  {item.external ? (
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  ) : (
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  )}
                </span>
              </>
            )

            return item.external ? (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cardClasses}
              >
                {inner}
              </a>
            ) : (
              <Link key={item.name} href={item.href} className={cardClasses}>
                {inner}
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
