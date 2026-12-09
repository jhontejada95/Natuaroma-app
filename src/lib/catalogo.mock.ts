import type { CatalogoData } from './catalogo.types'

/**
 * Datos de muestra para `/catalogo` en desarrollo local cuando la BD no responde.
 * Los precios se mantienen en 0 para no mostrar cifras inventadas; cuando llega un precio
 * real (> 0) desde la base de datos, los componentes lo formatean en COP.
 */
export const catalogoMock: CatalogoData = {
  destacados: [
    {
      id: 'mock-siete-yerbas',
      slug: 'ambientador-siete-yerbas',
      nombre: 'Ambientador Siete Yerbas',
      precio: 0,
      imagen: '/products/ambientador-siete-yerbas-cuadrado.webp',
      descripcion:
        'Nuestra mezcla insignia de siete plantas cultivadas en la tradición quindiana: eucalipto, naranja, ciprés, limonaria, limoncillo, cúrcuma y benjuí.',
      usoDetallado:
        'Agita el frasco con suavidad y atomiza dos o tres veces al centro de la sala o a 30 cm sobre cortinas y ropa de cama. Uso ambiental; evita ojos y superficies barnizadas.',
      ritual: {
        titulo: 'Ritual de llegada a casa',
        texto:
          'Al volver de la calle, abre una ventana dos minutos, atomiza Siete Yerbas hacia arriba y respira despacio tres veces mientras cambia el aire de la habitación.',
        imagen: '/products/ambientador-siete-yerbas-foto-1.webp',
      },
      destacado: true,
    },
    {
      id: 'mock-lavanda',
      slug: 'aceite-esencial-lavanda',
      nombre: 'Aceite Esencial de Lavanda',
      precio: 0,
      imagen: '/products/aceite-lavanda.webp',
      descripcion:
        'Destilado al vapor en Salento para conservar un perfil floral limpio y amable que acompaña el cierre del día sin saturar el espacio.',
      usoDetallado:
        'Agrega de 3 a 5 gotas en tu difusor con agua media hora antes de descansar, o diluye 1 gota en una cucharada de aceite vegetal portador para aplicar en muñecas. Solo uso externo.',
      ritual: {
        titulo: 'Pausa nocturna sin prisa',
        texto:
          'Baja la luz del cuarto, enciende tu difusor con lavanda mientras preparas la cama y deja el celular lejos los últimos quince minutos antes de dormir.',
        imagen: '/campaigns/lavanda.webp',
      },
      destacado: true,
    },
    {
      id: 'mock-eucalipto',
      slug: 'aceite-esencial-eucalipto',
      nombre: 'Aceite Esencial de Eucalipto',
      precio: 0,
      imagen: '/products/aceite-eucalipto.webp',
      descripcion:
        'Aire verde, limpio y alcanforado destilado de hojas seleccionadas en las montañas del Quindío para despejar tus espacios de trabajo o descanso.',
      usoDetallado:
        'Coloca 2 gotas en una esquina del piso de la ducha para crear vapor aromático, o suma de 3 a 5 gotas en el difusor durante la mañana. No ingerir; diluir siempre antes del contacto con la piel.',
      ritual: {
        titulo: 'Vapor de montaña en la mañana',
        texto:
          'Antes de abrir el agua caliente de la ducha, deja caer dos gotas en un rincón alejado del chorro directo. El vapor sube despacio con olor a bosque húmedo.',
        imagen: '/campaigns/nubaria-bosque.webp',
      },
      destacado: true,
    },
    {
      id: 'mock-romero',
      slug: 'aceite-esencial-romero',
      nombre: 'Aceite Esencial de Romero',
      precio: 0,
      imagen: '/products/aceite-romero.webp',
      descripcion:
        'Notas herbales, nítidas y ligeramente amaderadas para acompañar bloques de lectura, estudio o trabajo enfocado.',
      usoDetallado:
        'Agrega de 3 a 4 gotas en tu difusor con agua en el escritorio, o diluye 1 gota en aceite portador para masajear sien y nuca evitando el contorno de los ojos.',
      ritual: {
        titulo: 'Enfoque herbal de mañana',
        texto:
          'Ordena tu mesa antes de empezar, enciende el difusor con romero y elige una sola tarea importante para los primeros cuarenta minutos del día.',
      },
      destacado: true,
    },
    {
      id: 'mock-naranja',
      slug: 'aceite-esencial-naranja',
      nombre: 'Aceite Esencial de Naranja',
      precio: 0,
      imagen: '/products/aceite-naranja.webp',
      descripcion:
        'Perfil cítrico, cálido y luminoso que llena de vitalidad salas, cocinas y mañanas nubladas.',
      usoDetallado:
        'Usa de 4 a 6 gotas en difusor con agua para ambientar espacios comunes. Si lo aplicas diluido en piel, evita la exposición directa al sol durante las siguientes 12 horas.',
      ritual: {
        titulo: 'Inicio luminoso',
        texto:
          'Mientras preparas tu café de la mañana, pon cuatro gotas de naranja en el difusor y abre cortinas para dejar entrar la primera luz.',
      },
      destacado: true,
    },
    {
      id: 'mock-menta',
      slug: 'aceite-esencial-menta',
      nombre: 'Aceite Esencial de Menta',
      precio: 0,
      imagen: '/products/aceite-menta.webp',
      descripcion:
        'Estela mentolada y fresca que renueva el ambiente en segundos y despeja tardes pesadas.',
      usoDetallado:
        'Con 2 a 3 gotas en difusor basta para perfumar una habitación mediana. Uso externo únicamente; mantener lejos de ojos y niños pequeños.',
      ritual: {
        titulo: 'Respiro de media tarde',
        texto:
          'Haz una pausa de tres minutos lejos de la pantalla, toma un vaso de agua y deja que el aroma fresco de la menta despeje tu espacio.',
      },
      destacado: true,
    },
  ],
  otros: [
    {
      id: 'mock-cipres',
      slug: 'aceite-esencial-cipres',
      nombre: 'Aceite Esencial de Ciprés',
      precio: 0,
      imagen: '/products/aceite-cipres.webp',
      descripcion: 'Madera verde y serena inspirada en los bosques de niebla de Salento.',
      destacado: false,
    },
    {
      id: 'mock-limoncillo',
      slug: 'aceite-esencial-limoncillo',
      nombre: 'Aceite Esencial de Limoncillo',
      precio: 0,
      imagen: '/products/aceite-limoncillo.webp',
      descripcion: 'Aroma cítrico y herbal característico de nuestras montañas cafeteras.',
      destacado: false,
    },
    {
      id: 'mock-oregano',
      slug: 'aceite-oregano',
      nombre: 'Aceite de Orégano',
      precio: 0,
      imagen: '/products/aceite-oregano.webp',
      descripcion: 'Notas intensas y cálidas de herbolaria tradicional.',
      destacado: false,
    },
    {
      id: 'mock-aromatica-limoncillo',
      slug: 'aromatica-limoncillo',
      nombre: 'Aromática Orgánica de Limoncillo',
      precio: 0,
      imagen: '/products/aromatica-limoncillo.webp',
      descripcion: 'Panela orgánica y aceite esencial de limoncillo para tomar caliente o fría.',
      destacado: false,
    },
    {
      id: 'mock-shampoo-romero',
      slug: 'shampoo-romero',
      nombre: 'Shampoo de Romero',
      precio: 0,
      imagen: '/products/shampoo-romero.webp',
      descripcion: 'Limpieza diaria de espuma suave con notas frescas de romero y ciprés.',
      destacado: false,
    },
    {
      id: 'mock-brillador',
      slug: 'brillador-multiusos',
      nombre: 'Brillador Multiusos',
      precio: 0,
      imagen: '/products/brillador.webp',
      descripcion: 'Extractos cítricos para devolver brillo limpio a vidrios, cuero y accesorios.',
      destacado: false,
    },
    {
      id: 'mock-crema-miorrelajante',
      slug: 'crema-miorrelajante',
      nombre: 'Crema Miorrelajante',
      precio: 0,
      imagen: '/products/crema-miorrelajante.webp',
      descripcion: 'Textura suave con notas herbales para masajes de descanso al final del día.',
      destacado: false,
    },
    {
      id: 'mock-sales',
      slug: 'sales-de-bano',
      nombre: 'Sales de Baño',
      precio: 0,
      imagen: '/products/sales.webp',
      descripcion: 'Baño aromático tibio para relajar pies y cuerpo en casa.',
      destacado: false,
    },
  ],
}

export async function getCatalogoMock(): Promise<CatalogoData> {
  return catalogoMock
}
