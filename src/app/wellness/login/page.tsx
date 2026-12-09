import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { WellnessPasswordLogin } from '@/components/wellness/WellnessPasswordLogin'
import { resolveServerBalariaAcceso } from '@/lib/balariaAcceso'

export default async function WellnessLoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string
    error?: string
    email?: string
    welcome?: string
    message?: string
    src?: string
    code?: string
    token_hash?: string
    type?: string
    confirmed?: string
  }>
}) {
  const params = await searchParams
  const safeNextParam = params?.next?.startsWith('/wellness') && !params.next.startsWith('//') ? params.next : ''
  const isQr = params?.src === 'qr' || /[?&]src=qr(?:&|$)/.test(safeNextParam)

  // Si Supabase redirige desde el correo de confirmación directo a /wellness/login con código PKCE o token_hash,
  // delegamos el intercambio de sesión al Route Handler /auth/confirm (que sí puede escribir cookies).
  const confirmNextParams = new URLSearchParams({ confirmed: '1' })
  if (isQr) confirmNextParams.set('src', 'qr')
  if (safeNextParam) confirmNextParams.set('next', safeNextParam)
  const confirmNext = `/wellness/login?${confirmNextParams.toString()}`

  if (params?.code) {
    redirect(
      '/auth/confirm?code=' +
        encodeURIComponent(params.code) +
        '&next=' +
        encodeURIComponent(confirmNext) +
        '&signup=1' +
        (isQr ? '&src=qr' : '')
    )
  }
  if (params?.token_hash && params?.type) {
    redirect(
      '/auth/confirm?token_hash=' +
        encodeURIComponent(params.token_hash) +
        '&type=' +
        encodeURIComponent(params.type) +
        '&next=' +
        encodeURIComponent(confirmNext) +
        '&signup=1' +
        (isQr ? '&src=qr' : '')
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const next = safeNextParam || '/wellness'
  const effectiveQr = isQr

  if (user) {
    const meta = (user.user_metadata || {}) as Record<string, unknown>
    const metaQr = typeof meta.balaria_acceso_src === 'string' && meta.balaria_acceso_src === 'qr'
    const { estado, schemaMissing } = await resolveServerBalariaAcceso(
      supabase as unknown as SupabaseClient,
      user.id,
      effectiveQr || metaQr ? 'qr' : null,
      true
    )
    if (!schemaMissing && estado !== 'activo') {
      redirect('/wellness/acceso')
    }
    redirect(next)
  }

  const infoMessage =
    params?.message ||
    (params?.confirmed === '1' ? 'Tu correo quedó confirmado. Ingresa con tu correo y contraseña.' : '')

  const signupHref = effectiveQr ? '/wellness/registro?src=qr' : '/wellness/registro'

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
          <h1 className="font-display text-4xl font-medium text-[#F6F3EA]">Qué bueno volver a verte.</h1>
          <p className="text-[#DDE8DE]">Tu pausa empieza aquí.</p>
        </div>

        {params?.error && (
          <div className="rounded-2xl border border-[#F2B8B5]/40 bg-[#601410]/70 p-4 text-center text-sm text-[#F6F3EA]">
            {params.error}
          </div>
        )}

        {infoMessage && (
          <div className="rounded-2xl border border-[#E7D7C6]/35 bg-[#E7D7C6]/15 p-4 text-center text-sm text-[#F6F3EA]">
            {infoMessage}
          </div>
        )}

        <WellnessPasswordLogin
          next={next}
          email={params?.email ?? ''}
          welcome={params?.welcome === '1'}
          src={effectiveQr ? 'qr' : ''}
        />

        <div className="space-y-3 text-center">
          <p className="text-sm text-[#DDE8DE]">¿Aún no tienes cuenta en Balaria?</p>
          <div className="flex flex-col gap-2.5">
            <Link
              href={signupHref}
              className="inline-flex w-full items-center justify-center rounded-2xl border border-[#E7D7C6]/45 bg-[#16382C] px-5 py-3 text-sm font-semibold text-[#F6F3EA] transition-colors hover:bg-[#1E4738]"
            >
              Crear cuenta
            </Link>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                href="/wellness/forgot-password"
                className="inline-flex items-center justify-center rounded-2xl border border-[#DDE8DE]/25 bg-white/5 px-4 py-2.5 text-xs font-medium text-[#DDE8DE] transition-colors hover:bg-white/10 hover:text-[#F6F3EA]"
              >
                Olvidé mi contraseña
              </Link>
              <Link
                href="/wellness/demo"
                className="inline-flex items-center justify-center rounded-2xl border border-[#DDE8DE]/25 bg-white/5 px-4 py-2.5 text-xs font-medium text-[#DDE8DE] transition-colors hover:bg-white/10 hover:text-[#F6F3EA]"
              >
                Recorrido de bienvenida
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
