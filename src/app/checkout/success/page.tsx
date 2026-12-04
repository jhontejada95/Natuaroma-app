import { CheckCircle, ArrowRight, Gift } from 'lucide-react'
import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  let paidOrder: { id: string; order_number: string } | null = null
  let wellnessCode: string | null = null

  // La URL de retorno no prueba el pago. Solo el estado escrito por el webhook.
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const db = createAdminClient()
    const { data, error } = await db
      .from('orders')
      .select('id, order_number')
      .eq('return_token', token)
      .eq('payment_status', 'paid')
      .neq('order_status', 'cancelled')
      .maybeSingle()

    if (error) console.error('[checkout/success] No se pudo verificar el pago:', error.code)
    paidOrder = data
    if (paidOrder) {
      const { data: access } = await db
        .from('wellness_access')
        .select('code')
        .eq('order_id', paidOrder.id)
        .maybeSingle()
      wellnessCode = access?.code ?? null
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-lg w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={40} className="text-primary" strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-display font-bold text-primary">
            {paidOrder ? 'Pago confirmado' : 'Estamos confirmando tu pago'}
          </h1>
          <p className="text-foreground/60 text-lg">
            {paidOrder
              ? 'Tu compra está confirmada. Te enviaremos los detalles y el acceso a Balaria por correo.'
              : 'Te notificaremos por correo cuando se confirme el pago. Puedes actualizar esta página en unos momentos.'}
          </p>
        </div>

        {paidOrder && (
          <div className="bg-surface-dim rounded-xl p-6 border border-outline-variant text-center">
            <p className="text-sm text-foreground/50 uppercase tracking-widest font-medium mb-1">Número de orden</p>
            <p className="text-2xl font-display font-bold text-primary font-mono">{paidOrder.order_number}</p>
          </div>
        )}

        {wellnessCode && (
          <div className="bg-primary-fixed rounded-xl p-6 border border-primary/20 space-y-3">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <Gift size={20} />
              <span>Acceso a Balaria</span>
            </div>
            <p className="text-sm text-foreground/70">Usa este código para activar tu cuenta:</p>
            <div className="bg-white/60 rounded-lg px-4 py-3 font-mono text-xl font-bold text-primary text-center tracking-widest border border-primary/20">
              {wellnessCode}
            </div>
            <a href={'/wellness/activar?code=' + wellnessCode} className="block text-center text-sm text-primary font-semibold hover:underline">
              Activar acceso ahora &rarr;
            </a>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/tienda"
            className="flex-1 text-center py-3 px-6 border border-outline-variant rounded-xl text-foreground/70 hover:text-primary hover:border-primary transition-colors font-medium"
          >
            Seguir Comprando
          </Link>
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 bg-primary text-surface rounded-xl font-semibold hover:bg-primary-container transition-colors"
          >
            Volver al Inicio <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )
}
