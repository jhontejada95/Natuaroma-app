export type CatalogoRitual = {
  titulo: string
  texto: string
  imagen?: string
}

export type CatalogoProducto = {
  id: string
  slug: string
  nombre: string
  precio: number
  imagen: string
  descripcion?: string
  usoDetallado?: string
  ritual?: CatalogoRitual
  destacado: boolean
}

export type CatalogoData = {
  destacados: CatalogoProducto[]
  otros: CatalogoProducto[]
}
