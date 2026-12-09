import Image from 'next/image'
import { CountUp } from './CountUp'
import { Reveal } from './Reveal'

// Fotos reales de la reserva PANABÍ (Salento, Quindío)
const FOTOS = [
  { src: '/catalogo/finca/reserva-020.webp', alt: 'Manos sosteniendo una planta aromática de la reserva' },
  { src: '/catalogo/finca/reserva-024.webp', alt: 'Bromelia de frutos rojos junto a un tronco' },
  { src: '/catalogo/finca/reserva-035.webp', alt: 'Visitante fotografiando la biodiversidad de la reserva' },
  { src: '/catalogo/finca/reserva-044.webp', alt: 'Hierba silvestre entre los dedos' },
  { src: '/catalogo/finca/reserva-046.webp', alt: 'Planta aromática de monte recién recogida' },
  { src: '/catalogo/finca/reserva-050.webp', alt: 'Recorrido por el sendero de la reserva entre flores moradas' },
  { src: '/catalogo/finca/reserva-064.webp', alt: 'Pequeña flor amarilla silvestre' },
  { src: '/catalogo/finca/reserva-091.webp', alt: 'Mano recogiendo un brote de monte' },
  { src: '/catalogo/finca/reserva-103.webp', alt: 'Hoja de helecho arbóreo' },
  { src: '/catalogo/finca/reserva-105.webp', alt: 'Musgo y helechos sobre un tronco' },
  { src: '/catalogo/finca/reserva-115.webp', alt: 'Moras silvestres en la mano' },
  { src: '/catalogo/finca/reserva-118.webp', alt: 'Orquídea blanca de la reserva' },
  { src: '/catalogo/finca/reserva-119.webp', alt: 'Orquídeas amarillas' },
]

const STATS = [
  { to: 20, suffix: '', etiqueta: 'hectáreas de reserva' },
  { to: 190, suffix: '', etiqueta: 'árboles majestuosos' },
  { to: 30, prefix: '+', suffix: '', etiqueta: 'años destilando al vapor' },
  { to: 2017, suffix: '', etiqueta: 'Negocio Verde registrado' },
]

const PILARES = [
  {
    titulo: 'La montaña y los cultivos',
    texto: 'Cafetales en terraza, niebla andina y palmas de cera. Cada planta se cosecha respetando los ritmos del clima en la cordillera del Quindío.',
  },
  {
    titulo: 'El laboratorio al vapor',
    texto: 'En la Finca San Pedro, vereda San Juan de Salento, destilamos al vapor sin solventes químicos para conservar el perfil limpio de cada hoja y flor.',
  },
  {
    titulo: 'Paisaje Cultural Cafetero',
    texto: 'Esta tierra empezó como finca cafetera. Hoy cuidamos el bosque y el agua, y al terminar cada lote la biomasa vegetal regresa al suelo.',
  },
]

export function SalentoStory() {
  return (
    <section
      id="origen"
      aria-labelledby="catalogo-salento-title"
      className="cat-story relative scroll-mt-16 overflow-hidden text-[#f3efe4]"
    >
      {/* Fondo: montaña con niebla y palmas, muy suaves */}
      <div aria-hidden="true" className="cat-story-bg">
        <Image src="/catalogo/ass/montana-cafetera-neblina.svg" alt="" width={900} height={360} unoptimized className="cat-story-mont" />
        <Image src="/catalogo/ass/palma-de-cera.svg" alt="" width={220} height={520} unoptimized className="cat-story-palma cat-story-palma-a" />
        <Image src="/catalogo/ass/palma-de-cera.svg" alt="" width={220} height={520} unoptimized className="cat-story-palma cat-story-palma-b" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16">
        <Reveal>
          <p className="font-display text-sm italic text-[#fedf9e]">Nuestro origen · Paisaje Cultural Cafetero</p>
          <h2 id="catalogo-salento-title" className="mt-1.5 max-w-2xl font-display text-[2rem] font-normal leading-[1.1] sm:text-[2.8rem]">
            Hecho entre cafetales, laboratorios y <em className="italic text-[#fedf9e]">casas de balcón.</em>
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#dfe6da]">
            Lo que tienes en tus manos nace en Salento, Quindío, junto a PANABÍ: nuestra reserva ecológica de 20 hectáreas
            donde orquídeas, árboles y agua trabajan en armonía.
          </p>
        </Reveal>

        {/* Cifras que suben al entrar en pantalla */}
        <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.etiqueta} delay={i * 90}>
              <div className="cat-stat rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-sm">
                <dt className="sr-only">{s.etiqueta}</dt>
                <dd className="m-0">
                  <span className="block font-display text-[2.1rem] leading-none text-[#fedf9e] sm:text-[2.6rem]">
                    <CountUp to={s.to} prefix={s.prefix} suffix={s.suffix} />
                  </span>
                  <span className="mt-1.5 block text-xs leading-snug text-[#dfe6da]">{s.etiqueta}</span>
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>

      {/* Franja de fotos reales de la reserva que se desliza sola (pausa al pasar el cursor) */}
      <div className="cat-strip relative z-10" role="region" aria-label="Fotos de la reserva PANABÍ en Salento">
        <ul className="cat-strip-track">
          {[...FOTOS, ...FOTOS].map((f, i) => (
            <li key={i} className="cat-strip-item" aria-hidden={i >= FOTOS.length ? true : undefined}>
              <Image src={f.src} alt={i >= FOTOS.length ? '' : f.alt} width={560} height={245} loading="lazy" sizes="(max-width: 640px) 70vw, 380px" className="h-full w-full object-cover" />
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-14 pt-8 sm:px-6 sm:pb-20">
        <div className="grid gap-3.5 sm:grid-cols-3">
          {PILARES.map((item, i) => (
            <Reveal key={item.titulo} delay={i * 110}>
              <div className="cat-pilar h-full rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm">
                <h3 className="font-display text-lg text-[#fedf9e]">{item.titulo}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#e6ebe1]">{item.texto}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={150}>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-5">
            <Image src="/catalogo/ass/sello-salento-pcc.svg" alt="Sello Salento, Quindío · Paisaje Cultural Cafetero" width={86} height={86} unoptimized className="cat-sello h-20 w-20 shrink-0" />
            <p className="max-w-[34ch] text-xs leading-relaxed text-[#cfd8ca] sm:text-left">
              Destilado en Salento, Quindío. Negocio Verde registrado desde 2017. Fotografías de la reserva PANABÍ.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
