import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { BookOpen, Droplets, Leaf, Wind } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'
import { BalariaIcon } from '@/components/balaria/BalariaIcon'
import { BalariaReveal } from '@/components/balaria/BalariaReveal'
import { BalariaRitualMoments } from '@/components/balaria/BalariaRitualMoments'
import { BalariaBreathingLibrary } from '@/components/balaria/BalariaBreathingLibrary'
import { BalariaHabitsShowcase } from '@/components/balaria/BalariaHabitsShowcase'
import { BalariaParticleField } from '@/components/balaria/BalariaParticleField'
import { BalariaHeroScene } from '@/components/balaria/BalariaHeroScene'
import { BalariaJourney } from '@/components/balaria/BalariaJourney'
import { BalariaPointerMotion } from '@/components/balaria/BalariaPointerMotion'
import { BalariaVideoBanner } from '@/components/balaria/BalariaVideoBanner'

const pageTitle = `${APP_NAME} — Tu pausa empieza aquí | Bienestar por Natuaroma`
const description = `${APP_NAME} es tu espacio personal para cultivar equilibrio y vitalidad a tu ritmo, con respiración guiada, guías de lectura, aromas y descanso.`

export const metadata: Metadata = {
  manifest: '/manifest.webmanifest',
  other: { 'apple-mobile-web-app-capable': 'yes' },
  title: pageTitle,
  description,
  alternates: { canonical: '/app' },
  icons: {
    icon: '/balaria/logos/isotipo-principal.svg',
    apple: '/balaria/pwa/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: APP_NAME,
  },
  openGraph: {
    title: pageTitle,
    description,
    url: '/app',
    siteName: APP_NAME,
    type: 'website',
    locale: 'es_CO',
    images: [
      {
        url: '/app/opengraph-image',
        width: 1200,
        height: 630,
        alt: `${APP_NAME} — Tu pausa empieza aquí`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description,
    images: ['/app/opengraph-image'],
  },
}

const MOBILE_FEATURES = [
  { icon: Droplets, text: 'Tu botica con tus aromas Natuaroma' },
  { icon: BookOpen, text: 'Check-in diario y guías de lectura' },
  { icon: Wind, text: 'Respiración guiada y audios breves' },
  { icon: Leaf, text: 'Recetas, novedades y NUBARIA' },
] as const

const ACCESS_STEPS = [
  {
    number: '01',
    title: 'Compra en web o punto de venta',
    text: 'Tu acceso viene incluido con tus compras en natuaroma.shop. Si compraste en un punto de venta físico, escanea el QR de la tienda.',
  },
  {
    number: '02',
    title: 'Entra con tu correo',
    text: 'Si compraste en la web, entra a Balaria con el mismo correo de tu compra. Si vienes de punto físico, regístrate desde el QR y elige tu contraseña.',
  },
  {
    number: '03',
    title: 'Llévala en tu pantalla',
    text: 'Funciona desde el navegador de tu celular sin ocupar espacio de más. Añádela a tu pantalla de inicio y abre tu pausa en un toque.',
  },
]

const FAQS = [
  {
    question: `¿Cómo obtengo acceso a ${APP_NAME}?`,
    answer: `Tu acceso a ${APP_NAME} viene incluido al comprar en la tienda web de Natuaroma (entras con el mismo correo de tu compra) o al comprar en un punto de venta físico registrándote mediante el QR.`,
  },
  {
    question: 'Ya compré un producto Natuaroma, ¿cómo entro?',
    answer: 'Si compraste en natuaroma.shop, toca «Entrar a Balaria» e ingresa con el mismo correo de tu compra. Si compraste en punto de venta físico, completa tu registro desde el enlace QR.',
  },
  {
    question: '¿Tengo que descargarla desde una tienda de aplicaciones?',
    answer: `No hace falta pasar por tiendas. Puedes abrir ${APP_NAME} desde Safari o Chrome en tu celular y añadirla a la pantalla de inicio en menos de treinta segundos.`,
  },
  {
    question: '¿Qué pasa si dejo de entrar durante varios días?',
    answer: 'Hoy puedes empezar de nuevo. Balaria está pensada para acompañarte con calma y sin culpas: retomas tu ritmo cuando lo sientas bien.',
  },
  {
    question: `¿${APP_NAME} es independiente de Natuaroma y NUBARIA?`,
    answer: `Sí. ${APP_NAME} es una marca propia creada como punto de encuentro cotidiano entre los aromas de Natuaroma en casa y las experiencias sensoriales de NUBARIA at PANABI.`,
  },
]

export default function AppLandingPage() {
  return (
    <div className="app-landing overflow-x-clip bg-[#F6F3EA] text-[#0F2D23]">
      <BalariaPointerMotion />

      {/* 1. HERO MONUMENTAL (pantalla completa en Bosque profundo) */}
      <section
        aria-labelledby="balaria-hero-title"
        className="balaria-dark balaria-grain relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#0F2D23] pb-16 pt-28 text-[#F6F3EA] sm:pb-24 sm:pt-32 lg:pb-20 lg:pt-28"
      >
        <div
          aria-hidden="true"
          className="balaria-mist-float pointer-events-none absolute -right-24 top-10 h-[440px] w-[440px] rounded-full bg-[#7EA681]/22 blur-3xl lg:h-[600px] lg:w-[600px]"
        />
        <div
          aria-hidden="true"
          className="balaria-mist-float pointer-events-none absolute -bottom-28 left-[-10%] h-[360px] w-[360px] rounded-full bg-[#E7D7C6]/14 blur-3xl lg:h-[460px] lg:w-[460px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full max-w-3xl overflow-hidden opacity-[0.07]"
        >
          <Image
            src="/balaria/patrones/petalos.svg"
            alt=""
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 768px"
            className="balaria-ambient-drift object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 inset-x-0 z-0 select-none px-4"
        >
          <Image
            src="/balaria/logos/logotipo-negativo.svg"
            alt=""
            width={1400}
            height={189}
            loading="lazy"
            sizes="(max-width: 1500px) 100vw, 1500px"
            className="mx-auto h-auto w-full max-w-[1500px] opacity-[0.045]"
          />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-6 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-10">
          {/* Columna editorial principal */}
          <div className="max-w-[640px]">
            <h1
              id="balaria-hero-title"
              className="balaria-hero-lead font-display text-[clamp(3.1rem,7.2vw,5.85rem)] font-normal leading-[0.96] tracking-[-0.028em] text-[#F6F3EA]"
            >
              Tu pausa{' '}
              <em className="block font-normal italic text-[#E7D7C6]">
                empieza aquí.
              </em>
            </h1>

            <p className="balaria-hero-support mt-6 max-w-[50ch] text-base leading-[1.75] text-[#DDE8DE] sm:mt-7 sm:text-lg">
              Un espacio personal para volver a ti y cultivar equilibrio y vitalidad a tu ritmo, mediante respiración, guías de lectura, audios y tus productos Natuaroma.
            </p>

            {/* Móvil: un botón principal 'Entrar a Balaria' y dos enlaces pequeños debajo; Escritorio: botones horizontales */}
            <div className="balaria-hero-cta mt-8 sm:mt-9">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/wellness/login"
                  className="app-button w-full bg-[#E7D7C6] font-semibold text-[#0F2D23] hover:bg-[#F6F3EA] sm:w-auto"
                >
                  <span>Entrar a {APP_NAME}</span>
                </Link>
                <Link
                  href="/wellness/demo"
                  className="app-button hidden border border-[#E7D7C6]/60 bg-transparent text-[#F6F3EA] hover:border-[#F6F3EA] hover:bg-white/8 sm:inline-flex"
                >
                  Conocer {APP_NAME}
                </Link>
                <Link
                  href="/registro"
                  className="app-button hidden border border-[#DDE8DE]/40 bg-transparent text-[#F6F3EA] hover:border-[#F6F3EA] hover:bg-white/8 sm:inline-flex"
                >
                  Compra en punto físico (QR)
                </Link>
              </div>

              {/* Enlaces pequeños debajo SOLO en móvil */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[#DDE8DE] sm:hidden">
                <Link
                  href="/wellness/demo"
                  className="inline-flex min-h-10 items-center underline decoration-[#E7D7C6]/65 underline-offset-4 hover:text-[#F6F3EA]"
                >
                  Conocer {APP_NAME}
                </Link>
                <span aria-hidden="true" className="opacity-45">·</span>
                <Link
                  href="/registro"
                  className="inline-flex min-h-10 items-center underline decoration-[#DDE8DE]/55 underline-offset-4 hover:text-[#F6F3EA]"
                >
                  Punto de venta (QR)
                </Link>
              </div>
            </div>

            <div className="balaria-hero-deco mt-10 flex items-center justify-between gap-6 border-t border-[#DDE8DE]/15 pt-6 sm:mt-12 sm:pt-7">
              <p className="max-w-md text-sm leading-6 text-[#C8D8CA]">
                Una pausa serena creada como puente cotidiano entre{' '}
                <Link
                  href="/tienda"
                  className="text-[#F6F3EA] underline decoration-[#7EA681] underline-offset-4 transition-colors hover:text-[#E7D7C6]"
                >
                  Natuaroma
                </Link>{' '}
                y{' '}
                <a
                  href="https://nubaria.natuaroma.shop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F6F3EA] underline decoration-[#E7D7C6] underline-offset-4 transition-colors hover:text-[#E7D7C6]"
                >
                  NUBARIA at PANABI
                </a>
                .
              </p>
              <a
                href="#ritual"
                aria-label="Descender al ritual en tres momentos"
                className="hidden shrink-0 items-center gap-2.5 text-xs tracking-[0.14em] text-[#DDE8DE] transition-colors hover:text-[#F6F3EA] sm:inline-flex"
              >
                <span>Explorar</span>
                <span aria-hidden="true" className="text-base">↓</span>
              </a>
            </div>
          </div>

          <BalariaHeroScene />
        </div>
      </section>

      {/* CONOCE BALARIA: versión corta con íconos en móvil, completa en escritorio */}
      <BalariaReveal>
        <section className="balaria-intro-pair bg-[#F6F3EA] px-6 py-14 text-[#0F2D23] sm:px-8 sm:py-20 lg:py-28" aria-labelledby="conoce-balaria-title">
          <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-sm font-medium tracking-wide text-[#365246]">Conoce {APP_NAME}</p>
              <h2 id="conoce-balaria-title" className="mt-3 font-display text-[clamp(2.2rem,4.6vw,4.5rem)] leading-[1.08] sm:mt-4">
                Tu botica en casa, <em>en una app serena.</em>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#284036] sm:mt-6 sm:text-base sm:leading-8">
                {APP_NAME} es la aplicación web de bienestar cotidiano de Natuaroma, pensada para transformar tus aromas en pausas reales desde el celular, sin descargas pesadas.
              </p>

              {/* Móvil: versión corta con íconos, una línea por función */}
              <ul className="mt-6 space-y-3 border-t border-[#0F2D23]/12 pt-5 md:hidden">
                {MOBILE_FEATURES.map((item) => {
                  const FeatureIcon = item.icon
                  return (
                    <li key={item.text} className="flex items-center gap-3 text-[13.5px] font-medium leading-snug text-[#0F2D23]">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0F2D23]/14 bg-[#E6EFE4] text-[#0F2D23] shadow-[0_2px_6px_rgba(15,45,35,0.06)]">
                        <FeatureIcon size={18} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">{item.text}</span>
                    </li>
                  )
                })}
              </ul>

              {/* Escritorio: lista completa intacta */}
              <dl className="mt-8 hidden gap-4 border-t border-[#0F2D23]/12 pt-6 md:grid sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-semibold text-[#0F2D23]">Tu botica en casa</dt>
                  <dd className="mt-1 text-sm leading-6 text-[#365246]">Guarda los aceites, brumas y productos que ya tienes para consultarlos en un toque.</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-[#0F2D23]">Rituales según tus productos</dt>
                  <dd className="mt-1 text-sm leading-6 text-[#365246]">Sugerencias prácticas de difusión, ducha o cierre del día adaptadas a tu colección.</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-[#0F2D23]">Experiencias guiadas</dt>
                  <dd className="mt-1 text-sm leading-6 text-[#365246]">Respiraciones y audios cortos para bajar el ritmo a tu manera cuando lo necesites.</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-[#0F2D23]">Novedades del ecosistema</dt>
                  <dd className="mt-1 text-sm leading-6 text-[#365246]">Recetas botánicas, nuevos lanzamientos y el recorrido hacia NUBARIA at PANABI.</dd>
                </div>
              </dl>

              <Link
                href="/wellness/demo?screen=hoy"
                className="app-button mt-7 border border-[#0F2D23] bg-transparent text-[#0F2D23] hover:bg-[#0F2D23] hover:text-[#F6F3EA] sm:mt-8"
              >
                Explorar la app
              </Link>
            </div>
            <div className="overflow-hidden rounded-[24px] bg-[#dbe8df] shadow-[0_24px_60px_rgba(15,45,35,0.12)]">
              <Image
                src="/images/conoce-balaria-v2.webp"
                alt="Dos teléfonos reales mostrando la aplicación Balaria: pantalla Hoy y sesión de respiración guiada"
                width={1440}
                height={804}
                loading="lazy"
                sizes="(max-width: 1024px) 92vw, 48vw"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </section>
      </BalariaReveal>

      <BalariaVideoBanner />
      <BalariaJourney />

      {/* 2. RITUAL EN TRES MOMENTOS */}
      <BalariaReveal>
        <BalariaRitualMoments />
      </BalariaReveal>

      {/* 3. BIBLIOTECA Y RESPIRACIÓN GUIADA */}
      <BalariaReveal>
        <BalariaBreathingLibrary />
      </BalariaReveal>

      {/* 4. PRÁCTICA DIARIA SIN PRESIÓN */}
      <BalariaReveal>
        <BalariaHabitsShowcase />
      </BalariaReveal>

      {/* Compuerta curva hacia el capítulo oscuro del ecosistema */}
      <div className="balaria-chapter-gate" aria-hidden="true" />

      {/* 5. PUENTE CON EL SPA NUBARIA Y NATUAROMA */}
      <section
        id="puente"
        aria-labelledby="puente-title"
        className="balaria-dark balaria-grain relative overflow-hidden bg-[#0F2D23] pb-24 pt-12 text-[#F6F3EA] sm:pb-32 lg:pb-36 lg:pt-16"
      >
        <div className="balaria-bridge-waves" aria-hidden="true">
          <Image src="/balaria/patrones/fluidez.svg" alt="" fill loading="lazy" sizes="100vw" className="object-cover" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
        >
          <Image
            src="/balaria/patrones/estratos.svg"
            alt=""
            fill
            loading="lazy"
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <BalariaReveal>
            <div className="mx-auto max-w-3xl text-center">
              <h2 id="puente-title" className="app-heading text-[#F6F3EA]">
                Un puente sereno entre{' '}
                <em className="italic text-[#E7D7C6]">tu casa y el santuario.</em>
              </h2>
              <p className="app-lead mx-auto mt-6 text-[#DDE8DE]">
                {APP_NAME} es una marca independiente nacida en la intersección de dos mundos: los aromas cotidianos de Natuaroma y el refugio sensorial de NUBARIA at PANABI.
              </p>
            </div>
          </BalariaReveal>

          {/* Diagrama orbital de intersección + paneles editoriales */}
          <BalariaReveal delayMs={80}>
            <div className="mt-16 grid items-center gap-10 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_288px_minmax(0,1fr)] lg:gap-14">
              {/* Mundo 1: Natuaroma */}
              <article className="balaria-bridge-card flex flex-col justify-between border-t border-[#DDE8DE]/22 pt-7">
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DDE8DE]/25 text-[#E7D7C6]">
                    <BalariaIcon name="aroma" size={20} />
                  </span>
                  <h3 className="mt-6 font-display text-3xl font-normal text-[#F6F3EA] sm:text-4xl">
                    Natuaroma
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-7 text-[#DDE8DE]">
                    Aceites esenciales, aromas para el hogar y productos cotidianos pensados para acompañar tu espacio en casa. Cada compra te abre las puertas de {APP_NAME}.
                  </p>
                </div>
                <div className="mt-7">
                  <Link
                    href="/tienda"
                    className="app-button border border-[#E7D7C6]/65 bg-transparent px-5 py-2.5 text-sm font-medium text-[#E7D7C6] hover:border-[#F6F3EA] hover:bg-white/8 hover:text-[#F6F3EA]"
                  >
                    Explorar la tienda
                  </Link>
                </div>
              </article>

              {/* Centro orbital: Balaria (centrado exacto en móvil y escritorio) */}
              <div className="relative mx-auto grid h-64 w-64 shrink-0 place-items-center sm:h-72 sm:w-72">
                <BalariaParticleField />
                <div className="pointer-events-none relative z-10 flex flex-col items-center justify-center gap-1.5 px-4 text-center">
                  <Image
                    src="/balaria/logos/isotipo-negativo.svg"
                    alt=""
                    aria-hidden="true"
                    width={54}
                    height={46}
                    loading="lazy"
                    className="mx-auto block h-11 w-auto"
                  />
                  <span className="font-display text-2xl font-normal leading-none text-[#F6F3EA]">
                    {APP_NAME}
                  </span>
                  <span className="text-[11px] leading-tight tracking-[0.04em] text-[#C8D8CA]">
                    Tu práctica diaria
                  </span>
                </div>
              </div>

              {/* Mundo 2: NUBARIA at PANABI */}
              <article className="balaria-bridge-card flex flex-col justify-between border-t border-[#DDE8DE]/22 pt-7 lg:text-right">
                <div className="lg:flex lg:flex-col lg:items-end">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DDE8DE]/25 text-[#E7D7C6]">
                    <BalariaIcon name="hoja" size={20} />
                  </span>
                  <h3 className="mt-6 font-display text-3xl font-normal text-[#F6F3EA] sm:text-4xl">
                    NUBARIA at PANABI
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-7 text-[#DDE8DE]">
                    Un santuario de naturaleza, agua y silencio en las montañas cafeteras. {APP_NAME} prolonga la calma del santuario cuando regresas a tu rutina cotidiana.
                  </p>
                </div>
                <div className="mt-7 lg:flex lg:justify-end">
                  <a
                    href="https://nubaria.natuaroma.shop"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="app-button border border-[#E7D7C6]/65 bg-transparent px-5 py-2.5 text-sm font-medium text-[#E7D7C6] hover:border-[#F6F3EA] hover:bg-white/8 hover:text-[#F6F3EA]"
                  >
                    Conocer el santuario
                  </a>
                </div>
              </article>
            </div>
          </BalariaReveal>
        </div>
      </section>

      {/* 6. CÓMO ENTRAS CON TU COMPRA + PWA EN TU CELULAR (sin referencias a código de producto) */}
      <section
        id="activar"
        aria-labelledby="activar-title"
        className="relative overflow-hidden bg-[#F6F3EA] py-20 text-[#0F2D23] sm:py-28 lg:py-36"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 top-0 h-[420px] w-[420px] opacity-[0.045]"
        >
          <Image
            src="/balaria/patrones/vitalidad.svg"
            alt=""
            fill
            loading="lazy"
            sizes="420px"
            className="object-contain"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <BalariaReveal>
            <div className="max-w-2xl">
              <h2 id="activar-title" className="app-heading text-[#0F2D23]">
                Cómo entras con <em className="italic">tu compra Natuaroma.</em>
              </h2>
              <p className="app-lead mt-5 text-[#284036]">
                Sin trámites largos ni suscripciones escondidas. El acceso llega con tu compra en línea o en punto de venta físico, listo en tu celular en menos de un minuto.
              </p>
            </div>
          </BalariaReveal>

          {/* Secuencia 01 -> 02 -> 03 */}
          <BalariaReveal delayMs={60}>
            <ol className="balaria-stagger mt-12 grid gap-8 border-y border-[#0F2D23]/15 py-10 md:grid-cols-3 md:gap-10">
              {ACCESS_STEPS.map((step) => (
                <li key={step.number} className="flex flex-col">
                  <span className="balaria-tabular font-display text-4xl font-normal text-[#0F2D23]">
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-normal text-[#0F2D23] sm:text-[1.75rem]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#284036]">{step.text}</p>
                </li>
              ))}
            </ol>
          </BalariaReveal>

          {/* Tarjeta de acceso por compra (web / QR) + guía PWA */}
          <BalariaReveal delayMs={100}>
            <div className="mt-14 grid items-stretch gap-8 lg:grid-cols-[.95fr_1.05fr] lg:gap-12">
              <div className="balaria-dark relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#0F2D23] p-7 text-[#F6F3EA] sm:p-9">
                <Image
                  src="/balaria/patrones/petalos.svg"
                  alt=""
                  aria-hidden="true"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="pointer-events-none object-cover opacity-[0.09]"
                />
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <Image
                    src="/balaria/logos/horizontal-negativo.svg"
                    alt={APP_NAME}
                    width={142}
                    height={24}
                    loading="lazy"
                    className="h-5 w-auto"
                  />
                  <span className="rounded-full border border-[#DDE8DE]/25 px-3 py-1 text-xs text-[#DDE8DE]">
                    Acceso por compra
                  </span>
                </div>

                <div className="relative z-10 my-8 divide-y divide-[#DDE8DE]/18 border-y border-[#DDE8DE]/18">
                  <div className="py-4">
                    <p className="text-sm font-semibold text-[#E7D7C6]">Compra en natuaroma.shop</p>
                    <p className="mt-1 text-sm leading-6 text-[#DDE8DE]">
                      Entra a {APP_NAME} con el mismo correo electrónico que usaste en tu compra.
                    </p>
                  </div>
                  <div className="py-4">
                    <p className="text-sm font-semibold text-[#E7D7C6]">Compra en punto de venta físico</p>
                    <p className="mt-1 text-sm leading-6 text-[#DDE8DE]">
                      Escanea el QR del punto físico o regístrate desde el formulario para habilitar tu acceso.
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href="/wellness/login"
                    className="app-button w-full shrink-0 whitespace-nowrap bg-[#E7D7C6] font-semibold text-[#0F2D23] hover:bg-[#F6F3EA] sm:w-auto"
                  >
                    <span>Entrar a {APP_NAME}</span>
                  </Link>
                  <Link
                    href="/registro"
                    className="app-button w-full border border-[#DDE8DE]/45 bg-transparent text-[#F6F3EA] hover:border-[#F6F3EA] hover:bg-white/8 sm:w-auto"
                  >
                    Registro con QR
                  </Link>
                </div>
              </div>

              {/* Guía serena para añadir como app en iPhone y Android */}
              <div className="flex flex-col justify-between rounded-[28px] border border-[#0F2D23]/12 bg-[#DDE8DE]/75 p-7 sm:p-9">
                <div className="flex items-center gap-4">
                  <Image
                    src="/balaria/pwa/icon-192-any.png"
                    alt={`Ícono de ${APP_NAME}`}
                    width={52}
                    height={52}
                    loading="lazy"
                    className="h-13 w-13 rounded-2xl shadow-sm"
                  />
                  <div>
                    <h3 className="font-display text-2xl font-normal text-[#0F2D23] sm:text-[1.8rem]">
                      Siempre a mano en tu celular
                    </h3>
                    <p className="mt-0.5 text-sm text-[#233C32]">
                      Instálala desde el navegador en menos de treinta segundos.
                    </p>
                  </div>
                </div>

                <div className="mt-7 divide-y divide-[#0F2D23]/15 border-y border-[#0F2D23]/15">
                  <div className="py-4">
                    <p className="text-sm font-semibold text-[#0F2D23]">iPhone · Safari</p>
                    <p className="mt-1 text-sm leading-6 text-[#233C32]">
                      Abre {APP_NAME}, toca el botón Compartir y selecciona «Añadir a pantalla de inicio».
                    </p>
                  </div>
                  <div className="py-4">
                    <p className="text-sm font-semibold text-[#0F2D23]">Android · Chrome</p>
                    <p className="mt-1 text-sm leading-6 text-[#233C32]">
                      Abre {APP_NAME}, toca el menú del navegador y elige «Instalar app» o «Añadir a pantalla principal».
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-xs leading-5 text-[#233C32]">
                  El texto exacto puede variar según tu navegador. Requiere conexión para explorar la biblioteca y guardar tu práctica.
                </p>
              </div>
            </div>
          </BalariaReveal>
        </div>
      </section>

      {/* 7. PREGUNTAS FRECUENTES */}
      <BalariaReveal>
        <section
          id="preguntas"
          aria-labelledby="faq-title"
          className="border-t border-[#0F2D23]/12 bg-[#F6F3EA] py-20 text-[#0F2D23] sm:py-28 lg:py-32"
        >
          <div className="mx-auto grid max-w-7xl gap-12 px-6 sm:px-8 lg:grid-cols-[.78fr_1.22fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 id="faq-title" className="app-heading text-[#0F2D23]">
                Lo esencial, <em className="italic">con claridad.</em>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-7 text-[#284036]">
                Respuestas breves sobre tu acceso por compra, registro QR y cómo usar {APP_NAME} a tu ritmo.
              </p>
            </div>

            <div className="divide-y divide-[#0F2D23]/15 border-y border-[#0F2D23]/15">
              {FAQS.map((faq) => (
                <details key={faq.question} className="group py-6">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 font-display text-2xl font-normal leading-snug text-[#0F2D23] marker:content-none sm:text-[1.65rem]">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0F2D23]/20 text-lg font-body text-[#0F2D23] transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-1 pt-4 text-sm leading-7 text-[#284036] sm:text-base sm:leading-7">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </BalariaReveal>

      {/* 8. CTA FINAL MONUMENTAL */}
      <BalariaReveal>
        <section
          aria-labelledby="final-title"
          className="balaria-dark balaria-grain relative overflow-hidden bg-[#0F2D23] py-24 text-center text-[#F6F3EA] sm:py-32 lg:py-40"
        >
          <div
            aria-hidden="true"
            className="balaria-mist-float pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7EA681]/18 blur-3xl lg:h-[580px] lg:w-[580px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-12 h-80 w-80 opacity-[0.11] lg:h-[420px] lg:w-[420px]"
          >
            <Image
              src="/balaria/patrones/petalos.svg"
              alt=""
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 320px, 420px"
              className="balaria-ambient-drift object-contain"
            />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl px-6 sm:px-8">
            <Image
              src="/balaria/logos/isotipo-negativo.svg"
              alt=""
              aria-hidden="true"
              width={64}
              height={54}
              loading="lazy"
              className="mx-auto h-12 w-auto"
            />
            <h2
              id="final-title"
              className="mt-8 font-display text-[clamp(2.85rem,6.5vw,5.2rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[#F6F3EA]"
            >
              Hoy elegiste <em className="italic text-[#E7D7C6]">cuidarte.</em>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#DDE8DE] sm:text-lg">
              Entra con el correo de tu compra o registra tu compra en punto físico. Tu pausa empieza aquí.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3.5 sm:flex-row">
              <Link
                href="/wellness/login"
                className="app-button bg-[#E7D7C6] font-semibold text-[#0F2D23] hover:bg-[#F6F3EA]"
              >
                <span>Entrar a {APP_NAME}</span>
              </Link>
              <Link
                href="/registro"
                className="app-button border border-[#DDE8DE]/40 bg-transparent text-[#F6F3EA] hover:border-[#F6F3EA] hover:bg-white/8"
              >
                Registro en punto físico (QR)
              </Link>
            </div>
          </div>
        </section>
      </BalariaReveal>
    </div>
  )
}
