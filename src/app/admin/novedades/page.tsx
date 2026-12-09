import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, Edit3, Newspaper } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { isExpectedBalariaSupabaseProject } from '@/lib/balariaAcceso'
import { deleteNovedad, togglePublishNovedad } from './actions'
import { DeleteNovedadModalButton } from './DeleteNovedadModalButton'

const SAVED_MESSAGES: Record<string, string> = {
  creada: 'Borrador guardado correctamente. Aún no es visible en Balaria.',
  borrador: 'Borrador guardado correctamente. Aún no es visible en Balaria.',
  programada: 'Novedad programada correctamente.',
  actualizada: 'Cambios guardados correctamente.',
  publicada: 'Novedad publicada. Ya se ve en Balaria.',
  despublicada: 'Novedad pasada a borrador.',
  eliminada: 'Novedad eliminada.',
}

function formatFechaCo(iso: string | null): string {
  if (!iso) return '—'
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

export default async function AdminNovedadesPage({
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

  let novedades: Array<{
    id: string
    slug: string
    title: string
    summary: string | null
    image_url: string | null
    published_at: string | null
    created_at: string
  }> = []
  let loadError = ''

  if (targetVerified) {
    const { data, error } = await supabase
      .from('novedades')
      .select('id, slug, title, summary, image_url, published_at, created_at')
      .order('published_at', { ascending: false, nullsFirst: true })
      .order('created_at', { ascending: false })

    if (error) {
      loadError =
        'No pudimos cargar las novedades. Verifica que la migración 2026-12-10_novedades_editor.sql esté aplicada.'
    } else if (Array.isArray(data)) {
      novedades = data
    }
  } else {
    loadError = 'Destino Supabase no verificado.'
  }

  const nowMs = Date.now()
  const savedMessage = params.saved ? SAVED_MESSAGES[params.saved] : null

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Novedades Balaria</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            {novedades.length} novedad{novedades.length !== 1 ? 'es' : ''} en total
          </p>
        </div>
        <Link
          href="/admin/novedades/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-surface shadow-sm transition-colors hover:bg-primary-container"
        >
          <Plus size={18} />
          Nueva
        </Link>
      </div>

      {params.error && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {params.error}
        </p>
      )}

      {savedMessage && (
        <p role="status" className="rounded-xl bg-primary-fixed p-4 text-sm text-primary">
          {savedMessage}
        </p>
      )}

      {loadError && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {loadError}
        </p>
      )}

      {!loadError && (
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-variant bg-surface-dim">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-foreground/60">
                  Novedad
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-foreground/60">
                  Estado
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-foreground/60">
                  Publicación
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-foreground/60">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {novedades.map((item) => {
                const isPublished = Boolean(
                  item.published_at && new Date(item.published_at).getTime() <= nowMs
                )
                const isScheduled = Boolean(
                  item.published_at && new Date(item.published_at).getTime() > nowMs
                )

                return (
                  <tr key={item.id} className="transition-colors hover:bg-surface-dim/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt=""
                            className="h-11 w-14 shrink-0 rounded-lg border border-outline-variant object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-outline-variant bg-surface-dim text-foreground/30">
                            <Newspaper size={16} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-primary">{item.title}</div>
                          <div className="mt-0.5 truncate font-mono text-xs text-foreground/45">
                            {item.slug}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isPublished
                            ? 'bg-primary-fixed text-primary'
                            : isScheduled
                              ? 'bg-secondary-fixed text-on-secondary-fixed'
                              : 'border border-outline-variant/70 bg-surface-container text-foreground/65'
                        }`}
                      >
                        {isPublished ? 'Publicada' : isScheduled ? 'Programada' : 'Borrador'}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-xs text-on-surface-variant">
                      {formatFechaCo(item.published_at)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <form action={togglePublishNovedad}>
                          <input type="hidden" name="id" value={item.id} />
                          <input
                            type="hidden"
                            name="action"
                            value={isPublished ? 'unpublish' : 'publish'}
                          />
                          <button
                            type="submit"
                            className="rounded-lg px-3 py-1.5 text-xs font-medium text-foreground/70 transition-colors hover:bg-surface-container hover:text-primary"
                          >
                            {isPublished ? 'Despublicar' : 'Publicar'}
                          </button>
                        </form>

                        <Link
                          href={`/admin/novedades/${item.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-foreground/70 transition-colors hover:bg-primary-fixed hover:text-primary"
                        >
                          <Edit3 size={14} />
                          Editar
                        </Link>

                        <DeleteNovedadModalButton
                          id={item.id}
                          title={item.title}
                          onDelete={deleteNovedad}
                        />
                      </div>
                    </td>
                  </tr>
                )
              })}

              {novedades.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-foreground/50">
                      <Newspaper size={36} className="opacity-35" />
                      <p className="text-sm font-medium">Aún no hay novedades en la tabla.</p>
                      <Link
                        href="/admin/novedades/new"
                        className="text-sm font-semibold text-primary hover:underline"
                      >
                        Crear la primera novedad
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
