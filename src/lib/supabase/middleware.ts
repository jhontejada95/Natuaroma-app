import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { resolveServerBalariaAcceso } from '@/lib/balariaAcceso'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Proteger /admin
  if (
    request.nextUrl.pathname.startsWith('/admin') &&
    !request.nextUrl.pathname.startsWith('/admin/login') &&
    !request.nextUrl.pathname.startsWith('/admin/forgot-password') &&
    !request.nextUrl.pathname.startsWith('/admin/reset-password')
  ) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/login'
      return NextResponse.redirect(url)
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    if (profile?.role !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  // Proteger /wellness — rutas publicas excluidas
  const pathname = request.nextUrl.pathname
  const isWellnessRoute = pathname.startsWith('/wellness')
  const isPublicWellness =
    pathname.startsWith('/wellness/activar') ||
    pathname.startsWith('/wellness/login') ||
    pathname.startsWith('/wellness/forgot-password') ||
    pathname.startsWith('/wellness/reset-password') ||
    pathname.startsWith('/wellness/demo') ||
    pathname.startsWith('/wellness/producto/') ||
    pathname.startsWith('/wellness/registro') ||
    pathname.startsWith('/wellness/privacidad') ||
    pathname.startsWith('/wellness/acceso')

  if (isWellnessRoute && !isPublicWellness) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/wellness/login'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }

    const srcParam = request.nextUrl.searchParams.get('src')
    const { estado, schemaMissing } = await resolveServerBalariaAcceso(
      supabase as unknown as SupabaseClient,
      user.id,
      srcParam
    )
    if (!schemaMissing && estado !== 'activo') {
      const url = request.nextUrl.clone()
      url.pathname = '/wellness/acceso'
      url.search = ''
      return NextResponse.redirect(url)
    }
  } else if (isWellnessRoute && user && pathname.startsWith('/wellness/producto/')) {
    const srcParam = request.nextUrl.searchParams.get('src')
    const { estado, schemaMissing } = await resolveServerBalariaAcceso(
      supabase as unknown as SupabaseClient,
      user.id,
      srcParam,
      srcParam === 'qr'
    )
    if (!schemaMissing && estado !== 'activo') {
      const url = request.nextUrl.clone()
      url.pathname = '/wellness/acceso'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  // Inyectar pathname para que los layouts puedan leerlo
  supabaseResponse.headers.set('x-pathname', request.nextUrl.pathname)

  return supabaseResponse
}
