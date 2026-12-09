import Image from 'next/image'
import { ingredientImage } from '@/lib/storeIngredients'

const photo: Record<string, { alt: string; position: string }> = {
  eucalipto: { alt: 'Ramo abundante de hojas de eucalipto plateado', position: 'center 45%' },
  lavanda: { alt: 'Lavanda en flor iluminada por el atardecer', position: 'center 55%' },
  romero: { alt: 'Romero y aceites en un laboratorio herbal', position: 'center 48%' },
  cipres: { alt: 'Rama de conífera cubierta de rocío', position: 'center 50%' },
  menta: { alt: 'Primer plano de menta fresca en el huerto', position: 'center 48%' },
  limoncillo: { alt: 'Campo de hierba verde cultivada en terrazas', position: 'center 55%' },
}

export function IngredientVisual({ slug, name, feature = false }: { slug: string; name: string; feature?: boolean }) {
  const image = photo[slug]
  return <span className={feature ? 'nat-ingredient-feature' : 'nat-ingredient-image'}>
    {image ? <Image src={ingredientImage(slug, !feature)} alt={image.alt} fill sizes={feature ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 640px) 45vw, 16vw'} className="object-cover" style={{ objectPosition: image.position }} priority={feature} fetchPriority={feature ? 'high' : undefined} loading={feature ? 'eager' : 'lazy'} /> : <span className="nat-ingredient-type"><small>Herbario Natuaroma</small><strong>{name}</strong></span>}
  </span>
}
