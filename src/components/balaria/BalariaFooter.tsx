import Image from 'next/image'
import Link from 'next/link'
import { APP_NAME } from '@/lib/brand'
import { CONTACT_EMAIL } from '@/lib/legal'

interface BalariaFooterProps {
  compact?: boolean
}

export function BalariaFooter({ compact = false }: BalariaFooterProps) {
  const year = new Date().getFullYear()

  if (compact) {
    return (
      <footer
        className="balaria-dark border-t border-[#DDE8DE]/12 bg-[#0B221A] text-[#DDE8DE]"
        aria-label={`Pie de página de ${APP_NAME}`}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-7 text-xs sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/app" className="font-medium text-[#F6F3EA] hover:underline underline-offset-4">
              {APP_NAME}
            </Link>
            <span aria-hidden="true" className="text-[#7EA681]">·</span>
            <Link href="/tienda" className="text-[#C8D8CA] hover:text-[#F6F3EA] transition-colors">
              Tienda Natuaroma
            </Link>
            <a
              href="https://nubaria.natuaroma.shop"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C8D8CA] hover:text-[#F6F3EA] transition-colors"
            >
              NUBARIA at PANABI
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[#C8D8CA]">
            <Link href="/politica-de-datos" className="hover:text-[#F6F3EA] transition-colors">
              Política de datos
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-[#F6F3EA] transition-colors">
              Contacto
            </a>
            <span>© {year} {APP_NAME}</span>
            <span>Desarrollado por Xcala Labs</span>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer
      className="balaria-dark relative overflow-hidden border-t border-[#DDE8DE]/15 bg-[#0B221A] text-[#F6F3EA]"
      aria-label={`Pie de página de ${APP_NAME}`}
    >
      <div className="mx-auto max-w-7xl px-6 pb-10 pt-16 sm:px-8 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_.9fr_1fr] lg:gap-16">
          {/* Identidad Balaria */}
          <div>
            <Image
              src="/balaria/logos/horizontal-negativo.svg"
              alt={APP_NAME}
              width={180}
              height={31}
              loading="lazy"
              className="h-7 w-auto"
            />
            <p className="mt-5 max-w-sm font-display text-2xl font-normal leading-snug text-[#F6F3EA]">
              Tu pausa empieza aquí.
            </p>
            <p className="mt-3 max-w-sm text-sm leading-7 text-[#C8D8CA]">
              Un espacio personal para volver a ti y cultivar equilibrio y vitalidad a tu ritmo, mediante respiración, hábitos, aromas y descanso.
            </p>
          </div>

          {/* Navegación Balaria */}
          <nav aria-label={`Secciones de ${APP_NAME}`} className="space-y-3">
            <p className="text-xs font-medium tracking-[0.14em] text-[#E7D7C6]">
              Espacio {APP_NAME}
            </p>
            <ul className="space-y-2.5 text-sm text-[#DDE8DE]">
              <li>
                <a href="#ritual" className="transition-colors duration-200 hover:text-[#F6F3EA] hover:underline underline-offset-4">
                  Ritual en tres momentos
                </a>
              </li>
              <li>
                <a href="#biblioteca" className="transition-colors duration-200 hover:text-[#F6F3EA] hover:underline underline-offset-4">
                  Biblioteca y respiración
                </a>
              </li>
              <li>
                <a href="#habitos" className="transition-colors duration-200 hover:text-[#F6F3EA] hover:underline underline-offset-4">
                  Hábitos sin presión
                </a>
              </li>
              <li>
                <a href="#activar" className="transition-colors duration-200 hover:text-[#F6F3EA] hover:underline underline-offset-4">
                  Cómo acceder con tu compra
                </a>
              </li>
              <li>
                <Link href="/wellness/registro" className="transition-colors duration-200 hover:text-[#F6F3EA] hover:underline underline-offset-4">
                  Crear cuenta
                </Link>
              </li>
              <li>
                <Link href="/wellness/login" className="transition-colors duration-200 hover:text-[#F6F3EA] hover:underline underline-offset-4">
                  Ingresar
                </Link>
              </li>
            </ul>
          </nav>

          {/* Ecosistema discreto */}
          <nav aria-label="Ecosistema relacionado" className="space-y-4">
            <p className="text-xs font-medium tracking-[0.14em] text-[#E7D7C6]">
              Del mismo ecosistema
            </p>
            <div className="space-y-4 border-t border-[#DDE8DE]/15 pt-4">
              <div>
                <Link
                  href="/tienda"
                  className="inline-flex items-center gap-1.5 font-display text-xl text-[#F6F3EA] transition-colors duration-200 hover:text-[#E7D7C6]"
                >
                  <span>Natuaroma</span>
                  <span aria-hidden="true" className="text-sm">↗</span>
                </Link>
                <p className="mt-1 text-xs leading-6 text-[#C8D8CA]">
                  Aromas y objetos cotidianos para acompañar tus rituales en casa.
                </p>
              </div>
              <div className="border-t border-[#DDE8DE]/12 pt-4">
                <a
                  href="https://nubaria.natuaroma.shop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-display text-xl text-[#F6F3EA] transition-colors duration-200 hover:text-[#E7D7C6]"
                >
                  <span>NUBARIA at PANABI</span>
                  <span aria-hidden="true" className="text-sm">↗</span>
                </a>
                <p className="mt-1 text-xs leading-6 text-[#C8D8CA]">
                  Santuario de naturaleza, pausa y bienestar sensorial.
                </p>
              </div>
            </div>
          </nav>
        </div>

        {/* Wordmark monumental decorativo (BALARIA Sans exclusivamente como recurso gráfico) */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-16 select-none overflow-hidden border-t border-[#DDE8DE]/12 pt-10"
        >
          <Image
            src="/balaria/logos/logotipo-negativo.svg"
            alt=""
            width={1200}
            height={162}
            loading="lazy"
            className="h-auto w-full opacity-[0.11]"
          />
        </div>

        {/* Barra legal y retorno */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#DDE8DE]/15 pt-7 text-xs text-[#C8D8CA] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>© {year} {APP_NAME}. Todos los derechos reservados.</span>
            <span>Desarrollado por Xcala Labs</span>
            <Link href="/politica-de-datos" className="transition-colors hover:text-[#F6F3EA] hover:underline underline-offset-4">
              Política de datos
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-[#F6F3EA] hover:underline underline-offset-4">
              Contacto
            </a>
          </div>
          <a
            href="#inicio-balaria"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[#DDE8DE] transition-colors hover:text-[#F6F3EA]"
          >
            <span>Volver arriba</span>
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
