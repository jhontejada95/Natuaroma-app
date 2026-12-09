import { requireAdmin } from '@/lib/auth/requireAdmin'
import { getMemberBenefit } from '@/lib/memberBenefit'
import { saveMemberBenefit } from './actions'

export default async function BenefitPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin()
  const benefit = await getMemberBenefit()
  const params = await searchParams
  return <div className="max-w-xl p-8 space-y-6">
    <div><h1 className="font-display text-3xl text-primary">Beneficio de cliente registrado</h1><p className="mt-2 text-sm text-on-surface-variant">Controla el beneficio que se calcula en el servidor al pagar.</p></div>
    {params.error && <p role="alert" className="rounded-xl bg-error-container p-4 text-sm">{params.error}</p>}
    {params.saved && <p role="status" className="rounded-xl bg-primary-fixed p-4 text-sm">Ajuste guardado.</p>}
    <form action={saveMemberBenefit} className="space-y-5 rounded-2xl border border-outline-variant bg-surface p-6">
      <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="enabled" defaultChecked={benefit.enabled} className="size-5 accent-primary" /> Activar beneficio</label>
      <label className="block text-sm font-semibold">Descuento (%)<input type="number" name="percent" min="0" max="100" step="0.01" defaultValue={benefit.enabled ? benefit.percent : 10} required className="mt-2 block w-full rounded-lg border border-outline p-3 text-base" /></label>
      <p className="text-sm text-on-surface-variant">Si el ajuste aún no existe en Supabase, el beneficio permanece apagado.</p>
      <button className="min-h-12 rounded-full bg-primary px-6 text-white">Guardar ajuste</button>
    </form>
  </div>
}
