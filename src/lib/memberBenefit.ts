import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'

export type MemberBenefit = { enabled: boolean; percent: number }
export const DISABLED_BENEFIT: MemberBenefit = { enabled: false, percent: 0 }
const EXPECTED_REF = 'sjiyzmnoxfseforxufhf'

export function isExpectedSupabaseProject() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').hostname === `${EXPECTED_REF}.supabase.co`
  } catch {
    return false
  }
}

// La tabla puede no existir aún: el fallo siempre deja el beneficio apagado.
export async function getMemberBenefit(): Promise<MemberBenefit> {
  if (!isExpectedSupabaseProject()) return DISABLED_BENEFIT
  try {
    const { data, error } = await createAdminClient()
      .from('app_settings')
      .select('enabled,percent')
      .eq('key', 'registered_customer_benefit')
      .maybeSingle()
    if (error || !data || data.enabled !== true) return DISABLED_BENEFIT
    const percent = Number(data.percent)
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) return DISABLED_BENEFIT
    return { enabled: true, percent }
  } catch {
    return DISABLED_BENEFIT
  }
}
