import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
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

const pageTitle = `${APP_NAME} — Tu pausa empieza aquí`
const description = `${APP_NAME} es tu espacio personal para cultivar equilibrio y vitalidad a tu ritmo, con respiración guiada, hábitos, aromas y descanso.`

export const metadata: Metadata = {
  title: pageTitle,
  description,
  alternates: { canonical: '/app' },
  icons: {
    icon: '/balaria/logos/isotipo-principal.svg',
    apple: '/balaria/pwa/icon-192-any.png',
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

const ACTIVATION_STEPS = [
  {
    number: '01',
    title: 'Recibe tu código',
    text: 'Llega incluido con tus compras en Natuaroma o tras vivir una experiencia en NUBARIA. Si compraste en punto físico, puedes solicitarlo escaneando el QR.',
  },
  {
    number: '02',
    title: 'Activa tu espacio',
    text: 'Ingresa tu código y tu correo electrónico, elige tu contraseña personal y entra directo en menos de un minuto.',
  },
  {
    number: '03',
    title: 'Llévala en tu pantalla',
    text: 'Funciona desde el navegador de tu celular sin ocupar espacio de más. Añádela a tu pantalla de inicio y abre tu pausa en un toque.',
  },
]

const FAQS = [
  {
    question: '¿Cómo obtengo mi código de acceso?',
    answer: `Tu código de acceso a ${APP_NAME} llega con compras en la tienda Natuaroma, tras vivir una experiencia en NUBARIA at PANABI o por invitación. Si compraste en un punto físico, puedes solicitar tu acceso mediante el registro con QR.`,
  },
  {
    question: 'Ya tengo mi código, ¿qué hago ahora?',
    answer: 'Toca «Activar con mi código», escribe el código junto con el correo asociado y define tu contraseña. A partir de ahí entras directamente con tu cuenta.',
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
        {/* Atmósfera luminosa y patrón vivo del brandbook */}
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
            priority
            className="balaria-ambient-drift object-cover"
          />
        </div>

        {/* Wordmark gráfico arquitectónico de fondo (BALARIA Sans solo decorativo) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 inset-x-0 z-0 select-none px-4"
        >
          <Image
            src="/balaria/logos/logotipo-negativo.svg"
            alt=""
            width={1400}
            height={189}
            priority
            className="mx-auto h-auto w-full max-w-[1500px] opacity-[0.045]"
          />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-6 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-8">
          {/* Columna editorial principal */}
          <div className="max-w-[640px]">
            <h1
              id="balaria-hero-title"
              className="balaria-hero-lead font-display text-[clamp(3.25rem,7.2vw,5.85rem)] font-normal leading-[0.96] tracking-[-0.028em] text-[#F6F3EA]"
            >
              Tu pausa{' '}
              <em className="block font-normal italic text-[#E7D7C6]">
                empieza aquí.
              </em>
            </h1>

            <p className="balaria-hero-support mt-7 max-w-[50ch] text-base leading-[1.75] text-[#DDE8DE] sm:text-lg">
              Un espacio personal para volver a ti y cultivar equilibrio y vitalidad a tu ritmo, mediante respiración, hábitos, aromas y descanso.
            </p>

            <div className="balaria-hero-cta mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/wellness/activar"
                className="app-button bg-[#E7D7C6] font-semibold text-[#0F2D23] hover:bg-[#F6F3EA]"
              >
                <span>Activar con mi código</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/wellness/login"
                className="app-button border border-[#DDE8DE]/40 bg-transparent text-[#F6F3EA] hover:border-[#F6F3EA] hover:bg-white/8"
              >
                Ingresar a mi espacio
              </Link>
              <Link href="/wellness/demo" className="app-button border border-[#E7D7C6]/60 text-[#F6F3EA]">Explorar la demo ↗</Link>
            </div>

            {/* Pista editorial discreta y señal vertical de descenso estilo NUBARIA */}
            <div className="balaria-hero-deco mt-12 flex items-center justify-between gap-6 border-t border-[#DDE8DE]/15 pt-7">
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

      <div className="balaria-marquee" aria-hidden="true"><div className="balaria-marquee-track">{Array.from({ length: 2 }, (_, i) => <span key={i}>RESPIRA A TU RITMO ✧ VUELVE A TI ✧ CADA MOMENTO CUENTA ✧ </span>)}</div></div>
      <BalariaJourney />

      {/* 2. RITUAL EN TRES MOMENTOS (SomniQ + NUBARIA luz del día) */}
      <BalariaReveal>
        <BalariaRitualMoments />
      </BalariaReveal>

      {/* 3. BIBLIOTECA Y RESPIRACIÓN GUIADA */}
      <BalariaReveal>
        <BalariaBreathingLibrary />
      </BalariaReveal>

      {/* 4. HÁBITOS Y PROGRESO SIN PRESIÓN */}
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
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
        >
          <Image
            src="/balaria/patrones/estratos.svg"
            alt=""
            fill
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
            <div className="mt-16 grid items-center gap-8 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_288px_minmax(0,1fr)] lg:gap-14">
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
                    className="inline-flex min-h-[44px] items-center gap-2 border-b border-[#E7D7C6]/65 pb-1 text-sm font-medium text-[#E7D7C6] transition-colors duration-200 hover:border-[#F6F3EA] hover:text-[#F6F3EA]"
                  >
                    <span>Encuentra algo para tu próximo ritual</span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>

              {/* Centro orbital: Balaria */}
              <div className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <BalariaParticleField />
                <div className="pointer-events-none relative z-10 flex flex-col items-center text-center">
                  <Image
                    src="/balaria/logos/isotipo-negativo.svg"
                    alt=""
                    aria-hidden="true"
                    width={54}
                    height={46}
                    className="h-11 w-auto"
                  />
                  <span className="mt-3 font-display text-2xl font-normal text-[#F6F3EA]">
                    {APP_NAME}
                  </span>
                  <span className="mt-1 max-w-28 text-[10px] leading-tight tracking-[0.02em] text-[#C8D8CA] sm:text-[11px]">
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
                    className="inline-flex min-h-[44px] items-center gap-2 border-b border-[#E7D7C6]/65 pb-1 text-sm font-medium text-[#E7D7C6] transition-colors duration-200 hover:border-[#F6F3EA] hover:text-[#F6F3EA]"
                  >
                    <span>Conocer el santuario</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            </div>
          </BalariaReveal>
        </div>
      </section>

      {/* 6. CÓMO SE ACTIVA CON EL CÓDIGO DEL PRODUCTO + PWA EN TU CELULAR */}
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
            className="object-contain"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <BalariaReveal>
            <div className="max-w-2xl">
              <h2 id="activar-title" className="app-heading text-[#0F2D23]">
                Cómo se activa con <em className="italic">tu código de producto.</em>
              </h2>
              <p className="app-lead mt-5 text-[#284036]">
                Sin trámites largos ni suscripciones escondidas. El acceso llega con tu ritual y queda listo en tu celular en menos de un minuto.
              </p>
            </div>
          </BalariaReveal>

          {/* Secuencia 01 -> 02 -> 03 (el orden lleva información real) */}
          <BalariaReveal delayMs={60}>
            <ol className="balaria-stagger mt-12 grid gap-8 border-y border-[#0F2D23]/15 py-10 md:grid-cols-3 md:gap-10">
              {ACTIVATION_STEPS.map((step) => (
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

          {/* Artefacto de tarjeta de código + guía PWA */}
          <BalariaReveal delayMs={100}>
            <div className="mt-14 grid items-stretch gap-8 lg:grid-cols-[.95fr_1.05fr] lg:gap-12">
              {/* Tarjeta física ilustrativa de código */}
              <div className="balaria-dark relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#0F2D23] p-7 text-[#F6F3EA] sm:p-9">
                <Image
                  src="/balaria/patrones/petalos.svg"
                  alt=""
                  aria-hidden="true"
                  fill
                  className="pointer-events-none object-cover opacity-[0.09]"
                />
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <Image
                    src="/balaria/logos/horizontal-negativo.svg"
                    alt={APP_NAME}
                    width={142}
                    height={24}
                    className="h-5 w-auto"
                  />
                  <span className="rounded-full border border-[#DDE8DE]/25 px-3 py-1 text-xs text-[#DDE8DE]">
                    Acceso incluido
                  </span>
                </div>

                <div className="relative z-10 my-9 border-y border-[#DDE8DE]/18 py-6">
                  <p className="text-xs text-[#C8D8CA]">Ejemplo de código en tu correo o tarjeta</p>
                  <p className="balaria-tabular mt-2 font-mono text-2xl tracking-[0.22em] text-[#E7D7C6] sm:text-3xl">
                    NAT-48291A
                  </p>
                </div>

                <div className="relative z-10 flex flex-col items-start gap-3">
                  <Link
                    href="/wellness/activar"
                    className="app-button shrink-0 whitespace-nowrap bg-[#E7D7C6] font-semibold text-[#0F2D23] hover:bg-[#F6F3EA]"
                  >
                    <span>Activar con mi código</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/registro"
                    className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#DDE8DE] underline decoration-[#DDE8DE]/45 underline-offset-4 transition-colors hover:text-[#F6F3EA]"
                  >
                    ¿Compraste en punto físico? Solicita acceso con QR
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
                  El texto exacto puede variar según tu navegador. Requiere conexión para explorar la biblioteca y guardar tus hábitos.
                </p>
              </div>
            </div>
          </BalariaReveal>
        </div>
      </section>

      {/* 7. PREGUNTAS FRECUENTES */}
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
              Respuestas breves sobre tu acceso, tu código y cómo usar {APP_NAME} a tu ritmo.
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

      {/* 8. CTA FINAL MONUMENTAL */}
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
            className="mx-auto h-12 w-auto"
          />
          <h2
            id="final-title"
            className="mt-8 font-display text-[clamp(2.85rem,6.5vw,5.2rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[#F6F3EA]"
          >
            Hoy elegiste <em className="italic text-[#E7D7C6]">cuidarte.</em>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#DDE8DE] sm:text-lg">
            Activa tu código o ingresa a tu espacio personal. Tu pausa empieza aquí.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3.5 sm:flex-row">
            <Link
              href="/wellness/activar"
              className="app-button bg-[#E7D7C6] font-semibold text-[#0F2D23] hover:bg-[#F6F3EA]"
            >
              <span>Activar con mi código</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/wellness/login"
              className="app-button border border-[#DDE8DE]/40 bg-transparent text-[#F6F3EA] hover:border-[#F6F3EA] hover:bg-white/8"
            >
              Ingresar
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
