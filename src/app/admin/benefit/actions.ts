'use server'

import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { isExpectedSupabaseProject } from '@/lib/memberBenefit'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function saveMemberBenefit(formData: FormData) {
  await requireAdmin()
  if (!isExpectedSupabaseProject()) redirect('/admin/benefit?error=Destino+Supabase+no+verificado')
  const enabled = formData.get('enabled') === 'on'
  const percent = Number(formData.get('percent'))
  if (!Number.isFinite(percent) || percent < 0 || percent > 100 || (enabled && percent === 0)) {
    redirect('/admin/benefit?error=Indica+un+porcentaje+entre+1+y+100')
  }
  const { error } = await createAdminClient().from('app_settings').upsert({
    key: 'registered_customer_benefit', enabled, percent, updated_at: new Date().toISOString(),
  }, { onConflict: 'key' })
  if (error) redirect('/admin/benefit?error=No+se+pudo+guardar.+Comprueba+que+la+migracion+este+aplicada')
  revalidatePath('/admin/benefit')
  revalidatePath('/wellness', 'layout')
  revalidatePath('/checkout')
  redirect('/admin/benefit?saved=1')
}
