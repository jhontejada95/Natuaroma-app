import { createClient } from '@supabase/supabase-js'
import { unstable_cache } from 'next/cache'
import { campaigns, type CampaignSlide } from './storeCampaigns'
import hooks from './storeHooks.json'

export type HomeSlide = { id: string; imagen_url: string; titulo: string; subtitulo: string; enlace: string; cta: string; alt: string; orden: number; activo: boolean; object_position: string | null }
export type HomeEspacio = { id: string; etiqueta: string; titulo: string; texto: string; cta: string; enlace: string; imagen_url: string; alt: string; orden: number; activo: boolean }

const spaceImages = ['/campaigns/lavanda.webp', '/ingredientes/romero.webp', '/ingredientes/eucalipto.webp', '/products/ambientador-siete-yerbas-foto-1.webp']
const fallbackSpaces: HomeEspacio[] = hooks.microcopys_tienda.explora_tu_manera_4_espacios.cards_4_espacios.map((item, i) => ({
  id: item.id, etiqueta: item.espacio, titulo: item.titulo_card, texto: item.hook_en_card,
  cta: item.cta, enlace: `/productos/${item.slugs_relacionados[0]}`, imagen_url: spaceImages[i], alt: '', orden: i, activo: true,
}))
const fallbackSlides: HomeSlide[] = campaigns.map((item, i) => ({
  id: `static-${i}`, imagen_url: item.image, titulo: item.title, subtitulo: item.subtitle,
  enlace: item.href, cta: item.cta, alt: item.alt, orden: i, activo: true,
  object_position: item.objectPosition ?? null,
}))

function anonDb() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export const getHomeSlides = unstable_cache(async (): Promise<HomeSlide[]> => {
  try {
    const { data, error } = await anonDb().from('home_slides').select('id,imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position').eq('activo', true).order('orden').limit(8)
    if (!error && data?.length) return data as HomeSlide[]
  } catch { /* Preserve the existing storefront if the migration is pending. */ }
  return fallbackSlides
}, ['home-slides'], { revalidate: 300, tags: ['portada'] })

export const getHomeEspacios = unstable_cache(async (): Promise<HomeEspacio[]> => {
  try {
    const { data, error } = await anonDb().from('home_espacios').select('id,etiqueta,titulo,texto,cta,enlace,imagen_url,alt,orden,activo').eq('activo', true).order('orden').limit(8)
    if (!error && data?.length) return data as HomeEspacio[]
  } catch { /* Preserve the existing storefront if the migration is pending. */ }
  return fallbackSpaces
}, ['home-espacios'], { revalidate: 300, tags: ['portada'] })

export function toCampaignSlides(slides: HomeSlide[]): CampaignSlide[] {
  return slides.map(item => ({ image: item.imagen_url, title: item.titulo, subtitle: item.subtitulo,
    href: item.enlace, cta: item.cta, alt: item.alt, product: item.titulo,
    objectPosition: item.object_position ?? undefined,
    tone: item.imagen_url === '/campaigns/giro/giro-04-shampoo-romero.webp' ? 'vivid' : undefined,
  }))
}
