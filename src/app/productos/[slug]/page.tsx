import Image from 'next/image'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AddToCartButton } from '@/components/AddToCartButton'
import { ArrowLeft, Leaf, HandHeart, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import { getProductImage } from '@/lib/productImages'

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

  const image = getProductImage(product.images)

  return {
    title: product.name + ' — Natuaroma',
    description: product.short_description ?? product.name + ': producto natural artesanal de Colombia.',
    openGraph: {
      title: product.name,
      description: product.short_description ?? '',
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
  const imageUrl = getProductImage(product.images)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.natuaroma.shop'
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.short_description ?? product.name,
    image: product.images?.filter((url: string) => url.startsWith('https://')) ?? [],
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

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }} />
      <div className="fixed top-10 right-0 w-[35vw] h-[35vw] bg-primary-fixed-dim/15 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-6 md:px-16 pt-10 pb-2">
        <a
          href="/tienda"
          className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft size={14} />
          Volver al catalogo
        </a>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-16 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">

          {/* Left: image */}
          <div className="relative">
            <div className="organic-card-1 overflow-hidden ambient-shadow-lg aspect-square relative">
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
              {category?.name && (
                <div className="absolute top-5 left-5">
                  <span className="font-body text-[10px] uppercase tracking-widest bg-surface/90 backdrop-blur-sm text-primary px-3 py-1.5 rounded-full">
                    {category.name}
                  </span>
                </div>
              )}
            </div>
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-secondary-fixed/30 organic-blob blur-2xl pointer-events-none" />
          </div>

          {/* Right: info */}
          <div className="space-y-8 lg:pt-6">
            {category?.name && (
              <p className="font-body text-xs uppercase tracking-[0.2em] text-outline">
                {category.name}
              </p>
            )}

            <h1 className="font-display text-5xl md:text-6xl text-primary leading-[1.1] italic">
              {product.name}
            </h1>

            {product.short_description && (
              <p className="font-body text-lg text-on-surface-variant leading-relaxed">
                {product.short_description}
              </p>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 py-6 border-y border-outline-variant">
              <span className="font-display text-4xl text-primary">
                ${product.price.toLocaleString('es-CO')}
              </span>
              <span className="font-body text-sm text-outline">COP</span>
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
            <div className="bg-surface-container-low organic-card-2 p-6 space-y-2">
              <p className="font-display text-sm italic text-primary">Alma botánica</p>
              {product.long_description ? (
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  {product.long_description}
                </p>
              ) : (
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Elaborado con ingredientes seleccionados de la naturaleza colombiana.
                  Una propuesta aromática para acompañar tus momentos cotidianos.
                </p>
              )}
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Leaf, label: 'Botánico' },
                { icon: HandHeart, label: 'Artesanal' },
                { icon: MapPin, label: 'Hecho en Colombia' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="bg-surface-container rounded-xl p-3 text-center space-y-1"
                >
                  <Icon size={24} className="mx-auto text-primary" aria-hidden="true" />
                  <p className="font-body text-[10px] uppercase tracking-wider text-on-surface-variant">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
