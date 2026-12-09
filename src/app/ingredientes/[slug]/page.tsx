import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import research from '@/lib/ingredientResearch.json'
import { ingredients, ingredientImage } from '@/lib/storeIngredients'
import { catalogItemFor } from '@/lib/catalogContent'
import { getProductImage } from '@/lib/productImages'
import { getSiteUrl } from '@/lib/seo'
import { IngredientProductsWidget, type IngredientWidgetProduct } from './IngredientProductsWidget'

export const dynamic = 'force-dynamic'
const findIngredient = (slug: string) => research.ingredientes.find(item => item.slug === (slug === 'menta' ? 'menta-piperita' : slug))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const item = findIngredient(slug)
  if (!item) return { title: 'Ingrediente no encontrado | Natuaroma' }
  const image = ingredientImage(slug)
  const canonicalPath = `/ingredientes/${slug}`
  return {
    title: item.seo.meta_title,
    description: item.seo.meta_description,
    keywords: item.seo.keywords_principales,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: item.seo.meta_title,
      description: item.seo.meta_description,
      url: canonicalPath,
      siteName: 'Natuaroma',
      locale: 'es_CO',
      type: 'article',
      images: [{ url: image, width: 1200, height: 800, alt: `${item.nombre}, planta aromática Natuaroma` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: item.seo.meta_title,
      description: item.seo.meta_description,
      images: [image],
    },
  }
}

export default async function IngredientPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const item = findIngredient(slug)
  if (!item) notFound()
  const relation = ingredients.find(i => i.slug === slug)
  const relatedProducts: IngredientWidgetProduct[] = (relation?.productSlugs ?? []).map(productSlug => {
    const product = catalogItemFor(productSlug)
    const name = product?.es.nombre ?? productSlug
    return {
      slug: productSlug,
      name,
      category: product?.categoria,
      image: getProductImage(null, `${productSlug} ${name}`),
    }
  })
  const site = getSiteUrl()
  const page = `${site}/ingredientes/${encodeURIComponent(slug)}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: item.seo.meta_title,
        description: item.seo.meta_description,
        inLanguage: 'es-CO',
        mainEntityOfPage: page,
        image: `${site}${ingredientImage(slug)}`,
        author: { '@type': 'Organization', name: 'Natuaroma' },
        publisher: { '@type': 'Organization', name: 'Natuaroma' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: item.preguntas_frecuentes.map(faq => ({
          '@type': 'Question',
          name: faq.pregunta,
          acceptedAnswer: { '@type': 'Answer', text: faq.respuesta },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: site },
          { '@type': 'ListItem', position: 2, name: item.nombre, item: page },
        ],
      },
    ],
  }
  return <main className="storefront nat-ingredient-story">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <section className="nat-ingredient-story-hero">
      <div className="nat-ingredient-story-intro"><Link href="/#ingredients-title" className="nat-back">← Volver a las plantas</Link><p className="nat-ingredient-kicker">Plantas de nuestra colección · {item.familia_botanica}</p><h1>{item.nombre}<em>.</em></h1><p className="nat-ingredient-lead">{item.resumen_sensorial}</p><span className="nat-ingredient-note">{item.origen_y_colombia.estatus_en_colombia}</span></div>
      <div className="nat-ingredient-story-photo"><Image src={ingredientImage(slug)} alt={`${item.nombre}, planta aromática`} fill priority fetchPriority="high" sizes="(max-width: 900px) 100vw, 50vw" className="object-cover" /></div>
    </section>
    <nav className="nat-ingredient-siblings" aria-label="Explorar otras plantas">{ingredients.map(other => <Link key={other.slug} href={`/ingredientes/${other.slug}`} aria-current={other.slug === slug ? 'page' : undefined}>{other.name}</Link>)}</nav>
    <div className="nat-ingredient-story-body">
      <section className="nat-ingredient-chapter"><div><span>El origen</span><h2>Una planta con <em>historia.</em></h2></div><div><p>{item.origen_y_colombia.origen_geografico}</p><p>{item.origen_y_colombia.como_llego_a_colombia}</p><p>{item.historia_y_cultura_de_uso}</p></div></section>
      <section className="nat-ingredient-senses"><div><span>Su carácter aromático</span><h2>Del primer aroma al recuerdo.</h2><p>Salida <strong>{item.perfil_aromatico.salida}</strong></p><p>Corazón <strong>{item.perfil_aromatico.corazon}</strong></p><p>Fondo <strong>{item.perfil_aromatico.fondo}</strong></p></div><div className="nat-ingredient-senses-image"><Image src={ingredientImage(slug, true)} alt="" fill loading="lazy" sizes="(max-width: 900px) 92vw, 45vw" className="object-cover" /></div></section>
      <section className="nat-ingredient-chapter"><div><span>De la planta al aroma</span><h2>Conocerla para <em>elegirla.</em></h2></div><div><p>{item.cultivo_y_cosecha.donde_se_cultiva_colombia}</p><p>{item.cultivo_y_cosecha.como_se_cultiva_y_destila}</p><p>{item.propiedades_aromaticas_y_estudios.uso_tradicional_cotidiano}</p><p className="nat-ingredient-context">La investigación citada estudia compuestos y contextos controlados. No demuestra efectos terapéuticos de los productos Natuaroma.</p></div></section>
      <section className="nat-ingredient-research"><div><span>Para seguir leyendo</span><h2>Investigación y contexto.</h2><p>Estas publicaciones estudian la planta o sus compuestos en condiciones específicas. No son pruebas de resultados de un producto de uso cotidiano.</p></div><div>{item.propiedades_aromaticas_y_estudios.estudios_citados.slice(0, 2).map(study => <a key={study.url} href={study.url} target="_blank" rel="noopener noreferrer"><strong>{study.autores} · {study.anio}</strong><span>Consultar publicación original ↗</span></a>)}</div></section>
      <section className="nat-ingredient-safe"><div><span>En casa</span><h2>Un uso atento se disfruta más.</h2></div><div><ul>{item.uso_seguro.formas_de_uso_cotidiano.map(use => <li key={use}>{use}</li>)}</ul><p>{item.uso_seguro.dilucion_orientativa}</p><details><summary>Precauciones importantes</summary><ul>{item.uso_seguro.precauciones_clave.map(caution => <li key={caution}>{caution}</li>)}</ul></details></div></section>
      <section className="nat-ingredient-faq"><h2>Preguntas frecuentes</h2><div>{item.preguntas_frecuentes.map(faq => <details key={faq.pregunta}><summary>{faq.pregunta}</summary><p>{faq.respuesta}</p></details>)}</div></section>
      {relation && <section className="nat-ingredient-shop"><div><span>Encuéntrala en Natuaroma</span><h2>Del campo a <em>tu espacio.</em></h2></div><div className="nat-ingredient-product-links">{relation.productSlugs.map(productSlug => { const product = catalogItemFor(productSlug); return <Link href={`/productos/${productSlug}`} key={productSlug}>{product?.es.nombre ?? productSlug}<span aria-hidden="true">↗</span></Link> })}</div></section>}
    </div>
    <IngredientProductsWidget ingredientName={item.nombre} products={relatedProducts} />
  </main>
}
