'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import appText from '@/lib/balariaContent/textos-app.json'
import ritualContent from '@/lib/balariaContent/productos-rituales.json'
import { getBogotaDayKey } from '@/lib/balariaGuias'
import { sendBalariaDataRequestEmail } from '@/lib/email'

const EXPECTED_REF = 'sjiyzmnoxfseforxufhf'
function verifiedTarget() {
  try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').hostname === EXPECTED_REF + '.supabase.co' } catch { return false }
}
async function identity() {
  if (!verifiedTarget()) return null
  const auth = await createClient()
  const { data: { user } } = await auth.auth.getUser()
  return user
}
export async function saveUserProduct(slug: string, source: 'qr' | 'manual' = 'manual', acquiredAt?: string) {
  const user = await identity()
  if (!user || !/^[a-z0-9-]{3,80}$/.test(slug)) return false
  if (acquiredAt && !/^\d{4}-\d{2}-\d{2}$/.test(acquiredAt)) return false
  const db = (await createClient()) as unknown as SupabaseClient
  const { error } = await db.from('user_products').insert({ user_id: user.id, product_slug: slug, source, acquired_at: acquiredAt || new Date().toISOString().slice(0, 10) })
  return !error || error.code === '23505'
}
export async function removeUserProduct(slug: string) {
  const user = await identity()
  if (!user || !/^[a-z0-9-]{3,80}$/.test(slug)) return false
  const { error } = await ((await createClient()) as unknown as SupabaseClient)
    .from('user_products').delete().eq('user_id', user.id).eq('product_slug', slug)
  return !error
}
export async function saveCheckin(mood: string) {
  const user = await identity()
  if (!user || !['sereno', 'energia', 'cargado', 'cansado'].includes(mood)) return false
  const { error } = await ((await createClient()) as unknown as SupabaseClient).from('checkins').insert({ user_id: user.id, mood })
  return !error
}
export async function saveHabit(key: string) {
  const user = await identity()
  if (!user || !/^[a-z0-9-]{3,80}$/.test(key)) return false
  const { error } = await ((await createClient()) as unknown as SupabaseClient).from('habitos').upsert({ user_id: user.id, habit_key: key, completed_on: new Date().toISOString().slice(0, 10) }, { onConflict: 'user_id,habit_key,completed_on' })
  return !error
}
export async function sendNubaria(kind: 'idea' | 'aliado', payload: { idea?: string; name?: string; email?: string; proposal?: string }) {
  const user = await identity()
  if (!user) return false
  const db = (await createClient()) as unknown as SupabaseClient
  if (kind === 'idea' && payload.idea && payload.idea.length >= 10 && payload.idea.length <= 2000) {
    const { error } = await db.from('nubaria_ideas').insert({ user_id: user.id, idea: payload.idea, consent_at: new Date().toISOString() })
    return !error
  }
  if (kind === 'aliado' && payload.name && payload.email && payload.proposal && payload.proposal.length >= 10 && payload.proposal.length <= 2000) {
    const { error } = await db.from('nubaria_aliados').insert({ user_id: user.id, name: payload.name.slice(0, 120), email: payload.email.slice(0, 240), proposal: payload.proposal, consent_at: new Date().toISOString() })
    return !error
  }
  return false
}

export async function signOutWellness() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/wellness/login?message=' + encodeURIComponent(appText.errores_y_confirmaciones.confirmaciones.sesion_cerrada))
}

