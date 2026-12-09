import type { SupabaseClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import {
  isExpectedBalariaSupabaseProject,
  isMissingAccesoSchemaError,
  type BalariaSolicitudAcceso,
} from '@/lib/balariaAcceso'
import { decidirAccesoBalaria } from './actions'
import DecisionButtons from './DecisionButtons'

const ORIGEN_LABEL: Record<string, string> = {
  pedido: 'Pedido Natuaroma',
  qr: 'QR punto de venta',
  manual: 'Registro directo',
}

function formatFechaCo(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Bogota',
    })
  } catch {
    return iso
  }
}

export default async function AdminAccesoPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>
}) {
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

  const params = await searchParams
  const targetVerified = isExpectedBalariaSupabaseProject()

  let solicitudes: BalariaSolicitudAcceso[] = []
  let schemaMissing = false
  let loadError = ''

  if (targetVerified) {
    const { data, error } = await (supabase as unknown as SupabaseClient).rpc('balaria_listar_acceso', {
      p_estado: 'en_revision',
    })

    if (error) {
      if (isMissingAccesoSchemaError(error)) {
        schemaMissing = true
      } else {
        loadError = 'No pudimos cargar las solicitudes en este momento.'
      }
    } else if (Array.isArray(data)) {
      solicitudes = data as BalariaSolicitudAcceso[]
    }
  } else {
    loadError = 'Destino Supabase no verificado.'
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-8">
      <div>
        <h1 className="font-display text-3xl text-primary">Acceso a Balaria</h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Solicitudes en revisión de cuentas registradas sin pedido pagado ni QR de punto de venta.
        </p>
      </div>

      {params.error && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {params.error}
        </p>
      )}

      {params.saved === 'activo' && (
        <p role="status" className="rounded-xl bg-primary-fixed p-4 text-sm text-primary">
          Solicitud aprobada. La persona ya puede ingresar a Balaria.
        </p>
      )}

      {params.saved === 'rechazado' && (
        <p role="status" className="rounded-xl bg-surface-container p-4 text-sm text-on-surface">
          Solicitud rechazada.
        </p>
      )}

      {schemaMissing && (
        <div role="status" className="rounded-2xl border border-outline-variant bg-surface p-6 text-sm text-on-surface-variant">
          La tabla de acceso aún no existe en Supabase. Aplica la migración{' '}
          <code className="font-mono text-primary">2026-12-09_balaria_acceso.sql</code> para habilitar la aprobación manual.
        </div>
      )}

      {loadError && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {loadError}
        </p>
      )}

      {!schemaMissing && !loadError && (
        <section className="overflow-hidden rounded-2xl border border-outline-variant bg-surface">
          <div className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
            <h2 className="font-display text-lg font-semibold text-primary">
              En revisión ({solicitudes.length})
            </h2>
          </div>

          {solicitudes.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-on-surface-variant">
              No hay solicitudes en revisión en este momento.
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/60">
              {solicitudes.map((item) => (
                <div
                  key={item.user_id}
                  className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate font-semibold text-on-surface">
                      {item.full_name || 'Sin nombre registrado'}
                    </p>
                    <p className="truncate font-mono text-xs text-on-surface-variant">
                      {item.email || item.user_id}
                    </p>
                    <p className="text-xs text-outline">
                      {ORIGEN_LABEL[item.origen] ?? item.origen} · Solicitado el {formatFechaCo(item.creado_en)}
                    </p>
                  </div>

                  <DecisionButtons userId={item.user_id} action={decidirAccesoBalaria} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
