import type { Metadata } from 'next'
import Link from 'next/link'
import { CONTACT_EMAIL } from '@/lib/legal'
import { buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'Envíos a toda Colombia y devoluciones claras | Natuaroma',
  description:
    'Consulta la cobertura de envíos en Colombia, tiempos estimados por departamento, costos antes de pagar, derecho de retracto y garantía legal.',
  path: '/envios-y-devoluciones',
})

export default function EnviosYDevolucionesPage() {
  return (
    <main className="storefront mx-auto max-w-3xl px-6 py-16 text-on-surface">
      <p className="font-body text-xs uppercase tracking-widest text-on-surface-variant">Información de compra</p>
      <h1 className="mt-3 font-display text-4xl text-primary">Envíos y devoluciones</h1>
      <p className="mt-2 text-sm text-on-surface-variant">Última actualización: 4 de diciembre de 2026</p>
      <p className="mt-6 leading-7">Antes de confirmar tu pedido podrás ver el costo de envío según el departamento de destino. Si aún no tenemos cobertura en tu zona, el checkout te lo indicará antes del pago.</p>
      <section className="mt-10 space-y-3">
        <h2 className="font-display text-2xl text-primary">Entrega</h2>
        <p className="leading-7">Al seleccionar tu departamento en el checkout verás el costo y un plazo estimado en días hábiles. Confirmaremos los detalles de tu pedido por correo. Si necesitas consultar el estado o reportar un problema de entrega, escríbenos a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> con tu número de pedido.</p>
      </section>
      <section className="mt-10 space-y-3">
        <h2 className="font-display text-2xl text-primary">Derecho de retracto</h2>
        <p className="leading-7">En compras a distancia, puedes solicitar el retracto dentro de los cinco (5) días hábiles siguientes a la entrega del producto, conforme al artículo 47 de la Ley 1480 de 2011. Escríbenos a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> con el número de pedido y el producto que deseas devolver. Te indicaremos el procedimiento y la dirección de devolución.</p>
        <p className="leading-7">El producto debe devolverse en las mismas condiciones en que fue recibido. Los costos de transporte y demás gastos de devolución corresponden al consumidor cuando ejerce el retracto. Evaluaremos las excepciones previstas por la ley según el producto y el caso concreto. El reintegro del dinero se hará dentro del plazo legal aplicable tras el ejercicio válido del retracto.</p>
      </section>
      <section className="mt-10 space-y-3">
        <h2 className="font-display text-2xl text-primary">Producto defectuoso o pedido incorrecto</h2>
        <p className="leading-7">Si el producto llega dañado, presenta un defecto o recibes uno diferente al solicitado, contáctanos al mismo correo con tu número de pedido y una descripción del caso. Revisaremos la solicitud de garantía y te informaremos los pasos de solución conforme a la Ley 1480 de 2011.</p>
      </section>
      <p className="mt-12 text-sm text-on-surface-variant">Para saber cómo tratamos tus datos, consulta la <Link className="underline" href="/politica-de-datos">política de datos</Link>.</p>
    </main>
  )
}
