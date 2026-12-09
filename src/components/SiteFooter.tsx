import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'
import { CONTACT_EMAIL } from '@/lib/legal'

const channels = [
  { href: '/tienda', name: 'Tienda Natuaroma', description: 'Productos para tus rituales cotidianos.' },
  { href: '/app', name: APP_NAME, description: 'Tu pausa empieza aquí. Respiración, hábitos y rituales.' },
  { href: 'https://nubaria.natuaroma.shop', name: 'NUBARIA at PANABI', description: 'Una experiencia de naturaleza y pausa.' },
]

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer nat-footer bg-[#223426] text-[#f3f0eb]" aria-label="Pie de página Natuaroma">
      {/* Escritorio: intacto */}
      <div className="mx-auto hidden max-w-7xl px-6 pb-9 pt-16 md:block lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[.8fr_2.2fr] lg:gap-20">
          <div>
            <p className="font-display text-4xl italic">Natuaroma</p>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[#c8d3c6]">Aromas y objetos para habitar a tu manera.</p>
            <p className="mt-8 text-xs uppercase tracking-[.18em] text-[#c8d3c6]">Hecho en Colombia</p>
          </div>
          <nav aria-label="Proyectos Natuaroma" className="grid gap-8 sm:grid-cols-3">
            {channels.map((channel) => (
              <div key={channel.href} className="border-t border-white/25 pt-4">
                <Link href={channel.href} className="font-display text-xl hover:underline hover:underline-offset-4">
                  {channel.name} <span aria-hidden="true">↗</span>
                </Link>
                <p className="mt-3 text-sm leading-6 text-[#c8d3c6]">{channel.description}</p>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-16 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/20 pt-7 text-sm text-[#d9e1d5]">
          <Link href="/nosotros" className="hover:underline">Nosotros</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline">Contacto</a>
          <a href="https://instagram.com/natuaroma" target="_blank" rel="noopener noreferrer" className="hover:underline">Instagram</a>
          <Link href="/politica-de-datos" className="hover:underline">Política de datos</Link>
          <Link href="/terminos" className="hover:underline">Términos de compra</Link>
          <Link href="/envios-y-devoluciones" className="hover:underline">Envíos y devoluciones</Link>
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-3 text-xs text-[#afbfac]">
          <p>© {year} Natuaroma. Hecho en Colombia.</p>
          <a href="https://xcalalabs.lat" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline focus-visible:text-white">
            Desarrollado por Xcala Labs
          </a>
        </div>
      </div>

      {/* Móvil: 5 secciones plegables + una sola línea de legales */}
      <div className="px-5 pb-8 pt-10 md:hidden">
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <p className="font-display text-3xl italic">Natuaroma</p>
          <p className="text-[11px] uppercase tracking-[.16em] text-[#c8d3c6]">Hecho en Colombia</p>
        </div>

        <nav aria-label="Enlaces del pie de página" className="divide-y divide-white/15 border-y border-white/15">
          <details className="nat-footer-acc group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold text-[#f3f0eb]">
              <span>Natuaroma</span>
              <ChevronDown size={17} aria-hidden="true" className="text-[#c8d3c6] transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="space-y-2 pb-4 text-sm text-[#c8d3c6]">
              <p className="leading-6">Aromas y objetos para habitar a tu manera, destilados en Salento desde 1991.</p>
              <Link href="/nosotros" className="block py-1 text-[#f3f0eb] underline underline-offset-4">
                Nosotros
              </Link>
            </div>
          </details>

          <details className="nat-footer-acc group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold text-[#f3f0eb]">
              <span>Tienda</span>
              <ChevronDown size={17} aria-hidden="true" className="text-[#c8d3c6] transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="flex flex-col gap-2 pb-4 text-sm text-[#c8d3c6]">
              <Link href="/tienda" className="py-1 text-[#f3f0eb]">Ver toda la tienda</Link>
              <Link href="/tienda#coleccion" className="py-1 text-[#f3f0eb]">Colecciones</Link>
              <Link href="/envios-y-devoluciones" className="py-1 text-[#f3f0eb]">Envíos y devoluciones</Link>
            </div>
          </details>

          <details className="nat-footer-acc group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold text-[#f3f0eb]">
              <span>{APP_NAME}</span>
              <ChevronDown size={17} aria-hidden="true" className="text-[#c8d3c6] transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="flex flex-col gap-2 pb-4 text-sm text-[#c8d3c6]">
              <p className="leading-6">Tu pausa empieza aquí. Respiración, guías y rituales con tus productos.</p>
              <Link href="/app" className="py-1 text-[#f3f0eb]">Conocer {APP_NAME}</Link>
              <Link href="/wellness/login" className="py-1 text-[#f3f0eb]">Entrar a {APP_NAME}</Link>
            </div>
          </details>

          <details className="nat-footer-acc group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold text-[#f3f0eb]">
              <span>Nubaria</span>
              <ChevronDown size={17} aria-hidden="true" className="text-[#c8d3c6] transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="flex flex-col gap-2 pb-4 text-sm text-[#c8d3c6]">
              <p className="leading-6">NUBARIA at PANABI: una experiencia de naturaleza y pausa.</p>
              <a href="https://nubaria.natuaroma.shop" target="_blank" rel="noopener noreferrer" className="py-1 text-[#f3f0eb] underline underline-offset-4">
                Visitar NUBARIA
              </a>
            </div>
          </details>

          <details className="nat-footer-acc group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold text-[#f3f0eb]">
              <span>Contacto</span>
              <ChevronDown size={17} aria-hidden="true" className="text-[#c8d3c6] transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="flex flex-col gap-2 pb-4 text-sm text-[#c8d3c6]">
              <a href={`mailto:${CONTACT_EMAIL}`} className="py-1 text-[#f3f0eb]">{CONTACT_EMAIL}</a>
              <a href="https://instagram.com/natuaroma" target="_blank" rel="noopener noreferrer" className="py-1 text-[#f3f0eb]">
                Instagram @natuaroma
              </a>
            </div>
          </details>
        </nav>

        <div className="mt-6 flex flex-nowrap items-center justify-center gap-2 overflow-x-auto whitespace-nowrap text-[11px] text-[#d9e1d5]">
          <Link href="/politica-de-datos" className="hover:underline">Datos</Link>
          <span aria-hidden="true" className="opacity-50">·</span>
          <Link href="/terminos" className="hover:underline">Términos</Link>
          <span aria-hidden="true" className="opacity-50">·</span>
          <Link href="/envios-y-devoluciones" className="hover:underline">Envíos</Link>
          <span aria-hidden="true" className="opacity-50">·</span>
          <span>© {year} Natuaroma</span>
        </div>
        <p className="mt-3 text-center text-[11px] text-[#afbfac]">
          <a href="https://xcalalabs.lat" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
            Desarrollado por Xcala Labs
          </a>
        </p>
      </div>
    </footer>
  )
}
