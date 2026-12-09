import { type EmailOtpType, type SupabaseClient } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { resolveServerBalariaAcceso } from '@/lib/balariaAcceso'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const rawNext = searchParams.get('next') ?? '/admin/products'
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/wellness/login'
  const isSignup = searchParams.get('signup') === '1'
  const isQr = searchParams.get('src') === 'qr' || /[?&]src=qr(?:&|$)/.test(next)

  const buildTargetUrl = (path: string) => {
    const target = new URL(path, request.url)
    if (isQr && path.startsWith('/wellness') && !target.searchParams.has('src')) {
      target.searchParams.set('src', 'qr')
    }
    return target
  }

  const supabase = await createClient()

  const handleSuccess = async () => {
    if (next.startsWith('/wellness')) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const meta = (user.user_metadata || {}) as Record<string, unknown>
        const metaQr = typeof meta.balaria_acceso_src === 'string' && meta.balaria_acceso_src === 'qr'
        await resolveServerBalariaAcceso(
          supabase as unknown as SupabaseClient,
          user.id,
          isQr || metaQr ? 'qr' : null,
          true
        )
      }
    }
    return NextResponse.redirect(buildTargetUrl(next))
  }

  // Flujo PKCE (código de autorización) — Supabase v2 por defecto
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return handleSuccess()
    }
  }

  // Flujo implícito (token_hash) — fallback
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash })
    if (!error) {
      return handleSuccess()
    }
  }

  // Si vino de confirmación de registro en otro navegador/dispositivo (sin cookie PKCE),
  // el correo ya quedó confirmado en Supabase y puede iniciar sesión en Balaria.
  if (isSignup && next.startsWith('/wellness/login')) {
    const loginUrl = buildTargetUrl(next)
    loginUrl.searchParams.set('message', 'Tu correo quedó confirmado. Ingresa con tu correo y contraseña.')
    return NextResponse.redirect(loginUrl)
  }

  // Falló — redirigir al login correspondiente con error
  const isWellness = next.startsWith('/wellness')
  const loginPath = isWellness ? '/wellness/login' : '/admin/login'
  const loginUrl = buildTargetUrl(loginPath)
  loginUrl.searchParams.set('error', 'Enlace inválido o expirado. Solicita uno nuevo.')
  return NextResponse.redirect(loginUrl)
}
