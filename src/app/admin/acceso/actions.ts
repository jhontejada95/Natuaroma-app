'use server'

import type { SupabaseClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isExpectedBalariaSupabaseProject } from '@/lib/balariaAcceso'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function requireAdminSession() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/admin/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.role !== 'admin') {
    redirect('/')
  }

  return { supabase, user }
}

export async function decidirAccesoBalaria(formData: FormData) {
  const { supabase } = await requireAdminSession()

  if (!isExpectedBalariaSupabaseProject()) {
    redirect('/admin/acceso?error=' + encodeURIComponent('Destino Supabase no verificado.'))
  }

  const userId = String(formData.get('user_id') || '').trim()
  const estado = String(formData.get('estado') || '').trim()

  if (!UUID_REGEX.test(userId) || (estado !== 'activo' && estado !== 'rechazado')) {
    redirect('/admin/acceso?error=' + encodeURIComponent('Datos de solicitud inválidos.'))
  }

  const { error } = await (supabase as unknown as SupabaseClient).rpc('balaria_decidir_acceso', {
    p_user_id: userId,
    p_estado: estado,
  })

  if (error) {
    redirect(
      '/admin/acceso?error=' +
        encodeURIComponent('No se pudo actualizar la solicitud. Verifica que la migración esté aplicada.')
    )
  }

  revalidatePath('/admin/acceso')
  redirect('/admin/acceso?saved=' + encodeURIComponent(estado))
}
