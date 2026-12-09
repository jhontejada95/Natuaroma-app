export const revalidate = 3600

import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, Droplets, Leaf, MoveRight, Wind } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { buildPageMetadata } from '@/lib/seo'
import { HeroDepth } from '@/components/HeroDepth'
import { CampaignCarousel } from '@/components/CampaignCarousel'
import { ProductRail } from '@/components/ProductRail'
import { StoreMoments } from '@/components/StoreMoments'
import { ExpertSection } from '@/components/ExpertSection'
import { IngredientVisual } from '@/components/IngredientVisual'
import { ingredients } from '@/lib/storeIngredients'
import hooks from '@/lib/storeHooks.json'

const spaces = hooks.microcopys_tienda.explora_tu_manera_4_espacios.cards_4_espacios
const spaceImages = ['/campaigns/lavanda.webp', '/ingredientes/romero.webp', '/ingredientes/eucalipto.webp', '/products/ambientador-siete-yerbas-foto-1.webp']
const MARQUEE_TEXT = 'Hecho en Colombia · Inspiración botánica · Destilado en Salento desde 1991'

export const metadata: Metadata = buildPageMetadata({
  title: 'Natuaroma — Aceites esenciales y aromas para tu hogar',
  description:
    'Aceites esenciales, aromas para el hogar y cuidado cotidiano destilados al vapor en Salento, Quindío. Envíos a toda Colombia y pago seguro.',
  path: '/',
  keywords: ['aceites esenciales', 'aromas para el hogar', 'cuidado cotidiano', 'Natuaroma', 'Colombia'],
})

