import hooks from './storeHooks.json'

export type CampaignSlide = {
  image: string
  title: string
  subtitle: string
  href: string
  cta: string
  alt: string
  product: string
  objectPosition?: string
  tone?: 'vivid'
}

const bySlug = (slug: string) => hooks.productos_catalogo.find(item => item.slug === slug)
const plantSlide = (slug: string) => hooks.tu_7_plantas_tu_casa.slides_7_plantas.find(item => item.slug_producto === slug)

const eucalipto = plantSlide('aceite-esencial-eucalipto')
const lavanda = plantSlide('aceite-esencial-lavanda')
const brillador = bySlug('brillador-multiusos')
const shampoo = bySlug('shampoo-romero')
const spray = bySlug('ambientador-siete-yerbas')
const ciclobacter = bySlug('ciclobacter')

export const campaigns: CampaignSlide[] = [
  {
    image: '/campaigns/giro/giro-01-eucalipto.webp',
    title: eucalipto?.titulo_en_imagen ?? 'Abre la ventana a la montaña',
    subtitle: eucalipto?.subtitulo_hook ?? 'Dos gotas de eucalipto en el vapor y el aire de casa vuelve a sentirse liviano.',
    href: '/productos/aceite-esencial-eucalipto',
    cta: eucalipto?.cta ?? 'Ver Eucalipto',
    alt: eucalipto?.alt_imagen_seo ?? 'Aceite Esencial de Eucalipto Natuaroma sobre piedra con hojas frescas',
    product: 'eucalipto',
  },
  {
    image: '/campaigns/giro/giro-02-lavanda.webp',
    title: lavanda?.titulo_en_imagen ?? 'Baja el volumen del día',
    subtitle: lavanda?.subtitulo_hook ?? 'Lavanda floral y suave: el ritual de tres gotas antes de apagar la luz.',
    href: '/productos/aceite-esencial-lavanda',
    cta: lavanda?.cta ?? 'Ver Lavanda',
    alt: lavanda?.alt_imagen_seo ?? 'Aceite Esencial de Lavanda Natuaroma con espigas frescas',
    product: 'lavanda',
  },
  {
    image: '/campaigns/giro/giro-03-brillador.webp',
    title: brillador?.titulo_gancho ?? 'Brillo limpio y aroma cítrico sin vapores pesados',
    subtitle: brillador?.descripcion_corta ?? 'Extractos cítricos para devolverle nitidez a gafas, pantallas, vidrios, cuero y accesorios cotidianos.',
    href: '/productos/brillador-multiusos',
    cta: 'Ver Brillador',
    alt: 'Brillador Multiusos Natuaroma con limón fresco, romero y menta',
    product: 'brillador multiusos',
  },
  {
    image: '/campaigns/giro/giro-04-shampoo-romero.webp',
    title: shampoo?.titulo_gancho ?? 'Espuma botánica y frescura de romero en tu ducha',
    subtitle: shampoo?.descripcion_corta ?? 'Limpieza suave de uso diario con aroma herbal a romero y un toque cítrico que deja el cabello ligero.',
    href: '/productos/shampoo-romero',
    cta: 'Ver Shampoo',
    alt: 'Shampoo de Romero Natuaroma de 280 ml con destello de agua fresca',
    product: 'shampoo romero',
    tone: 'vivid',
  },
  {
    image: '/campaigns/giro/giro-05-coleccion.webp',
    title: hooks.microcopys_tienda.banner_y_hero.hero_titulo,
    subtitle: hooks.microcopys_tienda.banner_y_hero.hero_subtitulo,
    href: '/tienda',
    cta: hooks.microcopys_tienda.banner_y_hero.hero_cta_primario,
    alt: 'Colección botánica Natuaroma con aceites esenciales, aceite de oliva con orégano, aromática de limoncillo y crema corporal',
    product: 'colección natuaroma',
    objectPosition: 'center center',
  },
  {
    image: '/campaigns/giro/giro-06-spray.webp',
    title: spray?.titulo_gancho ?? 'Siete plantas andinas en un solo rocío',
    subtitle: spray?.descripcion_corta ?? 'Nuestra mezcla insignia: cítricos brillantes, hojas verdes y fondo cálido para renovar tu casa al instante.',
    href: '/productos/ambientador-siete-yerbas',
    cta: 'Ver Ambientador',
    alt: 'Ambientador Siete Yerbas Natuaroma en formato atomizador',
    product: 'ambientador siete yerbas',
  },
  {
    image: '/campaigns/giro/giro-07-ciclobacter.webp',
    title: ciclobacter?.titulo_gancho ?? 'Limonaria concentrada en gotero práctico',
    subtitle: ciclobacter?.descripcion_corta ?? 'Perfil cítrico, verde e intenso de Cymbopogon citratus para rituales aromáticos de frescura limpia.',
    href: '/productos/ciclobacter',
    cta: 'Ver Ciclobacter',
    alt: 'Ciclobacter Natuaroma de 20 ml con hojas frescas de limoncillo',
    product: 'ciclobacter',
  },
]
