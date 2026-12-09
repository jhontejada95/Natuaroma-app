import type { Metadata } from 'next'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { TiendaClient } from './TiendaClient'
import Image from 'next/image'
import { isDesignPreview, previewCategories, previewProducts } from '@/lib/storePreview'
import { getProductImage } from '@/lib/productImages'
import { buildPageMetadata, getSiteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const tiendaTitle = 'Tienda de aceites esenciales y aromas naturales | Natuaroma'
const tiendaDescription =
  'Explora nuestra colección de aceites esenciales, ambientadores botánicos y cuidado cotidiano hechos en Colombia. Envíos seguros a todo el país.'

export const metadata: Metadata = buildPageMetadata({
  title: tiendaTitle,
  description: tiendaDescription,
  path: '/tienda',
})

export default async function TiendaPage({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  const preview = isDesignPreview((await searchParams).vista)
  let products: typeof previewProducts = []
  let categories: typeof previewCategories = []
  if (preview) { products = previewProducts; categories = previewCategories }
  else {
    const supabase = await createClient()
    const [{ data: p }, { data: c }] = await Promise.all([
      supabase.from('products').select('*, categories(name)').eq('status', 'active').eq('visible_natuaroma', true).order('created_at', { ascending: false }),
      supabase.from('categories').select('id, name, slug'),
    ])
    products = (p ?? []) as typeof previewProducts
    categories = (c ?? []) as typeof previewCategories
  }

  const siteUrl = getSiteUrl()
  const tiendaJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${siteUrl}/tienda#collection`,
        name: tiendaTitle,
        description: tiendaDescription,
        url: `${siteUrl}/tienda`,
        inLanguage: 'es-CO',
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${siteUrl}/tienda#itemlist` },
      },
      {
        '@type': 'ItemList',
        '@id': `${siteUrl}/tienda#itemlist`,
        name: 'Catálogo Natuaroma',
        numberOfItems: products.length,
        itemListElement: products.map((product, index) => {
          const productUrl = `${siteUrl}/productos/${encodeURIComponent(product.slug)}`
          const image = getProductImage(product.images, `${product.slug} ${product.name}`)
          return {
            '@type': 'ListItem',
            position: index + 1,
            url: productUrl,
            name: product.name,
            item: {
              '@type': 'Product',
              name: product.name,
              url: productUrl,
              image: new URL(image, siteUrl).toString(),
              brand: { '@type': 'Brand', name: 'Natuaroma' },
              ...(product.price > 0
                ? {
                    offers: {
                      '@type': 'Offer',
                      url: productUrl,
                      priceCurrency: 'COP',
                      price: product.price,
                    },
                  }
                : {}),
            },
          }
        }),
      },
    ],
  }

  return (
    <main className="storefront nat-shop min-h-screen bg-background">
      {!preview && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(tiendaJsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <div className="mx-auto max-w-[1600px] px-6 py-14 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24">
        <header className="store-hero nat-shop-hero mb-12 grid gap-8 px-8 py-16 lg:grid-cols-[1fr_22rem] lg:items-end lg:px-16 lg:py-24">
          <div><p className="nat-eyebrow">Colección Natuaroma</p><h1 className="font-display text-[clamp(3.4rem,7vw,7rem)] leading-[1.05] tracking-[-0.035em] text-primary">Aromas para <em className="font-normal">cada espacio.</em></h1></div>
          <p className="max-w-md text-base leading-7 text-on-surface-variant">Explora por categoría, encuentra una referencia que te guste y conoce sus detalles antes de comprar.</p>
          <div className="nat-shop-feature" aria-hidden="true"><Image src="/products/aceite-cipres.webp" alt="" fill priority fetchPriority="high" sizes="(max-width: 768px) 180px, 320px" className="object-contain" /></div>
        </header>

        <Suspense fallback={<div className="h-12" />}>
          <TiendaClient
            products={products ?? []}
            categories={categories ?? []}
          />
        </Suspense>
      </div>
    </main>
  )
}
