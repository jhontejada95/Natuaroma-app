import { WellnessScreen } from '@/components/wellness/WellnessApp'
import { getWellnessProductSlugs, getWellnessNews, getWellnessNewsBySlug, getBienvenidaPreviews } from '@/lib/wellnessProducts'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ritualContent from '@/lib/balariaContent/productos-rituales.json'
import { getWellnessCatalog } from '@/lib/wellnessCatalog'
import { getGuiaById } from '@/lib/balariaGuias'

export default async function WellnessSubPage({ params }: { params: Promise<{ screen?: string[] }> }) {
  const parts = (await params).screen || []
  const [first, second, third] = parts
  if (first === 'producto') {
    if (!second || !ritualContent.productos.some(product => product.slug === second)) notFound()
    const auth = await createClient()
    const { data: { user } } = await auth.auth.getUser()
    const [catalog, owned] = await Promise.all([
      getWellnessCatalog(),
      user ? getWellnessProductSlugs() : Promise.resolve([]),
    ])
    return <WellnessScreen screen="producto" slug={second} authenticated={Boolean(user)} initialOwned={owned} catalog={catalog} />
  }
  if (first === 'experiencias' && second === 'guia') {
    if (!third || !getGuiaById(third)) notFound()
    return <WellnessScreen screen="guia" slug={third} />
  }
  if (first === 'experiencias' && second === 'audio') return <WellnessScreen screen="audio" slug={third} />
  if (first === 'experiencias' && second === 'respiracion') return <WellnessScreen screen="respiracion" />
  if (first === 'novedades' && second) {
    const single = await getWellnessNewsBySlug(second)
    return <WellnessScreen screen="receta" slug={second} news={single ? [single] : []} />
  }
  if (
    (first === 'privacidad' && second === 'solicitar') ||
    (first === 'yo' && second === 'privacidad' && third === 'solicitar')
  ) {
    return <WellnessScreen screen="solicitar-datos" />
  }
  if (first === 'privacidad' || (first === 'yo' && second === 'privacidad')) return <WellnessScreen screen="privacidad" />
  const allowed = ['bienvenida', 'recompra', 'productos', 'registrar', 'experiencias', 'novedades', 'nubaria', 'yo', 'bolsa', 'catalogo', 'compra']
  const resolved = allowed.includes(first) ? first : 'hoy'
  const owned = ['productos', 'hoy', 'yo', 'registrar'].includes(resolved) ? await getWellnessProductSlugs() : []
  const news = ['novedades', 'hoy', 'productos'].includes(resolved) ? await getWellnessNews() : []
  const bienvenidaPreviews = resolved === 'bienvenida' ? getBienvenidaPreviews() : undefined
  return <WellnessScreen screen={resolved} initialOwned={owned} news={news} catalog={resolved === 'catalogo' ? await getWellnessCatalog() : []} bienvenidaPreviews={bienvenidaPreviews} />
}
