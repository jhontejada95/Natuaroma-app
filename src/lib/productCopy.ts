import hooks from './storeHooks.json'

export type HookProduct = (typeof hooks.productos_catalogo)[number]

const slugMatchers: Array<[RegExp, string]> = [
  [/siete.*yerbas|7.*yerbas/, 'ambientador-siete-yerbas'],
  [/brisas.*andinas/, 'ambientador-brisas-andinas'],
  [/aromatica.*limoncillo|limoncillo.*aromatica/, 'aromatica-limoncillo'],
  [/oregano/, 'aceite-oregano'],
  [/shampoo|champu/, 'shampoo-romero'],
  [/spray.*mior+elajante/, 'spray-miorrelajante'],
  [/crema.*mior+elajante/, 'crema-miorrelajante'],
  [/sales.*marinas|exfoliant/, 'sales-marinas-exfoliantes'],
  [/brillador/, 'brillador-multiusos'],
  [/ciclobacter/, 'ciclobacter'],
  [/eucalipto/, 'aceite-esencial-eucalipto'],
  [/lavanda/, 'aceite-esencial-lavanda'],
  [/naranja/, 'aceite-esencial-naranja'],
  [/romero/, 'aceite-esencial-romero'],
  [/cipres/, 'aceite-esencial-cipres'],
  [/menta/, 'aceite-esencial-menta'],
  [/limoncillo/, 'aceite-esencial-limoncillo'],
]

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function findHookProduct(slugOrName: string, fallbackName = ''): HookProduct | undefined {
  const cleanSlug = slugOrName.replace(/^vista-/, '').trim().toLowerCase()
  if (cleanSlug) {
    const exact = hooks.productos_catalogo.find((item) => item.slug === cleanSlug)
    if (exact) return exact
  }
  const haystack = normalize(`${cleanSlug} ${fallbackName}`)
  const matched = slugMatchers.find(([pattern]) => pattern.test(haystack))
  if (matched) {
    return hooks.productos_catalogo.find((item) => item.slug === matched[1])
  }
  return undefined
}

/** Descripción corta priorizando textos-hooks.json y evitando copias repetidas entre cards. */
export function safeProductDescription(name: string, slug = ''): string {
  const hook = findHookProduct(slug, name)
  if (hook?.descripcion_corta) return hook.descripcion_corta

  const value = normalize(name)
  const label = name.trim()
  if (value.includes('aceite')) return `${label}: destilado botánico del Quindío para acompañar tus espacios con un perfil puro.`
  if (value.includes('ambientador')) return `${label}: bruma botánica ligera para renovar salas, dormitorios y textiles.`
  if (value.includes('difusor')) return `${label}: pensado para llevar notas botánicas a tu casa de forma constante.`
  if (value.includes('shampoo') || value.includes('champu')) return `${label}: limpieza botánica suave de uso diario con aroma herbal fresco.`
  if (value.includes('crema')) return `${label}: textura envolvente pensada para masajes pausados al final del día.`
  if (value.includes('aromatica')) return `${label}: infusión botánica del Quindío para disfrutar caliente o fría.`
  return `${label}: elaboración botánica de Natuaroma con notas naturales pensadas para el día a día.`
}
