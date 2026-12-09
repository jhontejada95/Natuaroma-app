export const moments = [
  { title: 'Lavanda al final del día', poster: '/ugc/lavanda.jpg', src: '/ugc/lavanda.mp4', product: 'aceite-esencial-lavanda', caption: 'Lavanda, una nota floral para acompañar tus espacios.' },
  { title: 'Siete Yerbas en casa', poster: '/ugc/siete-yerbas.jpg', src: '/ugc/siete-yerbas.mp4', product: 'ambientador-siete-yerbas', caption: 'Siete plantas en un gesto cotidiano.' },
  { title: 'Romero, de cerca', poster: '/ugc/romero.jpg', src: '/ugc/romero.mp4', product: 'aceite-esencial-romero', caption: 'El carácter herbal del romero, de cerca.' },
  { title: 'Ciprés para llevar', poster: '/ugc/cipres.jpg', src: '/ugc/cipres.mp4', product: 'aceite-esencial-cipres', caption: 'Un aroma verde con personalidad.' },
] as const

export const momentForProduct = (slug: string) => moments.find(moment => moment.product === slug)
