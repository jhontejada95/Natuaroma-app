import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import type { HomeEspacio, HomeSlide } from '@/lib/portada'
import { PortadaEditor } from './PortadaEditor'

export default async function AdminPortadaPage() {
  await requireAdmin()
  const db = createAdminClient()
  const [slides, espacios, products] = await Promise.all([
    db.from('home_slides').select('id,imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position').order('orden').order('created_at'),
    db.from('home_espacios').select('id,etiqueta,titulo,texto,cta,enlace,imagen_url,alt,orden,activo').order('orden').order('created_at'),
    db.from('products').select('name,slug').eq('status', 'active').eq('visible_natuaroma', true).order('name'),
  ])
  return <PortadaEditor
    slides={(slides.data ?? []) as HomeSlide[]}
    espacios={(espacios.data ?? []) as HomeEspacio[]}
    products={products.data ?? []}
    loadError={slides.error || espacios.error ? 'No pudimos cargar la portada. Verifica que la migración esté aplicada.' : ''}
  />
}
