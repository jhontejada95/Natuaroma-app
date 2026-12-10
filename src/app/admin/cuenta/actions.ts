'use server'

import { createClient } from '@/lib/supabase/server'
import { isRateLimited } from '@/lib/ratelimit'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

const BASE = '/admin/cuenta'

function fail(message: string): never {
  redirect(`${BASE}?error=${encodeURIComponent(message)}`)
}

/** Reglas mínimas: 10+ caracteres, con letras y números, y no demasiado obvia. */
function validarContrasena(nueva: string): string | null {
  if (nueva.length < 10) return 'La nueva contraseña debe tener al menos 10 caracteres.'
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(nueva) || !/\d/.test(nueva)) return 'Usa letras y números en la nueva contraseña.'
  if (/^(.)\1+$/.test(nueva) || /(1234|abcd|qwer|password|contrase)/i.test(nueva)) return 'Esa contraseña es muy fácil de adivinar. Elige otra.'
  return null
}

export async function changeAdminPassword(formData: FormData) {
  const headersList = await headers()
  const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anonymous'
  if (await isRateLimited('reset_password', ip)) fail('Demasiados intentos. Espera unos minutos.')

  const actual = String(formData.get('current_password') ?? '')
  const nueva = String(formData.get('new_password') ?? '')
  const confirmacion = String(formData.get('confirm_password') ?? '')

  if (!actual || !nueva) fail('Completa todos los campos.')
  if (nueva !== confirmacion) fail('La confirmación no coincide con la nueva contraseña.')
  if (nueva === actual) fail('La nueva contraseña debe ser distinta de la actual.')
  const problema = validarContrasena(nueva)
  if (problema) fail(problema)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) redirect('/admin/login')

  // Verifica la contraseña actual antes de permitir el cambio
  const { error: verificacion } = await supabase.auth.signInWithPassword({ email: user.email, password: actual })
  if (verificacion) fail('La contraseña actual no es correcta.')

  const { error } = await supabase.auth.updateUser({ password: nueva })
  if (error) fail('No se pudo cambiar la contraseña. Intenta de nuevo en unos minutos.')

  redirect(`${BASE}?ok=1`)
}