export async function deleteWellnessAccount(): Promise<{ ok: boolean; message: string }> {
  if (!verifiedTarget()) {
    return { ok: false, message: 'No pudimos verificar el entorno para eliminar tu cuenta.' }
  }
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return { ok: false, message: 'No encontramos una sesión activa para eliminar esta cuenta.' }
    }
    const { error } = await (supabase as unknown as SupabaseClient).rpc('delete_my_account')
    if (error) {
      return {
        ok: false,
        message: 'No pudimos completar la eliminación de tu cuenta en este momento. Intenta nuevamente más tarde o solicítala desde Privacidad y datos (Ley 1581).',
      }
    }
    await supabase.auth.signOut().catch(() => {})
    return {
      ok: true,
      message: 'Tu cuenta fue eliminada.',
    }
  } catch {
    return {
      ok: false,
      message: 'No pudimos completar la eliminación de tu cuenta en este momento. Intenta nuevamente más tarde o solicítala desde Privacidad y datos (Ley 1581).',
    }
  }
}

const VALID_DAILY_MOODS = new Set(['Sereno', 'Con energía', 'Cargado', 'Cansado'])
const VALID_DAILY_REST = new Set(['Profundo', 'Irregular', 'Ligero'])
const VALID_EVENTS = new Set([
  'guia_abierta',
  'experiencia_iniciada',
  'experiencia_completada',
  'producto_registrado',
  'agregado_a_bolsa',
])

export type BalariaEventName =
  | 'guia_abierta'
  | 'experiencia_iniciada'
  | 'experiencia_completada'
  | 'producto_registrado'
  | 'agregado_a_bolsa'

export interface BalariaDailyRecordPayload {
  recorded_on: string
  mood?: string | null
  rest?: string | null
  journal?: string | null
  habit_completed?: boolean
  points_awarded?: number
}

export async function getDailyRecords30Days(): Promise<{ ok: boolean; records: BalariaDailyRecordPayload[] }> {
  try {
    const user = await identity()
    if (!user) return { ok: false, records: [] }
    const since = getBogotaDayKey(new Date(Date.now() - 30 * 86400000))
    const db = (await createClient()) as unknown as SupabaseClient
    const { data, error } = await db
      .from('balaria_daily_records')
      .select('recorded_on,mood,rest,journal,habit_completed,points_awarded')
      .eq('user_id', user.id)
      .gte('recorded_on', since)
      .order('recorded_on', { ascending: false })
      .limit(31)
    if (error || !Array.isArray(data)) return { ok: false, records: [] }
    return { ok: true, records: data as BalariaDailyRecordPayload[] }
  } catch {
    return { ok: false, records: [] }
  }
}

