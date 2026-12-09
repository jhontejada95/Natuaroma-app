import Image from 'next/image'

const storyPillars = [
  {
    titulo: 'La montaña y los cultivos',
    texto:
      'Crecemos rodeados de cafetales en terraza, niebla andina y palmas de cera. Cada planta se cosecha respetando los ritmos del clima en la cordillera del Quindío.',
  },
  {
    titulo: 'El laboratorio al vapor',
    texto:
      'En la Finca San Pedro, vereda San Juan de Salento, destilamos al vapor desde 1991 sin solventes químicos para conservar el perfil limpio de cada hoja y flor.',
  },
  {
    titulo: 'Paisaje Cultural Cafetero',
    texto:
      'Nuestra casa de balcón en madera y nuestros oficios son parte viva de este territorio. Al terminar cada lote, la biomasa vegetal regresa a la tierra.',
  },
]

export function SalentoStory() {
  return (
    <section
      id="origen"
      aria-labelledby="catalogo-salento-title"
      className="mx-auto max-w-5xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="relative overflow-hidden rounded-3xl border border-outline-variant/80 bg-[#f2efe7] p-5 sm:p-9">
        {/* Rama de romero decorativa */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 top-4 h-36 w-24 opacity-20 sm:h-44 sm:w-28"
        >
          <Image
            src="/catalogo/ass/planta-romero.svg"
            alt=""
            width={120}
            height={200}
            unoptimized
            className="h-full w-full object-contain"
          />
        </div>

        <div className="relative z-10 grid gap-6 md:grid-cols-[1.05fr_0.95fr] md:items-center">
          <div>
            <p className="font-display text-sm italic text-secondary">
              Nuestro origen · Paisaje Cultural Cafetero
            </p>
            <h2
              id="catalogo-salento-title"
              className="mt-1.5 font-display text-[1.9rem] font-normal leading-[1.12] text-primary sm:text-[2.45rem]"
            >
              Hecho entre cafetales, laboratorios y <em className="italic">casas de balcón.</em>
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-on-surface-variant sm:text-[15px]">
              Lo que hoy tienes en tus manos nace en Salento, Quindío: más de tres décadas observando las plantas de nuestra montaña y transformándolas en aromas para el día a día.
            </p>
          </div>

          {/* Composición editorial de la casa típica de Salento */}
          <figure className="m-0 overflow-hidden rounded-2xl border border-outline-variant/70 bg-background/85 p-3">
            <Image
              src="/catalogo/ass/casa-salento-balcon.svg"
              alt="Ilustración de una casa cafetera típica de Salento con balcón en madera"
              width={360}
              height={260}
              unoptimized
              className="mx-auto h-auto w-full max-w-[320px]"
            />
            <figcaption className="mt-1 text-center text-xs text-on-surface-variant">
              Salento, Quindío · Arquitectura y oficio campesino de montaña
            </figcaption>
          </figure>
        </div>

        {/* Tres pilares narrativos cortos para lectura rápida en móvil */}
        <div className="relative z-10 mt-6 grid gap-3.5 sm:grid-cols-3">
          {storyPillars.map((item) => (
            <div
              key={item.titulo}
              className="rounded-2xl border border-outline-variant/70 bg-background/90 p-4"
            >
              <h3 className="font-display text-base font-semibold text-primary">
                {item.titulo}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-on-surface-variant">
                {item.texto}
              </p>
            </div>
          ))}
        </div>

        {/* Banda ilustrativa inferior: terrazas de cafetal + sello PCC */}
        <div className="relative z-10 mt-6 grid items-center gap-4 border-t border-outline-variant/70 pt-5 sm:grid-cols-[1fr_auto]">
          <div className="overflow-hidden rounded-xl bg-background/70 p-2">
            <Image
              src="/catalogo/ass/cafetal-terrazas.svg"
              alt="Terrazas de cafetal y cultivos en ladera del Quindío"
              width={420}
              height={220}
              unoptimized
              className="mx-auto h-28 w-full object-contain sm:h-32"
            />
          </div>
          <div className="flex items-center justify-center gap-3 sm:flex-col sm:px-3">
            <Image
              src="/catalogo/ass/sello-salento-pcc.svg"
              alt="Sello Salento, Quindío · Paisaje Cultural Cafetero"
              width={86}
              height={86}
              unoptimized
              className="h-20 w-20 shrink-0"
            />
            <p className="max-w-[20ch] text-xs leading-relaxed text-on-surface-variant sm:text-center">
              Destilado en Salento, Quindío · Negocio Verde registrado desde 2017.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
