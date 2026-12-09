import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createNovedad } from '../actions'
import { NovedadForm } from '../NovedadForm'

export default async function NewNovedadPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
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

  const { error: errorMsg } = await searchParams

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-8">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/novedades"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-foreground/50 transition-colors hover:border-primary hover:text-primary"
          aria-label="Volver a novedades"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Nueva novedad</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Crea una publicación para la sección Novedades de Balaria.
          </p>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {errorMsg}
        </p>
      )}

      <NovedadForm mode="create" action={createNovedad} />
    </div>
  )
}
