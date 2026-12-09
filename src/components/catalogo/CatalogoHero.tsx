import Image from 'next/image'

export function CatalogoHero() {
  return (
    <section
      aria-labelledby="catalogo-hero-title"
      className="cat-hero-strip border-b border-outline-variant/60"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
        <div className="min-w-0">
          <h1
            id="catalogo-hero-title"
            className="font-display text-[1.25rem] font-normal leading-tight tracking-[-0.015em] text-primary sm:text-[1.6rem]"
          >
            Natuaroma <em className="italic text-primary-container">Catálogo</em>
          </h1>
          <p className="mt-0.5 text-xs text-secondary sm:text-[13px]">
            Destilado al vapor en Salento, Quindío
          </p>
        </div>

        <a
          href="#origen"
          aria-label="Conocer nuestro origen en Salento, Quindío"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-outline-variant/70 bg-background/85 px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:border-primary hover:bg-primary-light"
        >
          <Image
            src="/catalogo/ass/sello-salento-pcc.svg"
            alt=""
            width={28}
            height={28}
            unoptimized
            loading="lazy"
            className="h-7 w-7 shrink-0"
          />
          <span className="hidden sm:inline">Salento · Desde 1991</span>
        </a>
      </div>
    </section>
  )
}
