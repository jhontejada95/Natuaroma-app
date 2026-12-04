import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { APP_NAME } from '@/lib/brand'
import { BalariaIcon, type BalariaIconName } from '@/components/balaria/BalariaIcon'

const pageTitle = `${APP_NAME} — Tu pausa empieza aquí`
const description = `${APP_NAME} es tu espacio personal para cultivar equilibrio y vitalidad a tu ritmo, con respiración, hábitos, aromas y descanso.`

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

const steps: Array<{ icon: BalariaIconName; title: string; text: string }> = [
  {
    icon: 'aroma',
    title: 'Recibe tu código',
    text: 'Obtén tu acceso con una compra en Natuaroma o al vivir una experiencia en Nubaria. En punto físico también puedes solicitarlo con el QR.',
  },
  {
    icon: 'confirmar',
    title: 'Activa tu espacio',
    text: 'Ingresa tu código y tu correo para crear tu contraseña en menos de un minuto.',
  },
  {
    icon: 'habito',
    title: 'Avanza a tu ritmo',
    text: 'Elige una pausa de respiración, un aroma o un hábito sencillo cuando lo sientas bien.',
  },
]

const moments: Array<{
  icon: BalariaIconName
  time: string
  title: string
  text: string
  cardClass: string
}> = [
  {
    icon: 'amanecer',
    time: 'Mañana',
    title: 'Un aroma, un instante para ti.',
    text: 'Empieza sin prisa. Prepara tu entorno y elige una intención sencilla para abrir el día.',
    cardClass: 'bg-[#E7D7C6] border-[#D8C4AE]',
  },
  {
    icon: 'respirar',
    time: 'Pausa',
    title: 'Respira a tu ritmo.',
    text: 'Detente dos minutos entre pendientes para volver a ti y recuperar energía propia.',
    cardClass: 'bg-[#DDE8DE] border-[#C4D7C6]',
  },
  {
    icon: 'sueno',
    time: 'Noche',
    title: 'Dale al día un cierre tranquilo.',
    text: 'Baja el ritmo antes de dormir y guarda un momento sereno para cerrar la jornada.',
    cardClass: 'bg-[#F6F3EA] border-[#CBD8CC]',
  },
]

const pillars: Array<{ icon: BalariaIconName; title: string; text: string }> = [
  {
    icon: 'respirar',
    title: 'Respiración consciente',
    text: 'Pausas breves y guiadas para acompañarte cuando el día pide aire.',
  },
  {
    icon: 'difusor',
    title: 'Aromas y rituales',
    text: 'Ideas sencillas para disfrutar tus aromas y crear atmósfera en casa.',
  },
  {
    icon: 'habito',
    title: 'Hábitos sin presión',
    text: 'Cada pequeño momento cuenta. Registra lo que te hace bien, sin buscar perfección.',
  },
  {
    icon: 'explorar',
    title: 'Puente de experiencias',
    text: 'Conecta tus pausas diarias entre Natuaroma y Nubaria.',
  },
]

const faqs = [
  {
    question: '¿Cómo obtengo acceso?',
    answer: `Tu código de acceso a ${APP_NAME} llega con compras en Natuaroma, experiencias en Nubaria o por invitación. Si compraste en un punto físico, escanea el QR para solicitarlo.`,
  },
  {
    question: '¿Ya tengo mi código, qué hago ahora?',
    answer: 'Toca «Activar con mi código», escribe el código y el correo asociado, y crea tu contraseña para entrar a tu espacio.',
  },
  {
    question: '¿Tengo que descargarla de una tienda de apps?',
    answer: `No. Puedes abrir ${APP_NAME} desde el navegador de tu celular y añadirla a tu pantalla de inicio en segundos.`,
  },
  {
    question: '¿Qué pasa si dejo de usarla unos días?',
    answer: 'Hoy puedes empezar de nuevo. Está diseñada para acompañarte con calma, sin presiones ni culpas.',
  },
]

