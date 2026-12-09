import type { Metadata } from 'next'
import Link from 'next/link'
import { CONTACT_EMAIL } from '@/lib/legal'
import { buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Términos y condiciones de compra en línea | Natuaroma',
  description:
    'Revisa las condiciones generales de compra en Natuaroma: precios en pesos colombianos, pagos con Mercado Pago, entregas, retracto y garantía.',
  path: '/terminos',
})

export default function TerminosPage() {
  return (
    <main className="storefront mx-auto max-w-3xl px-6 py-16 text-on-surface">
      <h1 className="font-display text-4xl text-primary">Términos de compra</h1>
      <p className="mt-2 text-sm text-on-surface-variant">Última actualización: 4 de diciembre de 2026</p>
      <div className="mt-8 space-y-8 leading-7">
        <section><h2 className="font-display text-2xl text-primary">Pedido y precio</h2><p className="mt-2">Antes de pagar verás los productos, las cantidades, el precio en pesos colombianos y el costo de envío. La disponibilidad se vuelve a comprobar al tramitar el pedido. Si surge una incidencia de inventario después del pago, te contactaremos para resolverla conforme a tus derechos como consumidor.</p></section>
        <section><h2 className="font-display text-2xl text-primary">Pago y entrega</h2><p className="mt-2">El pago se realiza a través de Mercado Pago. El retorno a nuestro sitio no confirma por sí solo el pago: recibirás la confirmación cuando la pasarela lo haya verificado. La cobertura, costos estimados y condiciones de entrega están en <Link href="/envios-y-devoluciones" className="underline">Envíos y devoluciones</Link>.</p></section>
        <section><h2 className="font-display text-2xl text-primary">Devoluciones y garantía</h2><p className="mt-2">Puedes ejercer los derechos de retracto y garantía previstos en la Ley 1480 de 2011. Consulta el procedimiento en <Link href="/envios-y-devoluciones" className="underline">Envíos y devoluciones</Link>. Para cualquier solicitud, escribe a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> e incluye tu número de pedido.</p></section>
        <section><h2 className="font-display text-2xl text-primary">Datos personales</h2><p className="mt-2">Trataremos los datos necesarios para gestionar tu compra conforme a la <Link href="/politica-de-datos" className="underline">Política de datos</Link> y a la autorización expresa que das en el checkout.</p></section>
      </div>
    </main>
  )
}
