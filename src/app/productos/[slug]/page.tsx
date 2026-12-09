import { notFound } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { AddToCartButton } from '@/components/AddToCartButton'
import { ArrowLeft, Leaf, HandHeart, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import { getProductImage } from '@/lib/productImages'
import { ProductGallery } from '@/components/ProductGallery'
import { findHookProduct, safeProductDescription } from '@/lib/productCopy'
import { isDesignPreview, previewProducts } from '@/lib/storePreview'
import { catalogFallback, catalogItemFor } from '@/lib/catalogContent'
import { momentForProduct } from '@/lib/storeMoments'
import { getSiteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateStaticParams() {
  return []
}

type EditableProductFields = {
  presentation?: string | null
  long_description?: string | null
  ingredients?: string | null
  usage?: string | null
  warnings?: string | null
  benefits?: string[] | null
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const preview = isDesignPreview('diseno') ? previewProducts.find(p => p.slug === slug) : undefined
  const catalogItem = catalogItemFor(slug)
  const product = preview ?? (catalogItem ? catalogFallback(catalogItem) : (await (await createClient()).from('products').select('name, short_description, images, categories(name)').eq('slug', slug).eq('status', 'active').eq('visible_natuaroma', true).single()).data)

  if (!product) return { title: 'Producto no encontrado — Natuaroma' }

  const editorial = findHookProduct(slug, product.name)
  const image = getProductImage(product.images, slug + ' ' + product.name)
  const title = editorial?.meta_title ?? `${product.name} | Natuaroma`
  const description = editorial?.meta_description ?? catalogItem?.es.frase_gancho ?? safeProductDescription(product.name, slug)
  const canonicalPath = `/productos/${slug}`

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      siteName: 'Natuaroma',
      locale: 'es_CO',
      images: [{ url: image, width: 900, height: 900, alt: product.name }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const preview = isDesignPreview('diseno') ? previewProducts.find(p => p.slug === slug) : undefined
  const catalogItem = catalogItemFor(slug)
  const product = preview ?? (isDesignPreview('diseno') && catalogItem ? catalogFallback(catalogItem) : (await (await createClient()).from('products').select('*, categories(name, slug)').eq('slug', slug).eq('status', 'active').eq('visible_natuaroma', true).single()).data ?? (catalogItem ? catalogFallback(catalogItem) : null))

  if (!product) notFound()
  const editorial = findHookProduct(slug, product.name)
  const productMoment = momentForProduct(slug)

  const extra = product as typeof product & EditableProductFields
  const dbPresentation = typeof extra.presentation === 'string' && extra.presentation.trim() ? extra.presentation.trim() : null
  const dbLongDescription = typeof extra.long_description === 'string' && extra.long_description.trim() ? extra.long_description.trim() : null
  const dbIngredients = typeof extra.ingredients === 'string' && extra.ingredients.trim() ? extra.ingredients.trim() : null
  const dbUsage = typeof extra.usage === 'string' && extra.usage.trim() ? extra.usage.trim() : null
  const dbWarnings = typeof extra.warnings === 'string' && extra.warnings.trim() ? extra.warnings.trim() : null
  const dbBenefits = Array.isArray(extra.benefits)
    ? extra.benefits.map((b) => (typeof b === 'string' ? b.trim() : '')).filter(Boolean)
    : []
  const usageLines = dbUsage
    ? dbUsage
        .replace(/\r\n?/g, '\n')
        .split('\n')
        .map((line) => line.replace(/^(\d+\.|-)\s+/, '').trim())
        .filter(Boolean)
    : []
  const hasLegacyCopy = Boolean(editorial || catalogItem)

  const category = product.categories as { name?: string } | null
  const uploadedImages = Array.isArray(product.images)
    ? product.images.filter((url): url is string => typeof url === 'string' && (/^https?:\/\//.test(url) || url.startsWith('/')))
    : []
  const hasStorageUploads = uploadedImages.some((url) => url.includes('/storage/v1/object/public/productos/'))
  const imageUrl = hasStorageUploads
    ? uploadedImages[0]
    : getProductImage(product.images, slug + ' ' + product.name)
  const gallery = hasStorageUploads
    ? uploadedImages
    : uploadedImages.length > 1 && uploadedImages[0] === imageUrl
      ? uploadedImages
      : /siete-yerbas/.test(slug)
        ? [imageUrl, '/products/ambientador-siete-yerbas-lateral.webp', '/products/ambientador-siete-yerbas-trasera.webp']
        : [imageUrl]

  const siteUrl = getSiteUrl()
  const productUrl = `${siteUrl}/productos/${encodeURIComponent(slug)}`
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: product.name,
        description: editorial?.descripcion_corta ?? (product.short_description?.trim() || null) ?? safeProductDescription(product.name, slug),
        image: [new URL(imageUrl, siteUrl).toString()],
        sku: product.id,
        brand: { '@type': 'Brand', name: 'Natuaroma' },
        ...(product.price > 0
          ? {
              offers: {
                '@type': 'Offer',
                url: productUrl,
                priceCurrency: 'COP',
                price: product.price,
                availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Tienda', item: `${siteUrl}/tienda` },
          { '@type': 'ListItem', position: 3, name: product.name, item: productUrl },
        ],
      },
    ],
  }

  const aroma = /cipr[eé]s/i.test(product.name) ? 'Ciprés' : /limoncillo/i.test(product.name) ? 'Limoncillo' : /romero/i.test(product.name) ? 'Romero' : /siete yerbas/i.test(product.name) ? 'Siete yerbas' : null
  const companionSlug = /siete yerbas/i.test(product.name)
    ? 'aceite-esencial-lavanda'
    : /lavanda/i.test(product.name)
      ? 'crema-miorrelajante'
      : /shampoo/i.test(product.name)
        ? 'aceite-esencial-romero'
        : /crema.*mior/i.test(product.name)
          ? 'aceite-esencial-eucalipto'
          : /brillador/i.test(product.name)
            ? 'ambientador-brisas-andinas'
            : /arom[aá]tica/i.test(product.name)
              ? 'aceite-esencial-limoncillo'
              : 'ambientador-siete-yerbas'
  const companionHook = findHookProduct(companionSlug)
  const companion = {
    slug: companionSlug,
    name: companionHook?.nombre_comercial ?? 'Ambientador Siete Yerbas',
    description: companionHook?.descripcion_corta ?? safeProductDescription(companionSlug, companionSlug),
    image: getProductImage(null, `${companionSlug} ${companionHook?.nombre_comercial ?? ''}`),
  }

  return (
    <main className="storefront min-h-screen bg-background overflow-x-hidden">
      {!preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }} />}
      <div className="nat-product-page mx-auto max-w-[1500px] px-6 pt-8 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <a
          href="/tienda"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft size={14} />
          Volver al catálogo
        </a>
      </div>

      <div className="mx-auto max-w-[1500px] px-6 pb-20 pt-8 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-[clamp(3rem,7vw,8rem)] items-start">

          {/* Left: image */}
          <ProductGallery name={product.name} images={gallery} />

          {/* Right: info */}
          <div className="space-y-7 lg:sticky lg:top-24 lg:pt-8">
            {(category?.name || dbPresentation) && (
              <p className="text-sm font-medium text-on-surface-variant">
                {[category?.name, dbPresentation].filter(Boolean).join(' · ')}
              </p>
            )}

            <h1 className="font-display text-[clamp(3rem,5.5vw,6rem)] text-primary leading-[1.08] tracking-[-0.03em]">
              {product.name}
            </h1>

              <p className="max-w-xl text-lg text-on-surface-variant leading-8">
                {editorial?.descripcion_corta ?? catalogItem?.es.descripcion ?? (product.short_description?.trim() || null) ?? safeProductDescription(product.name, slug)}
              </p>

            {aroma && <p className="border-l-2 border-primary pl-4 text-sm text-on-surface-variant">Nota protagonista <strong className="ml-2 font-medium text-primary">{aroma}</strong></p>}

            {hasLegacyCopy ? (
              <div className="grid gap-4 border-y border-outline-variant py-5 text-sm text-on-surface-variant sm:grid-cols-2">
                <div><h2 className="font-semibold text-primary">Perfil y uso</h2><p className="mt-2 leading-6">{catalogItem?.es.notas_aromaticas ?? 'Consulta la etiqueta para las indicaciones de uso de esta referencia.'}</p></div>
                <div><h2 className="font-semibold text-primary">Ingredientes</h2><p className="mt-2 leading-6 whitespace-pre-line">{dbIngredients ?? catalogItem?.es.ingredientes ?? 'Consulta la etiqueta o escríbenos antes de comprar.'}</p></div>
              </div>
            ) : dbIngredients ? (
              <div className="border-y border-outline-variant py-5 text-sm text-on-surface-variant">
                <h2 className="font-semibold text-primary">Ingredientes</h2>
                <p className="mt-2 leading-6 whitespace-pre-line">{dbIngredients}</p>
              </div>
            ) : null}

            {(usageLines.length > 0 || dbWarnings) ? (
              <div className="border-b border-outline-variant pb-5 text-sm text-on-surface-variant">
                {usageLines.length > 0 && (
                  <>
                    <h2 className="font-semibold text-primary">Cómo usarlo</h2>
                    {usageLines.length > 1 ? (
                      <ol className="mt-2 list-decimal space-y-1 pl-5">
                        {usageLines.map((step, idx) => <li key={idx}>{step}</li>)}
                      </ol>
                    ) : (
                      <p className="mt-2 leading-6">{usageLines[0]}</p>
                    )}
                  </>
                )}
                {dbWarnings && (
                  <div className={usageLines.length > 0 ? 'mt-3' : ''}>
                    {usageLines.length === 0 && <h2 className="font-semibold text-primary">Uso seguro</h2>}
                    <p className={usageLines.length === 0 ? 'mt-2 leading-6 whitespace-pre-line' : 'leading-6 whitespace-pre-line'}>{dbWarnings}</p>
                  </div>
                )}
              </div>
            ) : catalogItem ? (
              <div className="border-b border-outline-variant pb-5 text-sm text-on-surface-variant"><h2 className="font-semibold text-primary">Cómo usarlo</h2><ol className="mt-2 list-decimal space-y-1 pl-5">{catalogItem.es.como_usarlo.map(step => <li key={step}>{step}</li>)}</ol><p className="mt-3">{catalogItem.es.precauciones}</p></div>
            ) : null}

            {dbBenefits.length > 0 && (
              <div className="border-b border-outline-variant pb-5 text-sm text-on-surface-variant">
                <h2 className="font-semibold text-primary">Beneficios</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {dbBenefits.map((benefit, idx) => <li key={idx}>{benefit}</li>)}
                </ul>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 py-5 border-y border-outline-variant">
              <span className="font-display text-3xl text-primary">
                {product.price > 0 ? `$${product.price.toLocaleString('es-CO')}` : 'Precio según catálogo'}
              </span>
              {product.price > 0 && <span className="text-sm text-on-surface-variant">COP</span>}
            </div>

            {/* Stock */}
            {product.price <= 0 ? (
              <p className="font-body text-sm text-on-surface-variant">Consulta disponibilidad</p>
            ) : product.stock > 0 ? (
              <div className="flex items-center gap-2 font-body text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-on-surface-variant">
                  {product.stock <= 5
                    ? 'Solo quedan ' + product.stock + ' unidades'
                    : 'En stock — listo para enviar'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 font-body text-sm text-error">
                <div className="w-2 h-2 bg-error rounded-full" />
                Agotado temporalmente
              </div>
            )}

            {/* CTA */}
            {product.price <= 0 ? <p className="border border-outline-variant bg-surface-container-low px-5 py-4 text-sm font-semibold text-primary">Consultar disponibilidad</p> : <AddToCartButton
              product={{ id: product.id, name: product.name, price: product.price, image_url: imageUrl }}
              disabled={product.stock === 0 || product.price <= 0}
              disabledLabel={product.price <= 0 ? 'Consulta precio y disponibilidad' : 'Agotado'}
            />}

            {/* Story box */}
            {(dbLongDescription || hasLegacyCopy) && (
              <div className="border-t border-outline-variant pt-6 space-y-3">
                <p className="font-display text-sm italic text-primary">Alma botánica</p>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">{dbLongDescription ?? editorial?.descripcion_larga ?? catalogItem?.es.frase_gancho ?? 'Consulta la etiqueta para conocer los detalles de esta referencia.'}</p>
              </div>
            )}

            {/* Trust badges */}
            <div className="flex flex-wrap gap-x-7 gap-y-3 border-t border-outline-variant pt-6">
              {[
                { icon: Leaf, label: 'Botánico' },
                { icon: HandHeart, label: 'Artesanal' },
                { icon: MapPin, label: 'Hecho en Colombia' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2"
                >
                  <Icon size={17} className="text-primary" aria-hidden="true" />
                  <p className="text-xs text-on-surface-variant">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {productMoment && <section className="nat-product-moment" aria-labelledby="product-moment-title"><div><p className="nat-eyebrow">Momentos Natuaroma</p><h2 id="product-moment-title">Mira cómo se vive</h2><p>{productMoment.caption}</p><a className="nat-link" href="/momentos">Ver todos los momentos ↗</a></div><video src={productMoment.src} poster={productMoment.poster} controls muted playsInline preload="none" aria-label={`Mira cómo se vive: ${productMoment.title}`} /></section>}
      <section className="nat-companion" aria-labelledby="companion-title"><div className="nat-companion-image"><Image src={companion.image} alt={companion.name} fill loading="lazy" sizes="(max-width: 900px) 92vw, 40vw" className="object-contain"/></div><div><p className="nat-eyebrow">Para explorar juntos</p><h2 id="companion-title">También puedes conocer <em>{companion.name}.</em></h2><p>{companion.description}</p><a className="nat-link" href={`/productos/${companion.slug}`}>Ver producto ↗</a></div></section>
      <section className="nat-product-after" aria-labelledby="product-after-title"><div><p className="nat-eyebrow">Más allá del producto</p><h2 id="product-after-title">Una elección que <em>acompaña tu espacio.</em></h2><p>Consulta la etiqueta para conocer el uso de esta referencia. Si necesitas un detalle que aún no aparece en la ficha, escríbenos antes de comprar.</p></div><div className="nat-product-after-links"><a href="/tienda">Seguir explorando la colección ↗</a><a href="/nosotros#experto">Conocer a quien está detrás ↗</a><a href="/envios-y-devoluciones">Envíos y devoluciones ↗</a></div></section>
    </main>
  )
}