export default function AppLandingPage() {
  return (
    <div className="app-landing overflow-x-clip bg-[#F6F3EA] text-[#0F2D23]">
      {/* Hero */}
      <section
        className="relative isolate overflow-hidden bg-[#F6F3EA] px-6 pb-16 pt-14 sm:pt-20 lg:pb-24 lg:pt-24"
        aria-labelledby="balaria-hero-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-16 h-[420px] w-[420px] rounded-full bg-[#DDE8DE]/75 blur-3xl lg:h-[540px] lg:w-[540px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-[-12%] h-[320px] w-[320px] rounded-full bg-[#E7D7C6]/60 blur-3xl"
        />
        <Image
          src="/balaria/patrones/vitalidad.svg"
          alt=""
          aria-hidden="true"
          width={400}
          height={400}
          className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[44%] object-cover opacity-[0.06] lg:block"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.08fr_.92fr]">
          <div className="max-w-[590px]">
            <div className="mb-7 flex items-center gap-3">
              <Image
                src="/balaria/logos/horizontal-principal.svg"
                alt={APP_NAME}
                width={210}
                height={36}
                priority
                className="h-8 w-auto sm:h-9"
              />
            </div>

            <h1
              id="balaria-hero-title"
              className="font-display text-[clamp(3rem,7.5vw,5.4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#0F2D23]"
            >
              Tu pausa <em className="font-normal italic">empieza aquí.</em>
            </h1>

            <p className="mt-6 max-w-[510px] text-base leading-[1.7] text-[#2E473D] sm:text-lg">
              Un espacio personal para volver a ti y cultivar equilibrio y vitalidad a tu ritmo, mediante respiración, hábitos, aromas y descanso.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/wellness/activar"
                className="app-button bg-[#0F2D23] text-[#F6F3EA] hover:bg-[#1B4235]"
              >
                Activar con mi código
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/wellness/login"
                className="app-button border border-[#0F2D23]/30 bg-[#F6F3EA]/80 text-[#0F2D23] hover:bg-[#DDE8DE]/60"
              >
                Ingresar
              </Link>
            </div>

            <p className="mt-6 text-sm leading-6 text-[#2E473D]">
              Encuentra algo para tu próximo ritual en{' '}
              <Link
                href="/tienda"
                className="font-medium text-[#0F2D23] underline decoration-[#7EA681] underline-offset-4 hover:decoration-[#0F2D23]"
              >
                Natuaroma
              </Link>{' '}
              o conoce las pausas de{' '}
              <a
                href="https://nubaria.natuaroma.shop"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0F2D23] underline decoration-[#C58A6B] underline-offset-4 hover:decoration-[#0F2D23]"
              >
                Nubaria
              </a>
              .
            </p>
          </div>

          {/* Vista ilustrativa Organic Glass */}
          <div
            className="relative mx-auto flex w-full max-w-[420px] justify-center lg:justify-end"
            aria-label={`Vista ilustrativa de ${APP_NAME}`}
          >
            <div className="relative w-[min(86vw,336px)] overflow-hidden rounded-[36px] border-[6px] border-[#0F2D23] bg-[#DDE8DE] p-5 shadow-[0_24px_54px_rgba(15,45,35,0.16)] sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-10 -top-10 h-44 w-44 rounded-full bg-[#7EA681]/50 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-8 h-40 w-40 rounded-full bg-[#E7D7C6]/75 blur-2xl"
              />

              <div className="relative">
                <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#0F2D23]/25" />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/balaria/logos/isotipo-principal.svg"
                      alt=""
                      aria-hidden="true"
                      width={26}
                      height={22}
                      className="h-5 w-auto"
                    />
                    <span className="text-xs font-medium tracking-[0.14em] text-[#0F2D23]">
                      {APP_NAME}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#F6F3EA]/85 px-2.5 py-1 text-[11px] font-medium text-[#0F2D23]">
                    Hoy
                  </span>
                </div>

                <p className="mt-6 text-xs text-[#2E473D]">Qué bueno tenerte aquí.</p>
                <p className="mt-1 font-display text-[2rem] font-medium leading-[1.1] text-[#0F2D23]">
                  Vuelve a ti.
                </p>

                <div className="balaria-glass mt-5 p-4">
                  <div className="relative h-20 overflow-hidden rounded-2xl bg-[#DDE8DE]">
                    <Image
                      src="/balaria/patrones/fluidez.svg"
                      alt=""
                      aria-hidden="true"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="mt-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0F2D23]">Respira a tu ritmo.</p>
                      <p className="mt-0.5 text-xs text-[#2E473D]">2 min · Pausa guiada</p>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2D23] text-[#F6F3EA]">
                      <BalariaIcon name="respirar" size={16} />
                    </span>
                  </div>
                </div>

                <div className="balaria-glass mt-3 flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E7D7C6] text-[#0F2D23]">
                      <BalariaIcon name="aroma" size={16} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#0F2D23]">¿Te apetece una pausa?</p>
                      <p className="text-[11px] text-[#2E473D]">Un aroma, un instante para ti.</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#0F2D23]" aria-hidden="true">
                    →
                  </span>
                </div>

                <p className="mt-5 text-center text-[11px] text-[#2E473D]">
                  Vista ilustrativa · Tu espacio a tu ritmo
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo empezar */}
      <section className="px-6 py-18 lg:py-24" aria-labelledby="how-title">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="app-eyebrow">Así empiezas</p>
            <h2 id="how-title" className="app-heading">
              Tres pasos simples para <em className="italic">volver a tu ritmo.</em>
            </h2>
            <p className="app-lead">
              Sin prisa y sin trámites largos. Activas tu código y entras directo a tu espacio.
            </p>
          </div>

          <ol className="mt-11 grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.title}
                className="rounded-[24px] border border-[#CBD8CC] bg-[#FFFFFF]/75 p-7 sm:p-8"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDE8DE] text-[#0F2D23]">
                  <BalariaIcon name={step.icon} size={22} />
                </span>
                <h3 className="mt-6 text-xl font-semibold text-[#0F2D23]">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-7 text-[#2E473D]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Momentos del día */}
      <section className="bg-[#EDE7DA] px-6 py-18 lg:py-24" aria-labelledby="moments-title">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="app-eyebrow">A lo largo del día</p>
            <h2 id="moments-title" className="app-heading">
              Pequeños momentos que <em className="italic">sostienen tu energía.</em>
            </h2>
            <p className="app-lead">
              Pausas breves y cálidas para acompañar tu mañana, tu tarde y tu descanso.
            </p>
          </div>

          <div className="mt-11 grid gap-5 md:grid-cols-3">
            {moments.map((moment) => (
              <article
                key={moment.time}
                className={`${moment.cardClass} flex min-h-72 flex-col justify-between rounded-[24px] border p-7 sm:p-8`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.12em] text-[#0F2D23]">
                    {moment.time}
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F2D23]/8 text-[#0F2D23]">
                    <BalariaIcon name={moment.icon} size={20} />
                  </span>
                </div>
                <div className="mt-8">
                  <h3 className="font-display text-[1.9rem] font-medium leading-[1.15] text-[#0F2D23]">
                    {moment.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#2E473D]">{moment.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dentro de Balaria + Punto comercial */}
      <section className="px-6 py-18 lg:py-24" aria-labelledby="includes-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.95fr_1.05fr] lg:gap-20">
          <div>
            <p className="app-eyebrow">Dentro de {APP_NAME}</p>
            <h2 id="includes-title" className="app-heading">
              Bienestar sensorial en lo <em className="italic">cotidiano.</em>
            </h2>
            <p className="app-lead">
              {APP_NAME} es una marca independiente creada para acompañar tus pausas diarias y servir de puente entre la tienda Natuaroma y las experiencias en Nubaria.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link
                href="/tienda"
                className="group rounded-[20px] border border-[#CBD8CC] bg-[#FFFFFF]/75 p-5 transition-colors hover:border-[#0F2D23]/40"
              >
                <p className="text-sm font-semibold text-[#0F2D23]">
                  Tienda Natuaroma <span aria-hidden="true">↗</span>
                </p>
                <p className="mt-1.5 text-xs leading-5 text-[#2E473D]">
                  Encuentra algo para tu próximo ritual en casa.
                </p>
              </Link>
              <a
                href="https://nubaria.natuaroma.shop"
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-[20px] border border-[#D8C4AE] bg-[#E7D7C6]/45 p-5 transition-colors hover:border-[#0F2D23]/40"
              >
                <p className="text-sm font-semibold text-[#0F2D23]">
                  Experiencias Nubaria <span aria-hidden="true">↗</span>
                </p>
                <p className="mt-1.5 text-xs leading-5 text-[#2E473D]">
                  Desconexión y naturaleza para volver a ti.
                </p>
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-[24px] border border-[#CBD8CC] bg-[#FFFFFF]/70 p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDE8DE] text-[#0F2D23]">
                  <BalariaIcon name={pillar.icon} size={20} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#0F2D23]">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#2E473D]">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instalación PWA */}
      <section
        className="relative overflow-hidden bg-[#DDE8DE] px-6 py-18 lg:py-24"
        aria-labelledby="install-title"
      >
        <Image
          src="/balaria/patrones/fluidez.svg"
          alt=""
          aria-hidden="true"
          fill
          loading="eager"
          className="pointer-events-none object-cover opacity-20"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="app-eyebrow">En tu celular</p>
            <h2 id="install-title" className="app-heading">
              Siempre a mano, <em className="italic">sin ocupar espacio de más.</em>
            </h2>
            <p className="app-lead">
              {APP_NAME} funciona desde tu navegador y puedes añadirla a la pantalla de inicio para abrir tu pausa en un toque.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/wellness/login"
                className="app-button bg-[#0F2D23] text-[#F6F3EA] hover:bg-[#1B4235]"
              >
                Abrir {APP_NAME}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="balaria-glass p-7 sm:p-9">
            <div className="flex items-center gap-3.5">
              <Image
                src="/balaria/pwa/icon-192-any.png"
                alt={`Ícono de ${APP_NAME}`}
                width={48}
                height={48}
                loading="eager"
                className="h-12 w-12 rounded-2xl shadow-sm"
              />
              <div>
                <h3 className="text-lg font-semibold text-[#0F2D23]">Añadir a pantalla de inicio</h3>
                <p className="text-xs text-[#2E473D]">Lista en menos de 30 segundos</p>
              </div>
            </div>

            <ol className="mt-6 space-y-4 text-sm leading-6 text-[#2E473D]">
              <li className="rounded-2xl bg-[#FFFFFF]/70 p-4">
                <strong className="text-[#0F2D23]">iPhone · Safari:</strong> abre {APP_NAME}, toca Compartir y elige «Añadir a pantalla de inicio».
              </li>
              <li className="rounded-2xl bg-[#FFFFFF]/70 p-4">
                <strong className="text-[#0F2D23]">Android · Chrome:</strong> abre {APP_NAME}, toca el menú del navegador y elige «Instalar app» o «Añadir a pantalla principal».
              </li>
            </ol>
            <p className="mt-5 text-xs leading-5 text-[#2E473D]">
              El nombre del botón puede variar según tu navegador. Necesitas conexión para explorar contenido y guardar tus hábitos.
            </p>
          </div>
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section className="px-6 py-18 lg:py-24" aria-labelledby="faq-title">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.75fr_1.25fr]">
          <div>
            <p className="app-eyebrow">Preguntas frecuentes</p>
            <h2 id="faq-title" className="app-heading">
              Lo esencial, <em className="italic">con claridad.</em>
            </h2>
          </div>

          <div className="divide-y divide-[#CBD8CC]">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-medium text-[#0F2D23] marker:content-none">
                  <span>{faq.question}</span>
                  <span
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DDE8DE] text-lg font-normal text-[#0F2D23] transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pb-2 pt-3.5 text-sm leading-7 text-[#2E473D]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section
        className="balaria-dark relative mx-4 overflow-hidden rounded-[32px] bg-[#0F2D23] px-6 py-18 text-center text-[#F6F3EA] sm:mx-6 lg:py-24"
        aria-labelledby="final-title"
      >
        <Image
          src="/balaria/patrones/petalos.svg"
          alt=""
          aria-hidden="true"
          width={288}
          height={288}
          loading="eager"
          className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 opacity-15"
        />
        <div className="relative mx-auto max-w-2xl">
          <Image
            src="/balaria/logos/isotipo-negativo.svg"
            alt=""
            aria-hidden="true"
            width={56}
            height={47}
            loading="eager"
            className="mx-auto h-11 w-auto"
          />
          <h2
            id="final-title"
            className="mt-6 font-display text-[clamp(2.4rem,5.5vw,4.2rem)] font-medium leading-[1.1] text-[#F6F3EA]"
          >
            Hoy elegiste <em className="font-normal italic">cuidarte.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#DDE8DE]">
            Activa tu código o ingresa a tu espacio personal. Tu pausa empieza aquí.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/wellness/activar"
              className="app-button bg-[#E7D7C6] text-[#0F2D23] hover:bg-[#F6F3EA]"
            >
              Activar con mi código
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/wellness/login"
              className="app-button border border-[#F6F3EA]/45 text-[#F6F3EA] hover:bg-[#F6F3EA]/10"
            >
              Ingresar
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
