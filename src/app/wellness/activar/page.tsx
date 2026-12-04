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
    <div className="balaria-dark min-h-screen bg-[#0F2D23] text-[#F6F3EA] flex items-center justify-center px-6 py-12">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto">
            <Image
              src="/balaria/logos/isotipo-negativo.svg"
              alt=""
              aria-hidden="true"
              width={36}
              height={30}
              className="h-8 w-auto"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-[#DDE8DE]/75 text-xs tracking-wider">
            <span className="w-4 h-px bg-[#DDE8DE]/30" />
            Paso 1 de 2
            <span className="w-4 h-px bg-[#DDE8DE]/30" />
          </div>
          <h1 className="text-4xl font-display font-medium text-[#F6F3EA]">Activa tu acceso</h1>
          <p className="text-[#DDE8DE] text-sm">
            Ingresa el código que recibiste para abrir tu espacio en {APP_NAME}.
          </p>
        </div>

        {params?.error && (
          <div className="bg-error/20 border border-error/30 text-[#F6F3EA] rounded-2xl p-4 text-sm text-center">
            {params.error}
          </div>
        )}

        <form action={activateWellnessCode} className="bg-white/5 rounded-3xl p-8 border border-white/15 space-y-6">
          <div>
            <label htmlFor="code" className="block text-sm font-medium text-[#DDE8DE] mb-2">
              Código de acceso
            </label>
            <input
              type="text"
              id="code"
              name="code"
              required
              defaultValue={params?.code ?? ''}
              placeholder="NAT-XXXXXX"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-[#F6F3EA] placeholder:text-[#DDE8DE]/40 focus:outline-none focus:border-[#E7D7C6] focus:ring-2 focus:ring-[#E7D7C6]/25 transition-colors font-mono text-lg text-center uppercase tracking-widest"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#DDE8DE] mb-2">
              Tu correo electrónico
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              placeholder="tu@correo.com"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-[#F6F3EA] placeholder:text-[#DDE8DE]/40 focus:outline-none focus:border-[#E7D7C6] focus:ring-2 focus:ring-[#E7D7C6]/25 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#E7D7C6] text-[#0F2D23] font-semibold py-3 px-6 rounded-2xl hover:bg-[#F6F3EA] transition-colors"
          >
            Continuar
          </button>
        </form>

        <div className="text-center space-y-2">
          <p className="text-[#DDE8DE]/75 text-sm">¿Ya tienes cuenta?</p>
          <a href="/wellness/login" className="text-[#E7D7C6] text-sm font-medium hover:underline">
            Ingresar aquí &rarr;
          </a>
          <br />
          <a href="/app" className="text-[#DDE8DE]/70 text-xs hover:text-[#F6F3EA]">
            Volver a {APP_NAME}
          </a>
        </div>
      </div>
    </div>
  )
}
