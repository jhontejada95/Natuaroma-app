import Link from 'next/link'
import { APP_NAME } from '@/lib/brand'
import { CONTACT_EMAIL } from '@/lib/legal'

const channels = [
  { href: '/tienda', name: 'Tienda Natuaroma', description: 'Productos para tus rituales cotidianos.' },
  { href: '/app', name: APP_NAME, description: 'Tu pausa empieza aquí. Respiración, hábitos y rituales.' },
  { href: 'https://nubaria.natuaroma.shop', name: 'NUBARIA at PANABI', description: 'Una experiencia de naturaleza y pausa.' },
]

export function SiteFooter() {
  return (
    <footer className="site-footer mt-24 bg-[#223426] text-[#f3f0eb]" aria-label="Pie de página Natuaroma">
      <div className="mx-auto max-w-7xl px-6 pb-9 pt-16 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[.8fr_2.2fr] lg:gap-20">
          <div><p className="font-display text-3xl italic">Natuaroma</p><p className="mt-4 max-w-xs text-sm leading-7 text-[#c8d3c6]">Tres formas de hacer espacio para lo que se siente bien.</p></div>
          <nav aria-label="Proyectos Natuaroma" className="grid gap-8 sm:grid-cols-3">
            {channels.map((channel) => <div key={channel.href} className="border-t border-white/25 pt-4"><Link href={channel.href} className="font-display text-xl hover:underline hover:underline-offset-4">{channel.name} <span aria-hidden="true">↗</span></Link><p className="mt-3 text-sm leading-6 text-[#c8d3c6]">{channel.description}</p></div>)}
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
        <p className="mt-8 text-xs text-[#afbfac]">© {new Date().getFullYear()} Natuaroma. Hecho en Colombia.</p>
      </div>
    </footer>
  )
}
