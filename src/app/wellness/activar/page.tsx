import Image from 'next/image'
import { activateWellnessCode } from './actions'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { APP_NAME } from '@/lib/brand'

export default async function WellnessActivarPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; error?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Si ya tiene acceso activo, redirigir al portal
  if (user) {
    const adminDb = createAdminClient()
    const { data: existing } = await adminDb
      .from('wellness_access')
      .select('id')
      .eq('user_id', user.id)
      .not('activated_at', 'is', null)
      .maybeSingle()
    if (existing) redirect('/wellness')
  }

  return (
    <div className="balaria-dark flex min-h-[calc(100svh-8rem)] items-center justify-center bg-[#0F2D23] px-6 py-12 text-[#F6F3EA]">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
            <Image
              src="/balaria/logos/isotipo-negativo.svg"
              alt=""
              aria-hidden="true"
              width={36}
              height={30}
              className="h-8 w-auto"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-xs tracking-wider text-[#C8D8CA]">
            <span className="h-px w-4 bg-[#DDE8DE]/35" />
            Paso 1 de 2
            <span className="h-px w-4 bg-[#DDE8DE]/35" />
          </div>
          <h1 className="font-display text-4xl font-medium text-[#F6F3EA]">Activa tu acceso</h1>
          <p className="text-sm text-[#DDE8DE]">
            Ingresa el código que recibiste para abrir tu espacio en {APP_NAME}.
          </p>
        </div>

        {params?.error && (
          <div className="rounded-2xl border border-[#F2B8B5]/40 bg-[#601410]/70 p-4 text-center text-sm text-[#F6F3EA]">
            {params.error}
          </div>
        )}

        <form action={activateWellnessCode} className="space-y-6 rounded-3xl border border-[#DDE8DE]/18 bg-[#16382C] p-8">
          <div>
            <label htmlFor="code" className="mb-2 block text-sm font-medium text-[#DDE8DE]">
              Código de acceso
            </label>
            <input
              type="text"
              id="code"
              name="code"
              required
              defaultValue={params?.code ?? ''}
              placeholder="NAT-XXXXXX"
              className="w-full rounded-2xl border border-[#DDE8DE]/28 bg-[#0F2D23] px-4 py-3 text-center font-mono text-lg uppercase tracking-widest text-[#F6F3EA] placeholder:text-[#A9C2AD] transition-colors focus:border-[#E7D7C6] focus:outline-none focus:ring-2 focus:ring-[#E7D7C6]/30"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#DDE8DE]">
              Tu correo electrónico
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              placeholder="tu@correo.com"
              className="w-full rounded-2xl border border-[#DDE8DE]/28 bg-[#0F2D23] px-4 py-3 text-[#F6F3EA] placeholder:text-[#A9C2AD] transition-colors focus:border-[#E7D7C6] focus:outline-none focus:ring-2 focus:ring-[#E7D7C6]/30"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-2xl bg-[#E7D7C6] px-6 py-3 font-semibold text-[#0F2D23] transition-colors hover:bg-[#F6F3EA]"
          >
            Continuar
          </button>
        </form>

        <div className="space-y-2.5 text-center">
          <p className="text-sm text-[#DDE8DE]">¿Ya tienes cuenta?</p>
          <a href="/wellness/login" className="inline-block text-sm font-medium text-[#E7D7C6] hover:underline underline-offset-4">
            Ingresar aquí &rarr;
          </a>
          <div className="pt-1">
            <a href="/app" className="text-xs text-[#C8D8CA] transition-colors hover:text-[#F6F3EA] hover:underline underline-offset-4">
              Volver a {APP_NAME}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
