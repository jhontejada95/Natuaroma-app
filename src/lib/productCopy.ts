/** Texto visible neutro cuando el catálogo heredado contiene promesas de salud no verificadas. */
export function safeProductDescription(name: string): string {
  const value = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  if (value.includes('aceite')) return `Explora el perfil aromático de ${name.toLowerCase()} y consulta la etiqueta para sus indicaciones de uso.`
  if (value.includes('ambientador')) return 'Una opción aromática para acompañar tus espacios cotidianos.'
  if (value.includes('difusor')) return 'Un objeto para crear una atmósfera aromática en casa.'
  if (value.includes('shampoo')) return 'Una referencia para tu rutina cotidiana de cuidado del cabello.'
  if (value.includes('crema')) return 'Una textura para incorporar a tu rutina de cuidado cotidiano.'
  if (value.includes('aromatica')) return 'Una propuesta botánica para disfrutar una pausa a tu ritmo.'
  return 'Descubre esta referencia de la colección Natuaroma y consulta la etiqueta para conocer sus detalles.'
}
