import type { Metadata } from 'next'
import Image from 'next/image'
import './catalogo.css'
import { buildPageMetadata } from '@/lib/seo'
import { getCatalogo } from '@/lib/catalogo'
import { getCatalogoMock } from '@/lib/catalogo.mock'
import type { CatalogoData } from '@/lib/catalogo.types'
import { CatalogoAmbiente } from '@/components/catalogo/CatalogoAmbiente'
import { CatalogoHero } from '@/components/catalogo/CatalogoHero'
import { DestacadosShowcase } from '@/components/catalogo/DestacadosShowcase'
import { ProductoGrid } from '@/components/catalogo/ProductoGrid'
import { SalentoStory } from '@/components/catalogo/SalentoStory'
import { HoldingLinks } from '@/components/catalogo/HoldingLinks'

export const metadata: Metadata = buildPageMetadata({
  title: 'Catálogo botánico de Salento | Natuaroma',
  description:
    'Descubre los aromas destacados de Natuaroma, cómo usarlos paso a paso y su ritual asociado. Destilados al vapor en Salento, Quindío.',
  path: '/catalogo',
  keywords: [
    'catálogo Natuaroma',
    'aceites esenciales Salento',
    'Paisaje Cultural Cafetero',
    'rituales aromáticos',
    'herbolaria Quindío',
  ],
})

// Datos reales desde la base. Los datos de muestra solo se usan en desarrollo local
// (si la migración aún no está aplicada); en producción nunca se muestran.
async function cargarCatalogo(): Promise<CatalogoData> {
  try {
    return await getCatalogo()
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    console.warn('[catalogo] usando datos de muestra en local:', error instanceof Error ? error.message : error)
    return getCatalogoMock()
  }
}

function SectionDivider() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex max-w-5xl justify-center px-4 py-1 sm:px-6"
    >
      <Image
        src="/catalogo/ass/divisor-botanico.svg"
        alt=""
        width={480}
        height={28}
        unoptimized
        loading="lazy"
        className="h-5 w-full max-w-md object-contain"
      />
    </div>
  )
}

export default async function CatalogoPage() {
  const { destacados, otros } = await cargarCatalogo()
  const destacadosVisibles = destacados.slice(0, 6)
  // Si por error hubiera más de 6 destacados, los sobrantes no se pierden: pasan a la colección
  const coleccion = [...destacados.slice(6), ...otros]

  return (
    <main className="cat-page min-h-screen overflow-x-hidden">
      <CatalogoAmbiente />
      {/* Franja compacta superior: marca + origen */}
      <CatalogoHero />

      {/* Productos destacados inmediatamente visibles en cuadrícula (máximo 6) */}
      {destacadosVisibles.length > 0 && (
        <section
          id="destacados"
          aria-labelledby="catalogo-destacados-title"
          className="mx-auto max-w-5xl scroll-mt-20 px-3 pb-7 pt-3.5 sm:px-6 sm:pb-10 sm:pt-5"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="catalogo-destacados-title"
              className="font-display text-[1.15rem] font-normal leading-tight text-primary sm:text-[1.45rem]"
            >
              Destacados <em className="italic text-secondary">· toca un aroma</em>
            </h2>
          </div>

          <DestacadosShowcase productos={destacadosVisibles} />
        </section>
      )}

      <SectionDivider />

      {/* Resto de la colección compacto */}
      <ProductoGrid productos={coleccion} />

      <SectionDivider />

      {/* Narrativa de origen: Salento, montaña, cultivos, laboratorio y PCC */}
      <SalentoStory />

      {/* Enlaces al ecosistema: Natuaroma, Balaria y Nubaria */}
      <HoldingLinks />
    </main>
  )
}
