import type { Metadata, Viewport } from 'next'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { LogOut } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'
import { balariaFontClasses } from '@/lib/balaria-fonts'
import { BalariaIcon, type BalariaIconName } from '@/components/balaria/BalariaIcon'
import { BalariaHeader } from '@/components/balaria/BalariaHeader'
import { BalariaFooter } from '@/components/balaria/BalariaFooter'

const PUBLIC_WELLNESS = [
  '/wellness/login',
  '/wellness/activar',
  '/wellness/forgot-password',
  '/wellness/reset-password',
]

export const viewport: Viewport = {
  themeColor: '#0F2D23',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: `${APP_NAME} — Tu espacio personal`,
  description: `${APP_NAME}: tu espacio personal para cultivar equilibrio y vitalidad a tu ritmo.`,
  icons: {
    icon: '/balaria/logos/isotipo-principal.svg',
    apple: '/balaria/pwa/icon-192-any.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: APP_NAME,
  },
}

const NAV_ITEMS: Array<{ href: string; icon: BalariaIconName; label: string }> = [
  { href: '/wellness', icon: 'inicio', label: 'Inicio' },
  { href: '/wellness/biblioteca', icon: 'diario', label: 'Biblioteca' },
  { href: '/wellness/habitos', icon: 'habito', label: 'Hábitos' },
]

export default async function WellnessLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? ''

  if (pathname === '/wellness/demo' || PUBLIC_WELLNESS.some((p) => pathname.startsWith(p))) {
    return (
      <div className={`${balariaFontClasses} balaria-theme balaria-shell-dark min-h-screen flex flex-col`}>
        <BalariaHeader variant="auth" />
        <main className="flex-1">{children}</main>
        <BalariaFooter compact />
      </div>
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/wellness/login')

  // Usar admin client para verificar acceso sin restricciones de RLS
  const adminDb = createAdminClient()
  const { data: access } = await adminDb
    .from('wellness_access')
    .select('id, activated_at, expires_at, code')
    .eq('user_id', user.id)
    .not('activated_at', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!access) {
    redirect('/wellness/activar')
  }

  return (
    <div className={`${balariaFontClasses} balaria-theme min-h-screen bg-[#F6F3EA] text-[#0F2D23] flex flex-col`}>
      <header className="balaria-dark bg-[#0F2D23] text-[#F6F3EA] sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/wellness" className="flex items-center gap-2.5">
            <Image
              src="/balaria/logos/horizontal-negativo.svg"
              alt={APP_NAME}
              width={150}
              height={26}
              className="h-6 w-auto"
            />
          </a>
          <nav className="hidden md:flex items-center gap-1" aria-label={`Navegación de ${APP_NAME}`}>
            {NAV_ITEMS.map(({ href, icon, label }) => (
              <a
                key={href}
                href={href}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl text-[#DDE8DE] hover:text-[#F6F3EA] hover:bg-white/10 transition-colors text-sm font-medium"
              >
                <BalariaIcon name={icon} size={16} />
                {label}
              </a>
            ))}
          </nav>
          <form action="/auth/signout" method="POST">
            <button
              type="submit"
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-[#DDE8DE] hover:text-[#F6F3EA] hover:bg-white/10 transition-colors text-sm"
            >
              <LogOut size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </form>
        </div>
      </header>

      <nav
        className="balaria-dark md:hidden fixed bottom-0 inset-x-0 bg-[#0F2D23] border-t border-[#DDE8DE]/15 z-50 flex"
        aria-label={`Navegación móvil de ${APP_NAME}`}
      >
        {NAV_ITEMS.map(({ href, icon, label }) => (
          <a
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center justify-center py-3 text-[#DDE8DE] hover:text-[#F6F3EA] transition-colors"
          >
            <BalariaIcon name={icon} size={20} />
            <span className="text-[11px] mt-1">{label}</span>
          </a>
        ))}
      </nav>

      <main className="flex-1">{children}</main>
      <div className="pb-16 md:pb-0">
        <BalariaFooter compact />
      </div>
    </div>
  )
}
