import type { SupabaseClient } from '@supabase/supabase-js'

export type BalariaEstadoAcceso = 'activo' | 'en_revision' | 'rechazado'
export type BalariaOrigenAcceso = 'pedido' | 'qr' | 'manual'

export interface BalariaSolicitudAcceso {
  user_id: string
  email: string
  full_name: string
  estado: BalariaEstadoAcceso
  origen: BalariaOrigenAcceso
  creado_en: string
  revisado_en: string | null
}

const EXPECTED_REF = 'sjiyzmnoxfseforxufhf'
const MISSING_SCHEMA_CODES = new Set(['42P01', '42883', 'PGRST202', 'PGRST205'])

export function isExpectedBalariaSupabaseProject(): boolean {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').hostname === `${EXPECTED_REF}.supabase.co`
  } catch {
    return false
  }
}

export function isValidEstadoAcceso(value: unknown): value is BalariaEstadoAcceso {
  return value === 'activo' || value === 'en_revision' || value === 'rechazado'
}

export function isMissingAccesoSchemaError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false
  if (error.code && MISSING_SCHEMA_CODES.has(error.code)) return true
  const msg = (error.message || '').toLowerCase()
  return (
    msg.includes('balaria_acceso') ||
    msg.includes('balaria_resolver_acceso') ||
    msg.includes('balaria_listar_acceso') ||
    msg.includes('balaria_decidir_acceso')
  ) && (msg.includes('does not exist') || msg.includes('could not find'))
}

/**
 * Consulta o resuelve el acceso del usuario autenticado usando únicamente el cliente de sesión (anon+RLS).
 * Si la migración aún no está aplicada en Supabase, devuelve schemaMissing=true para no romper pantallas existentes.
 */
export async function resolveServerBalariaAcceso(
  supabase: SupabaseClient,
  userId: string,
  src?: string | null,
  forceResolve = false
): Promise<{ estado: BalariaEstadoAcceso | null; schemaMissing: boolean }> {
  const cleanSrc = src === 'qr' ? 'qr' : null

  if (!forceResolve && !cleanSrc) {
    const { data, error } = await supabase
      .from('balaria_acceso')
      .select('estado')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) {
      if (isMissingAccesoSchemaError(error)) {
        return { estado: null, schemaMissing: true }
      }
      return { estado: 'en_revision', schemaMissing: false }
    }

    if (data && isValidEstadoAcceso(data.estado)) {
      if (data.estado === 'activo') {
        return { estado: 'activo', schemaMissing: false }
      }
      // Si está en revisión, re-evaluamos por si ya realizó un pedido pagado o entró por QR.
    }
  }

  const { data: resolved, error: rpcError } = await supabase.rpc('balaria_resolver_acceso', {
    src: cleanSrc,
  })

  if (rpcError) {
    if (isMissingAccesoSchemaError(rpcError)) {
      return { estado: null, schemaMissing: true }
    }
    return { estado: 'en_revision', schemaMissing: false }
  }

  if (isValidEstadoAcceso(resolved)) {
    return { estado: resolved, schemaMissing: false }
  }

  return { estado: 'en_revision', schemaMissing: false }
}