export async function upsertDailyRecord(input: BalariaDailyRecordPayload): Promise<boolean> {
  try {
    const user = await identity()
    if (!user || !/^\d{4}-\d{2}-\d{2}$/.test(input.recorded_on)) return false
    const db = (await createClient()) as unknown as SupabaseClient
    const { data: existing } = await db
      .from('balaria_daily_records')
      .select('mood,rest,journal,habit_completed,points_awarded')
      .eq('user_id', user.id)
      .eq('recorded_on', input.recorded_on)
      .maybeSingle()

    const prev = (existing || null) as Omit<BalariaDailyRecordPayload, 'recorded_on'> | null

    const mood =
      input.mood !== undefined
        ? (input.mood && VALID_DAILY_MOODS.has(input.mood) ? input.mood : null)
        : (prev?.mood ?? null)

    const rest =
      input.rest !== undefined
        ? (input.rest && VALID_DAILY_REST.has(input.rest) ? input.rest : null)
        : (prev?.rest ?? null)

    const journal =
      input.journal !== undefined
        ? (typeof input.journal === 'string' && input.journal.trim() ? input.journal.trim().slice(0, 1000) : null)
        : (prev?.journal ?? null)

    const habit_completed =
      input.habit_completed !== undefined
        ? Boolean(input.habit_completed)
        : Boolean(prev?.habit_completed)

    const hasActivity = Boolean(mood || rest || journal || habit_completed)
    const requestedPoints = typeof input.points_awarded === 'number' && Number.isFinite(input.points_awarded)
      ? Math.max(0, Math.min(100, Math.trunc(input.points_awarded)))
      : 0
    const prevPoints = typeof prev?.points_awarded === 'number' ? prev.points_awarded : 0
    const points_awarded = Math.max(prevPoints, requestedPoints, hasActivity ? 5 : 0)

    const { error } = await db
      .from('balaria_daily_records')
      .upsert(
        {
          user_id: user.id,
          recorded_on: input.recorded_on,
          mood,
          rest,
          journal,
          habit_completed,
          points_awarded,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,recorded_on' }
      )
    return !error
  } catch {
    return false
  }
}

export async function recordBalariaEvent(event: BalariaEventName, ref: string): Promise<void> {
  try {
    if (!VALID_EVENTS.has(event)) return
    const cleanRef = ref.trim().slice(0, 160)
    if (!cleanRef) return
    const user = await identity()
    if (!user) return
    const db = (await createClient()) as unknown as SupabaseClient
    await db.from('balaria_events').insert({
      user_id: user.id,
      event,
      ref: cleanRef,
    })
  } catch {
    // fire-and-forget: errores ignorados
  }
}

export async function requestBalariaData(requestedEmail: string): Promise<{ ok: boolean; sent: boolean; message: string }> {
  const cleanEmail = requestedEmail.trim().toLowerCase().slice(0, 240)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      ok: false,
      sent: false,
      message: 'Ingresa un correo electrónico válido para enviarte tus datos.',
    }
  }
  const user = await identity()
  if (!user) {
    return {
      ok: false,
      sent: false,
      message: 'Inicia sesión para solicitar una copia de tus datos.',
    }
  }
  const db = (await createClient()) as unknown as SupabaseClient
  const meta = (user.user_metadata || {}) as Record<string, unknown>
  const firstName = typeof meta.first_name === 'string' ? meta.first_name.trim() : ''
  const lastName = typeof meta.last_name === 'string' ? meta.last_name.trim() : ''
  const fullName =
    [firstName, lastName].filter(Boolean).join(' ') ||
    (typeof meta.full_name === 'string' ? meta.full_name.trim() : '') ||
    (typeof meta.name === 'string' ? meta.name.trim() : '')

  const [{ data: ownedRows }, { data: recordRows }] = await Promise.all([
    db.from('user_products').select('product_slug').eq('user_id', user.id),
    db
      .from('balaria_daily_records')
      .select('recorded_on,mood,rest,journal,habit_completed')
      .eq('user_id', user.id)
      .order('recorded_on', { ascending: false })
      .limit(90),
  ])

  const productNames = Array.isArray(ownedRows)
    ? [...new Set(ownedRows.map((row: { product_slug?: string }) => row.product_slug || '').filter(Boolean))].map(
        (slug) => ritualContent.productos.find((p) => p.slug === slug)?.nombre || slug
      )
    : []

  const dailyRecords = Array.isArray(recordRows)
    ? (recordRows as Array<{
        recorded_on: string
        mood?: string | null
        rest?: string | null
        journal?: string | null
        habit_completed?: boolean
      }>)
    : []

  const createdLabel = user.created_at
    ? new Date(user.created_at).toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'America/Bogota',
      })
    : 'Hoy'

  const emailResult = await sendBalariaDataRequestEmail({
    to: cleanEmail,
    data: {
      fullName,
      accountEmail: user.email || cleanEmail,
      createdAt: createdLabel,
      ownedProducts: productNames,
      dailyRecords,
    },
  })

  try {
    await db.from('balaria_data_requests').insert({
      user_id: user.id,
      requested_email: cleanEmail,
      status: emailResult.sent ? 'sent' : 'pending',
    })
  } catch {
    // La migración puede estar pendiente de aplicar en Supabase; no interrumpe la respuesta al usuario.
  }

  if (emailResult.sent) {
    return {
      ok: true,
      sent: true,
      message: 'Recibimos tu solicitud y te enviamos tus datos legibles al correo indicado.',
    }
  }
  return {
    ok: true,
    sent: false,
    message: 'Recibimos tu solicitud; te la enviaremos en las próximas 48 horas.',
  }
}
