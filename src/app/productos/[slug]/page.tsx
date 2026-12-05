import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AddToCartButton } from '@/components/AddToCartButton'
import { ArrowLeft, Leaf, HandHeart, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import { getProductImage } from '@/lib/productImages'
import { ProductGallery } from '@/components/ProductGallery'
import { safeProductDescription } from '@/lib/productCopy'

export const revalidate = 3600

export async function generateStaticParams() {
  // Usar cliente base sin SSR/cookies — generateStaticParams corre en build time
  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data } = await supabase.from('products').select('slug').eq('status', 'active')
  return (data ?? []).map((p: { slug: string }) => ({ slug: p.slug }))
}


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: product } = await supabase
    .from('products')
    .select('name, short_description, images, categories(name)')
    .eq('slug', slug)
    .eq('status', 'active')
    .single()

  if (!product) return { title: 'Producto no encontrado — Natuaroma' }

  const image = getProductImage(product.images, slug + ' ' + product.name)

  return {
    title: product.name + ' — Natuaroma',
    description: safeProductDescription(product.name),
    openGraph: {
      title: product.name,
      description: safeProductDescription(product.name),
      images: [{ url: image, width: 900, height: 900, alt: product.name }],
      type: 'website',
    },
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('products')
    .select('*, categories(name, slug)')
    .eq('slug', slug)
    .eq('status', 'active')
    .single()

  if (!product) notFound()

  const category = product.categories as { name?: string } | null
  const imageUrl = getProductImage(product.images, slug + ' ' + product.name)
  const gallery = imageUrl === '/products/ambientador-siete-yerbas.webp'
    ? [imageUrl, '/products/ambientador-siete-yerbas-lateral.webp', '/products/ambientador-siete-yerbas-trasera.webp']
    : [imageUrl]
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.natuaroma.shop'
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: safeProductDescription(product.name),
    image: [new URL(imageUrl, siteUrl).toString()],
    sku: product.id,
    brand: { '@type': 'Brand', name: 'Natuaroma' },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/productos/${encodeURIComponent(slug)}`,
      priceCurrency: 'COP',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  }

  const aroma = /cipr[eé]s/i.test(product.name) ? 'Ciprés' : /limoncillo/i.test(product.name) ? 'Limoncillo' : /romero/i.test(product.name) ? 'Romero' : /siete yerbas/i.test(product.name) ? 'Siete yerbas' : null

  return (
    <main className="storefront min-h-screen bg-background overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }} />
      <div className="mx-auto max-w-[1500px] px-6 pt-8 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <a
          href="/tienda"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft size={14} />
          Volver al catalogo
        </a>
      </div>

      <div className="mx-auto max-w-[1500px] px-6 pb-20 pt-8 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-[clamp(3rem,7vw,8rem)] items-start">

          {/* Left: image */}
          <ProductGallery name={product.name} images={gallery} />

          {/* Right: info */}
          <div className="space-y-7 lg:sticky lg:top-24 lg:pt-8" data-reveal="pending">
            {category?.name && (
              <p className="text-sm font-medium text-on-surface-variant">
                {category.name}
              </p>
            )}

            <h1 className="font-display text-[clamp(3rem,5.5vw,6rem)] text-primary leading-[1.08] tracking-[-0.03em]">
              {product.name}
            </h1>

              <p className="max-w-xl text-lg text-on-surface-variant leading-8">
                {safeProductDescription(product.name)}
              </p>

            {aroma && <p className="border-l-2 border-primary pl-4 text-sm text-on-surface-variant">Nota protagonista <strong className="ml-2 font-medium text-primary">{aroma}</strong></p>}
            <div className="grid gap-4 border-y border-outline-variant py-5 text-sm text-on-surface-variant sm:grid-cols-2">
              <div><h2 className="font-semibold text-primary">Perfil y uso</h2><p className="mt-2 leading-6">{aroma ? `Perfil aromático de ${aroma.toLowerCase()}. Consulta la etiqueta para las indicaciones de uso de esta referencia.` : 'Consulta la etiqueta para las indicaciones de uso de esta referencia.'}</p></div>
              <div><h2 className="font-semibold text-primary">Ingredientes</h2><p className="mt-2 leading-6">La composición detallada no está publicada en esta ficha. Consúltala en la etiqueta o escríbenos antes de comprar.</p></div>
            </div>
            {/* Price */}
            <div className="flex items-baseline gap-3 py-5 border-y border-outline-variant">
              <span className="font-display text-3xl text-primary">
                ${product.price.toLocaleString('es-CO')}
              </span>
              <span className="text-sm text-on-surface-variant">COP</span>
            </div>

            {/* Stock */}
            {product.stock > 0 ? (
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
            <AddToCartButton
              product={{ id: product.id, name: product.name, price: product.price, image_url: imageUrl }}
              disabled={product.stock === 0}
            />

            {/* Story box */}
            <div className="border-t border-outline-variant pt-6 space-y-3">
              <p className="font-display text-sm italic text-primary">Alma botánica</p>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">Consulta la etiqueta para los detalles específicos de esta referencia. Si necesitas más información sobre su composición o uso, escríbenos antes de comprar.</p>
            </div>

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
    </main>
  )
}
