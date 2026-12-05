import type { Metadata } from 'next'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { TiendaClient } from './TiendaClient'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Tienda — Natuaroma',
  description: 'Explora los productos Natuaroma para acompañar tus espacios y rituales cotidianos.',
  openGraph: { title: 'Tienda Natuaroma', description: 'Aromas y objetos para acompañar tus espacios.' },
}

export default async function TiendaPage() {
  const supabase = await createClient()

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from('products')
      .select('*, categories(name)')
      .eq('status', 'active')
      .order('created_at', { ascending: false }),
    supabase.from('categories').select('id, name, slug'),
  ])

  return (
    <main className="storefront min-h-screen bg-background">
      <div className="mx-auto max-w-[1600px] px-6 py-14 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] lg:py-24">
        <header className="store-hero mb-12 grid gap-8 px-8 py-16 lg:grid-cols-[1fr_22rem] lg:items-end lg:px-16 lg:py-24">
          <h1 className="font-display text-[clamp(3.4rem,7vw,7rem)] leading-[1.05] tracking-[-0.035em] text-primary">La colección<br /><em className="font-normal">Natuaroma.</em></h1>
          <p className="max-w-md text-base leading-7 text-on-surface-variant">Explora aromas, texturas y objetos para acompañar tus espacios y tus momentos de pausa.</p>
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