export default async function HomePage() {
  const supabase = await createClient()
  const { data: products } = await supabase.from('products').select('*, categories(name)')
    .eq('status', 'active').eq('visible_natuaroma', true).order('created_at', { ascending: false }).limit(4)

  return (
    <main className="storefront bg-background text-on-surface overflow-x-hidden">
      <CampaignCarousel />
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
          <div className="mt-10 flex flex-wrap items-center gap-4 sm:gap-6">
            <Link href="/tienda" className="store-button inline-flex min-h-12 items-center gap-6 bg-primary px-7 py-3 text-sm font-semibold text-white">
              Explorar la colección <MoveRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/nosotros" className="nat-btn-secondary-dark">
              Nuestra historia
            </Link>
          </div>
        </div>
        <div className="store-editorial-image relative min-h-[460px] bg-[#d8d4c9] lg:min-h-[760px]">
          <Image src="/products/aceite-cipres.webp" alt="Aceite esencial de ciprés Natuaroma" fill priority fetchPriority="high" sizes="(max-width: 1024px) 100vw, 51vw" className="object-cover" />
          <div className="absolute bottom-6 left-6 bg-background/95 px-5 py-4 text-sm text-primary sm:bottom-10 sm:left-10">
            Colección botánica <span className="ml-4 font-display italic">Hecha para sentir</span>
          </div>
        </div>
      </section>

      <div className="store-marquee" aria-label={MARQUEE_TEXT}>
        <div className="store-marquee-track" aria-hidden="true">
          {[0, 1].map((groupIndex) => (
            <div key={groupIndex} className="store-marquee-group">
              {Array.from({ length: 4 }, (_, i) => (
                <span key={i} className="store-marquee-item">
                  Hecho en Colombia &nbsp;·&nbsp; Inspiración botánica &nbsp;·&nbsp; Destilado en Salento desde 1991 &nbsp;·&nbsp;
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section data-reveal="" className="mx-auto max-w-[1600px] px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]" aria-labelledby="categorias-title">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5 border-b border-outline-variant pb-7">
          <div>
            <p className="text-sm text-on-surface-variant">Explora a tu manera</p>
            <h2 id="categorias-title" className="mt-2 font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-tight text-primary">Cada espacio tiene <em>su aroma.</em></h2>
            <p className="mt-3 max-w-2xl text-on-surface-variant">{hooks.microcopys_tienda.explora_tu_manera_4_espacios.subtitulo}</p>
          </div>
          <Link href="/tienda" className="nat-btn-secondary">Toda la tienda</Link>
        </div>
        <div className="nat-space-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {spaces.map((space, i) => (
            <Link key={space.id} href={`/productos/${space.slugs_relacionados[0]}`} className={`nat-space-card nat-space-card-${i + 1} group focus-visible:outline-2 focus-visible:outline-primary`}>
              <span className="nat-space-photo"><Image src={spaceImages[i]} alt="" fill loading="lazy" sizes="(max-width: 640px) 92vw, (max-width: 1024px) 48vw, 25vw" className="object-cover" /></span>
              <span className="nat-space-copy"><small>{space.espacio}</small><strong>{space.titulo_card}</strong><span>{space.hook_en_card}</span><span className="nat-space-cta">{space.cta}<ArrowUpRight size={17} aria-hidden="true" /></span></span>
            </Link>
          ))}
        </div>
      </section>

      <section data-reveal="" className="mx-auto max-w-[1600px] px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28">
        <div className="mb-10 flex flex-col items-start justify-between gap-5 border-b border-outline-variant pb-8 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-[clamp(2.6rem,5vw,5rem)] leading-tight tracking-[-0.025em] text-primary">Una colección para <em>habitar.</em></h2>
            <p className="mt-3 max-w-xl text-on-surface-variant">Encuentra el aroma y el objeto que se siente propio.</p>
          </div>
          <Link href="/tienda" className="nat-btn-secondary">Ver todo</Link>
        </div>
        {products?.length ? (
          <ProductRail products={products} />
        ) : (
          <div className="py-14">
            <p className="font-display text-2xl italic text-primary">Encuentra un aroma para tu espacio.</p>
            <Link href="/tienda" className="nat-btn-secondary mt-5">Explorar la colección</Link>
          </div>
        )}
      </section>

      <StoreMoments />

      <section data-reveal="" className="nat-ingredients" aria-labelledby="ingredients-title">
        <div className="nat-section-head">
          <h2 id="ingredients-title">Ingredientes.</h2>
          <p>Conoce las plantas que aparecen en nuestra colección.</p>
        </div>
        <div className="nat-ingredient-grid">
          {ingredients.map(ingredient => (
            <Link key={ingredient.slug} href={`/ingredientes/${ingredient.slug}`} className="nat-ingredient-card">
              <IngredientVisual slug={ingredient.slug} name={ingredient.name} />
              <span>{ingredient.name} <ArrowUpRight size={18} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </section>

      <ExpertSection />

      <section data-reveal="" className="nat-home-balaria grid items-center bg-primary text-white lg:grid-cols-2" aria-labelledby="home-balaria-title">
        <div className="order-2 flex flex-col justify-center px-6 pb-12 pt-4 sm:px-12 lg:order-1 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c7d9c6]">Conoce Balaria</p>
          <h2 id="home-balaria-title" className="mt-3 font-display text-[clamp(2.1rem,4.6vw,4.4rem)] leading-[1.08] tracking-[-0.025em] lg:mt-4">
            Pequeños gestos.<br /><em className="font-normal">Espacios propios.</em>
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-[#e4eee3] lg:mt-6 lg:text-base lg:leading-7">
            Balaria es la aplicación que acompaña tus productos Natuaroma: hecha para quienes buscan llevar el aroma de casa a pausas cotidianas sin complicaciones.
          </p>
          <ul className="mt-5 space-y-2.5 border-t border-white/15 pt-4 text-[13.5px] font-medium leading-snug text-[#edf4ec] sm:hidden">
            <li className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dce5be]/30 bg-white/10 text-[#dce5be]">
                <Droplets size={17} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span>Tu botica con tus aromas Natuaroma</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dce5be]/30 bg-white/10 text-[#dce5be]">
                <BookOpen size={17} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span>Rituales a tu medida según tu colección</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dce5be]/30 bg-white/10 text-[#dce5be]">
                <Wind size={17} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span>Respiraciones y pausas guiadas</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dce5be]/30 bg-white/10 text-[#dce5be]">
                <Leaf size={17} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span>Recetas, lanzamientos y NUBARIA</span>
            </li>
          </ul>
          <ul className="mt-5 hidden max-w-lg gap-2.5 text-sm leading-6 text-[#d6e4d5] sm:grid sm:grid-cols-2 lg:mt-6">
            <li><strong className="font-semibold text-white">Tu botica en casa:</strong> organiza tus aceites y brumas.</li>
            <li><strong className="font-semibold text-white">Rituales a tu medida:</strong> ideas según lo que ya tienes.</li>
            <li><strong className="font-semibold text-white">Experiencias guiadas:</strong> pausas y respiraciones breves.</li>
            <li><strong className="font-semibold text-white">Novedades:</strong> recetas, lanzamientos y NUBARIA.</li>
          </ul>
          <Link href="/app" className="nat-btn-light mt-6 w-fit lg:mt-8">Conoce Balaria</Link>
        </div>
        <div className="order-1 px-5 pb-4 pt-10 sm:px-12 lg:order-2 lg:py-16 lg:pr-[clamp(3rem,7vw,8rem)] lg:pl-6">
          <div className="nat-balaria-phones-float overflow-hidden rounded-[24px] bg-[#dbe8df] shadow-[0_24px_60px_rgba(8,22,14,0.34)]">
            <Image
              src="/images/conoce-balaria-v2.webp"
              alt="Aplicación Balaria en dos teléfonos reales mostrando Hoy y respiración guiada"
              width={1440}
              height={804}
              loading="lazy"
              sizes="(max-width: 1024px) 92vw, 48vw"
              className="h-auto w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section data-reveal="" className="mx-auto grid max-w-[1600px] gap-12 px-6 py-20 sm:px-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-24 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28" aria-labelledby="proceso-title">
        <div className="store-pin">
          <p className="text-sm text-on-surface-variant">Nuestra manera de crear</p>
          <h2 id="proceso-title" className="mt-4 font-display text-[clamp(2.7rem,5vw,5rem)] leading-[1.1] text-primary">Del laboratorio <em>a tu casa.</em></h2>
          <Link href="/nosotros" className="nat-btn-secondary mt-7">Conoce nuestra historia</Link>
        </div>
        <div className="divide-y divide-outline-variant border-y border-outline-variant">
          <div className="grid gap-3 py-6 sm:grid-cols-[10rem_1fr]"><h3 className="font-display text-2xl text-primary">Origen</h3><p className="leading-7 text-on-surface-variant">Una marca hecha en Colombia, con inspiración botánica y una mirada cercana a los paisajes de Salento.</p></div>
          <div className="grid gap-3 py-6 sm:grid-cols-[10rem_1fr]"><h3 className="font-display text-2xl text-primary">Oficio</h3><p className="leading-7 text-on-surface-variant">La elaboración artesanal da carácter a la colección. Cada producto tiene su propia forma de acompañar el día.</p></div>
          <div className="grid gap-3 py-6 sm:grid-cols-[10rem_1fr]"><h3 className="font-display text-2xl text-primary">Elección</h3><p className="leading-7 text-on-surface-variant">En la ficha encuentras el precio y la información disponible; el envío se calcula antes de pagar.</p></div>
        </div>
      </section>

      <section data-reveal="" className="bg-surface-container-low px-6 py-20 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-28" aria-labelledby="faq-store-title">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <h2 id="faq-store-title" className="font-display text-4xl text-primary sm:text-5xl">Antes de elegir</h2>
          <div className="divide-y divide-outline-variant border-y border-outline-variant">
            <details className="group py-5"><summary className="cursor-pointer font-semibold text-primary">¿Cómo conozco el costo de envío?</summary><p className="mt-3 leading-7 text-on-surface-variant">Al ingresar el departamento de entrega en el checkout verás el costo antes de ir a Mercado Pago.</p></details>
            <details className="group py-5"><summary className="cursor-pointer font-semibold text-primary">¿Dónde puedo ver los ingredientes y recomendaciones de uso?</summary><p className="mt-3 leading-7 text-on-surface-variant">La información disponible está en cada ficha. Para detalles no publicados, escríbenos antes de comprar.</p></details>
            <details className="group py-5"><summary className="cursor-pointer font-semibold text-primary">¿Cómo funcionan los cambios y devoluciones?</summary><p className="mt-3 leading-7 text-on-surface-variant">Consulta las condiciones completas en <Link className="underline" href="/envios-y-devoluciones">envíos y devoluciones</Link>.</p></details>
          </div>
        </div>
      </section>

      <section data-reveal="" className="grid bg-[#e8eee5] lg:grid-cols-2">
        <div className="px-6 py-16 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24">
          <h2 className="font-display text-[clamp(2.7rem,5vw,5rem)] leading-tight text-primary">Un aroma en casa.<br /><em>Una pausa para ti.</em></h2>
          <p className="mt-6 max-w-lg leading-7 text-on-surface-variant">Con tu compra recibes acceso directo a la app desde el navegador de tu celular, lista para acompañar tus pausas cotidianas.</p>
          <Link href="/app" className="nat-btn-secondary mt-7">{hooks.microcopys_tienda.banner_y_hero.puente_balaria_cta}</Link>
        </div>
        <div className="border-t border-primary/15 px-6 py-16 sm:px-12 lg:border-l lg:border-t-0 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24">
          <h2 className="font-display text-[clamp(2.7rem,5vw,5rem)] leading-tight text-primary">Y cuando quieras ir <em>más lejos.</em></h2>
          <p className="mt-6 max-w-lg leading-7 text-on-surface-variant">{hooks.microcopys_tienda.banner_y_hero.puente_nubaria_texto}</p>
          <a href="https://nubaria.natuaroma.shop" target="_blank" rel="noopener noreferrer" className="nat-btn-secondary mt-7">{hooks.microcopys_tienda.banner_y_hero.puente_nubaria_cta}</a>
        </div>
      </section>

      <section data-reveal="" className="mx-auto max-w-[1600px] px-6 py-16 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="grid gap-8 border-t border-outline-variant pt-8 text-sm text-on-surface-variant sm:grid-cols-3">
          <p><strong className="block font-display text-xl font-normal text-primary">Hecho en Colombia</strong> Productos de origen cercano.</p>
          <p><strong className="block font-display text-xl font-normal text-primary">Destilado en Salento</strong> Desde 1991, con oficio botánico.</p>
          <p><strong className="block font-display text-xl font-normal text-primary">Pago protegido</strong> Procesado a través de Mercado Pago.</p>
        </div>
      </section>
    </main>
  )
}
