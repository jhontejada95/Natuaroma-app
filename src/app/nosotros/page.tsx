import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowUpRight, Leaf, HandHeart, PackageCheck } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Nosotros — Natuaroma',
  description: 'Conoce el origen, el oficio y la mirada botánica detrás de Natuaroma, una marca colombiana de aromas y productos cotidianos.',
}

const principles = [
  { icon: Leaf, title: 'Inspiración botánica', text: 'Observamos los aromas y paisajes cercanos como punto de partida para cada colección.' },
  { icon: HandHeart, title: 'Oficio artesanal', text: 'Valoramos la elaboración atenta y el carácter propio de cada producto.' },
  { icon: PackageCheck, title: 'Información clara', text: 'Queremos que conozcas el producto, su precio y el costo de entrega antes de pagar.' },
]

export default function NosotrosPage() {
  return <main className="storefront overflow-x-hidden bg-background text-on-surface">
    <section className="grid min-h-[70vh] lg:grid-cols-2">
      <div className="store-hero flex flex-col justify-center px-6 py-20 text-white sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <p className="text-sm text-[#d7e3d7]">Natuaroma · Nuestra historia</p>
        <h1 className="mt-8 font-display text-[clamp(3.4rem,7vw,7rem)] leading-[1.04] tracking-[-.035em]">La naturaleza<br/>en lo <em>cotidiano.</em></h1>
        <p className="mt-8 max-w-xl text-lg leading-8 text-[#e3ede2]">Somos una marca colombiana de aromas y productos para el hogar y el cuidado cotidiano. Nos interesa lo que un gesto sencillo puede hacer por la manera en que habitamos un espacio.</p>
      </div>
      <div className="store-editorial-image relative min-h-[420px] bg-[#d9e1d3]"><Image src="/products/ambientador-siete-yerbas-estudio-1.webp" alt="Ambientador Siete Yerbas de Natuaroma" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover"/></div>
    </section>
    <section className="mx-auto grid max-w-[1500px] gap-12 px-6 py-20 sm:px-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-24 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28">
      <div><p className="text-sm text-on-surface-variant">La historia</p><h2 className="mt-4 font-display text-[clamp(2.8rem,5vw,5rem)] leading-[1.1] text-primary">Una marca que nace de la <em>curiosidad por los aromas.</em></h2></div>
      <div className="space-y-6 border-t border-outline-variant pt-7 text-lg leading-8 text-on-surface-variant"><p>Natuaroma reúne aceites esenciales, aromas para los espacios y otros productos pensados para acompañar momentos de todos los días. La colección invita a elegir por afinidad: por un aroma, una textura o la manera en que quieres sentir tu casa.</p><p>El paisaje de Salento y la riqueza botánica colombiana forman parte de nuestro imaginario. Esa inspiración convive con una pregunta práctica: ¿cómo hacer que la experiencia de elegir y comprar sea clara y cercana?</p><p>Seguimos construyendo esta historia. Por eso preferimos mostrar lo que sabemos de cada producto y completar la información que aún está por documentar.</p></div>
    </section>
    <section className="bg-surface-container-low px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28">
      <div className="mx-auto max-w-[1500px]"><p className="text-sm text-on-surface-variant">El laboratorio y el proceso</p><h2 className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,5vw,5rem)] leading-tight text-primary">Del interés botánico a un <em>producto propio.</em></h2><p className="mt-6 max-w-2xl leading-8 text-on-surface-variant">Cada referencia pasa por decisiones de aroma, presentación y uso. La ficha de producto reúne la descripción confirmada; el detalle técnico de formulación se incorpora cuando esté disponible.</p>
      <div className="mt-12 grid gap-5 md:grid-cols-3">{[
        { title: 'Explorar', text: 'Buscamos perfiles aromáticos y formas de uso que tengan sentido en la vida diaria.', image: '/products/aceite-romero.webp' },
        { title: 'Elaborar', text: 'El trabajo artesanal da forma a los productos de la colección.', image: '/products/aceite-lavanda.webp' },
        { title: 'Compartir', text: 'Presentamos cada referencia con la información disponible para elegir con calma.', image: '/products/shampoo-romero.webp' },
      ].map((item) => <article key={item.title} className="bg-background"><div className="store-editorial-image relative aspect-[4/3] overflow-hidden bg-[#e7ebe1]"><Image src={item.image} alt={`Producto Natuaroma: ${item.title.toLowerCase()}`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover"/></div><div className="p-6"><h3 className="font-display text-2xl text-primary">{item.title}</h3><p className="mt-3 leading-7 text-on-surface-variant">{item.text}</p></div></article>)}</div></div>
    </section>
    <section className="mx-auto max-w-[1500px] px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28"><h2 className="font-display text-[clamp(2.8rem,5vw,5rem)] text-primary">Lo que nos <em>guía.</em></h2><div className="mt-10 grid gap-5 md:grid-cols-3">{principles.map(({ icon: Icon, title, text }) => <article key={title} className="border-t border-primary p-6 pl-0"><Icon size={28} className="text-primary" aria-hidden="true"/><h3 className="mt-6 font-display text-2xl text-primary">{title}</h3><p className="mt-3 leading-7 text-on-surface-variant">{text}</p></article>)}</div></section>
    <section className="grid bg-primary text-white lg:grid-cols-2"><div className="px-6 py-16 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24"><p className="text-sm text-[#d7e3d7]">Nuestra mirada ambiental</p><h2 className="mt-4 font-display text-4xl sm:text-5xl">Cuidar empieza por <em>prestar atención.</em></h2><p className="mt-6 max-w-xl leading-8 text-[#e3ede2]">Queremos revisar materiales, presentación y decisiones de empaque con responsabilidad. Publicaremos compromisos concretos cuando estén medidos y documentados.</p></div><div className="relative min-h-[360px] bg-[#d9e1d3]"><Image src="/products/aromatica-limoncillo.webp" alt="Aromática de limoncillo Natuaroma" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover"/></div></section>
    <section className="mx-auto grid max-w-[1500px] gap-10 px-6 py-20 sm:px-12 lg:grid-cols-2 lg:gap-20 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28"><div><p className="text-sm text-on-surface-variant">Las personas</p><h2 className="mt-4 font-display text-4xl text-primary sm:text-5xl">Un proyecto hecho <em>por personas.</em></h2></div><div className="border-t border-outline-variant pt-6"><p className="leading-8 text-on-surface-variant">Detrás de cada producto hay trabajo y decisiones compartidas. El equipo reúne miradas de producto, oficio y atención a quienes eligen Natuaroma.</p><div className="mt-7 grid gap-3 sm:grid-cols-2">{/* Editar al confirmar nombre, rol y retrato de cada integrante. */}<div className="border border-outline-variant bg-surface-container-low p-5"><span className="font-display text-xl text-primary">Producto y creación</span><p className="mt-2 text-sm text-on-surface-variant">Equipo Natuaroma</p></div><div className="border border-outline-variant bg-surface-container-low p-5"><span className="font-display text-xl text-primary">Tienda y experiencia</span><p className="mt-2 text-sm text-on-surface-variant">Equipo Natuaroma</p></div></div></div></section>
    <section className="bg-surface-container-low px-6 py-20 text-center sm:px-12"><h2 className="font-display text-4xl text-primary sm:text-5xl">Encuentra tu próximo <em>aroma.</em></h2><p className="mx-auto mt-5 max-w-xl leading-7 text-on-surface-variant">Explora la colección o descubre Balaria, el espacio personal que conecta los rituales cotidianos con nuevas formas de pausa.</p><div className="mt-8 flex flex-wrap justify-center gap-5"><Link href="/tienda" className="store-button inline-flex min-h-12 items-center gap-3 bg-primary px-6 py-3 font-semibold text-white">Ir a la tienda <ArrowUpRight size={18}/></Link><Link href="/app" className="store-text-link inline-flex min-h-12 items-center gap-2 text-primary underline">Conocer Balaria <ArrowUpRight size={18}/></Link></div></section>
  </main>
}
