export const revalidate = 3600

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, MoveRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { ProductCard } from '@/components/ProductCard'
import { HeroDepth } from '@/components/HeroDepth'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: products } = await supabase.from('products').select('*, categories(name)')
    .eq('status', 'active').order('created_at', { ascending: false }).limit(4)
  const { data: categories } = await supabase.from('categories').select('id, name').order('name')

  return (
    <main className="storefront bg-background text-on-surface overflow-x-hidden">
      <section className="store-hero mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[49%_51%] border-b border-outline-variant">
        <HeroDepth />
        <div className="flex flex-col justify-center px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28">
          <p className="mb-8 text-sm text-on-surface-variant">Natuaroma · Objetos para tus rituales cotidianos</p>
          <h1 className="font-display text-[clamp(3.4rem,7.4vw,7.2rem)] leading-[1.04] tracking-[-0.035em] text-primary">
            La naturaleza<br />tiene otra<br /><em className="font-normal">forma de estar.</em>
          </h1>
          <p className="mt-8 max-w-lg text-base leading-7 text-on-surface-variant sm:text-lg">
            Natuaroma es una tienda colombiana de aceites esenciales, aromas para el hogar y productos de cuidado cotidiano. Para quienes disfrutan elegir con calma lo que acompaña su casa y sus rituales.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link href="/tienda" className="store-button inline-flex min-h-12 items-center gap-6 bg-primary px-7 py-3 text-sm font-semibold text-white">
              Explorar la colección <MoveRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/nosotros" className="store-text-link inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-primary">
              Nuestra historia <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="store-editorial-image relative min-h-[460px] bg-[#d8d4c9] lg:min-h-[760px]">
          <Image src="/products/aceite-cipres.webp" alt="Aceite esencial de ciprés Natuaroma" fill priority sizes="(max-width: 1024px) 100vw, 51vw" className="object-cover" />
          <div className="absolute bottom-6 left-6 bg-background/95 px-5 py-4 text-sm text-primary sm:bottom-10 sm:left-10">
            Colección botánica <span className="ml-4 font-display italic">Hecha para sentir</span>
          </div>
        </div>
      </section>

      <div className="store-marquee" aria-label="Hecho en Colombia, inspiración botánica, compra con claridad"><div className="store-marquee-track" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <span key={i}>Hecho en Colombia &nbsp; ✳ &nbsp; Inspiración botánica &nbsp; ✳ &nbsp; Compra con claridad &nbsp; ✳</span>)}</div></div>
      <section className="mx-auto max-w-[1600px] px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]" aria-labelledby="categorias-title">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5 border-b border-outline-variant pb-7">
          <div><p className="text-sm text-on-surface-variant">Explora a tu manera</p><h2 id="categorias-title" className="mt-2 font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-tight text-primary">Cada espacio tiene <em>su aroma.</em></h2></div>
          <Link href="/tienda" className="store-text-link inline-flex min-h-11 items-center gap-2 font-semibold text-primary">Toda la tienda <ArrowUpRight size={18} /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(categories ?? []).map((category) => <Link key={category.id} href={`/tienda?categoria=${encodeURIComponent(category.name)}`} className="group flex min-h-44 flex-col justify-between border border-outline-variant bg-surface-container-low p-6 transition-[transform,background-color] duration-200 hover:-translate-y-1 hover:bg-primary-fixed/30 focus-visible:outline-2 focus-visible:outline-primary"><span className="font-display text-2xl text-primary">{category.name}</span><span className="flex items-center justify-between text-sm text-on-surface-variant">Explorar <ArrowUpRight size={18} className="text-primary transition-transform group-hover:translate-x-1" /></span></Link>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28">
        <div className="mb-10 flex flex-col items-start justify-between gap-5 border-b border-outline-variant pb-8 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-[clamp(2.6rem,5vw,5rem)] leading-tight tracking-[-0.025em] text-primary">Una colección para <em>habitar.</em></h2>
            <p className="mt-3 max-w-xl text-on-surface-variant">Encuentra el aroma y el objeto que se siente propio.</p>
          </div>
          <Link href="/tienda" className="store-text-link inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">Ver todo <ArrowUpRight size={17} /></Link>
        </div>
        {products?.length ? (
          <div className="store-horizontal">
            {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
          </div>
        ) : <p className="py-14 font-display text-2xl italic text-primary">Próximamente, nuevos aromas.</p>}
      </section>

      <section className="grid lg:grid-cols-2 bg-primary text-white">
        <div className="store-editorial-image relative min-h-[360px] lg:min-h-[580px]">
          <Image src="/products/aceite-romero.webp" alt="Aceite de romero Natuaroma" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
          <h2 className="font-display text-[clamp(2.6rem,5vw,5rem)] leading-[1.1] tracking-[-0.025em]">Pequeños gestos.<br /><em className="font-normal">Espacios propios.</em></h2>
          <p className="mt-7 max-w-lg leading-7 text-[#e4eee3]">Un aroma en la habitación. Un momento para volver a lo que te rodea. Elige cómo quieres vivir tu ritual.</p>
          <Link href="/app" className="store-text-link mt-8 inline-flex min-h-12 w-fit items-center gap-2 border-b border-[#d5e5d3] text-sm font-semibold text-white">Conoce Balaria <ArrowUpRight size={17} /></Link>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1600px] gap-12 px-6 py-20 sm:px-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-24 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28" aria-labelledby="proceso-title">
        <div className="store-pin"><p className="text-sm text-on-surface-variant">Nuestra manera de crear</p><h2 id="proceso-title" className="mt-4 font-display text-[clamp(2.7rem,5vw,5rem)] leading-[1.1] text-primary">Del laboratorio <em>a tu casa.</em></h2><Link href="/nosotros" className="store-text-link mt-7 inline-flex min-h-11 items-center gap-2 border-b border-primary font-semibold text-primary">Conoce nuestra historia <ArrowUpRight size={18}/></Link></div>
        <div className="divide-y divide-outline-variant border-y border-outline-variant">
          <div className="grid gap-3 py-6 sm:grid-cols-[10rem_1fr]"><h3 className="font-display text-2xl text-primary">Origen</h3><p className="leading-7 text-on-surface-variant">Una marca hecha en Colombia, con inspiración botánica y una mirada cercana a los paisajes de Salento.</p></div>
          <div className="grid gap-3 py-6 sm:grid-cols-[10rem_1fr]"><h3 className="font-display text-2xl text-primary">Oficio</h3><p className="leading-7 text-on-surface-variant">La elaboración artesanal da carácter a la colección. Cada producto tiene su propia forma de acompañar el día.</p></div>
          <div className="grid gap-3 py-6 sm:grid-cols-[10rem_1fr]"><h3 className="font-display text-2xl text-primary">Elección</h3><p className="leading-7 text-on-surface-variant">En la ficha encuentras el precio y la información disponible; el envío se calcula antes de pagar.</p></div>
        </div>
      </section>
      <section className="bg-surface-container-low px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28" aria-labelledby="faq-store-title">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[.8fr_1.2fr]"><h2 id="faq-store-title" className="font-display text-4xl text-primary sm:text-5xl">Antes de elegir</h2><div className="divide-y divide-outline-variant border-y border-outline-variant">
          <details className="group py-5"><summary className="cursor-pointer font-semibold text-primary">¿Cómo conozco el costo de envío?</summary><p className="mt-3 leading-7 text-on-surface-variant">Al ingresar el departamento de entrega en el checkout verás el costo antes de ir a Mercado Pago.</p></details>
          <details className="group py-5"><summary className="cursor-pointer font-semibold text-primary">¿Dónde puedo ver los ingredientes y recomendaciones de uso?</summary><p className="mt-3 leading-7 text-on-surface-variant">La información disponible está en cada ficha. Para detalles no publicados, escríbenos antes de comprar.</p></details>
          <details className="group py-5"><summary className="cursor-pointer font-semibold text-primary">¿Cómo funcionan los cambios y devoluciones?</summary><p className="mt-3 leading-7 text-on-surface-variant">Consulta las condiciones completas en <Link className="underline" href="/envios-y-devoluciones">envíos y devoluciones</Link>.</p></details>
        </div></div>
      </section>
      <section className="grid bg-[#e8eee5] lg:grid-cols-2"><div className="px-6 py-16 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24"><h2 className="font-display text-[clamp(2.7rem,5vw,5rem)] leading-tight text-primary">Un aroma en casa.<br/><em>Una pausa para ti.</em></h2><p className="mt-6 max-w-lg leading-7 text-on-surface-variant">Balaria reúne prácticas cotidianas de respiración y hábitos en un espacio personal.</p><Link href="/app" className="store-text-link mt-7 inline-flex min-h-11 items-center gap-2 border-b border-primary font-semibold text-primary">Descubrir Balaria <ArrowUpRight size={18}/></Link></div><div className="border-t border-primary/15 px-6 py-16 sm:px-12 lg:border-l lg:border-t-0 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24"><h2 className="font-display text-[clamp(2.7rem,5vw,5rem)] leading-tight text-primary">Y cuando quieras ir <em>más lejos.</em></h2><p className="mt-6 max-w-lg leading-7 text-on-surface-variant">NUBARIA at PANABI propone una experiencia sensorial en un santuario de naturaleza.</p><a href="https://nubaria.natuaroma.shop" target="_blank" rel="noopener noreferrer" className="store-text-link mt-7 inline-flex min-h-11 items-center gap-2 border-b border-primary font-semibold text-primary">Conocer NUBARIA <ArrowUpRight size={18}/></a></div></section>
      <section className="mx-auto max-w-[1600px] px-6 py-16 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="grid gap-8 border-t border-outline-variant pt-8 text-sm text-on-surface-variant sm:grid-cols-3">
          <p><strong className="block font-display text-xl font-normal text-primary">Hecho en Colombia</strong> Productos de origen cercano.</p>
          <p><strong className="block font-display text-xl font-normal text-primary">Compra con claridad</strong> Costos de envío antes de pagar.</p>
          <p><strong className="block font-display text-xl font-normal text-primary">Pago protegido</strong> Procesado a través de Mercado Pago.</p>
        </div>
      </section>
    </main>
  )
}
