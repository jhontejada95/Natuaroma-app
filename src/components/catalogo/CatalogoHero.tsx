import Image from 'next/image'

export function CatalogoHero() {
  return (
    <section aria-labelledby="catalogo-hero-title" className="cat-hero-dark">
      <div className="cat-hero-glow" aria-hidden="true" />
      <Image
        src="/catalogo/ass/palma-de-cera.svg"
        alt=""
        aria-hidden="true"
        width={120}
        height={280}
        unoptimized
        className="cat-hero-palma"
      />
      <div className="relative z-10 mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h1
            id="catalogo-hero-title"
            className="font-display text-[1.55rem] font-normal leading-tight tracking-[-0.015em] text-[#f6f1e4] sm:text-[2.1rem]"
          >
            Natuaroma <em className="italic text-[#fedf9e]">Catálogo</em>
          </h1>
          <p className="mt-0.5 text-xs text-[#cfd8ca] sm:text-sm">Destilado al vapor en Salento, Quindío</p>
        </div>

        <a
          href="#origen"
          aria-label="Conocer nuestro origen en Salento, Quindío"
          className="cat-hero-chip inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#f6f1e4] backdrop-blur-sm transition-colors hover:bg-white/20"
        >
          <Image src="/catalogo/ass/sello-salento-pcc.svg" alt="" width={28} height={28} unoptimized loading="lazy" className="h-7 w-7 shrink-0" />
          <span className="hidden sm:inline">Nuestro origen</span>
        </a>
      </div>
    </section>
  )
}
