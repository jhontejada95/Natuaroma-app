import type { Metadata } from 'next'
import Link from 'next/link'
import { moments } from '@/lib/storeMoments'
import { buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Momentos Natuaroma: aromas botánicos en casa | Natuaroma',
  description:
    'Descubre cuatro escenas cotidianas con aceites esenciales y aromas de Natuaroma: lavanda, Siete Yerbas, romero y ciprés para habitar tu espacio.',
  path: '/momentos',
})

export default function MomentosPage() {
  return <main className="storefront nat-moment-page mx-auto max-w-[1500px] px-6 py-20 text-primary sm:px-12">
    <p className="nat-eyebrow">Momentos Natuaroma</p>
    <h1 className="mt-5 font-display text-[clamp(3rem,7vw,6rem)] leading-tight">Así se vive <em>Natuaroma.</em></h1>
    <p className="mt-6 max-w-xl text-lg leading-8">Cuatro escenas de nuestra colección para ver a tu ritmo.</p>
    <div className="nat-moment-grid mt-12">
      {moments.map(moment => <article key={moment.product} className="nat-moment-grid-item">
        <video src={moment.src} poster={moment.poster} controls muted playsInline preload="none" aria-label={moment.title} />
        <h2>{moment.title}</h2><p>{moment.caption}</p>
        <Link className="nat-link" href={`/productos/${moment.product}`}>Conocer el producto ↗</Link>
      </article>)}
    </div>
  </main>
}
