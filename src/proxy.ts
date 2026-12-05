import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/app' || request.nextUrl.pathname === '/wellness/demo') {
    const response = NextResponse.next({ request })
    response.headers.set('x-pathname', request.nextUrl.pathname)
    return response
  }
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static assets and optimized images.
     * Proxy still protects admin/wellness routes through updateSession().
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
