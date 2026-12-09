import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { WellnessShell } from '@/components/wellness/WellnessApp'
import './wellness.css'
import { getMemberBenefit } from '@/lib/memberBenefit'
import { resolveServerBalariaAcceso } from '@/lib/balariaAcceso'

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0F2D23' }
export const metadata: Metadata = {
  title: 'Balaria',
  robots: { index: false, follow: false },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Balaria' },
  icons: {
    icon: [
      { url: '/balaria/pwa/icon-any.svg', type: 'image/svg+xml' },
      { url: '/balaria/pwa/icon-192-any.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/balaria/pwa/icon-any.svg',
    apple: [
      { url: '/balaria/pwa/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
}

export default async function WellnessLayout({ children }: { children: React.ReactNode }) {
  const path = (await headers()).get('x-pathname') ?? ''
  let publicPage = ['/wellness/login', '/wellness/activar', '/wellness/forgot-password', '/wellness/reset-password', '/wellness/demo', '/wellness/registro', '/wellness/acceso'].some(p => path.startsWith(p))
  const optionalAuthPage = path.startsWith('/wellness/producto/') || path.startsWith('/wellness/privacidad')
  let member: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string; fullName?: string; onboarded?: boolean } | null = null
  if (!publicPage || optionalAuthPage) {
    const auth = await createClient()
    const { data: { user } } = await auth.auth.getUser()
    if (!user && !optionalAuthPage) redirect('/wellness/login')
    if (user) {
      const meta = (user.user_metadata || {}) as Record<string, unknown>
      const metaQr = typeof meta.balaria_acceso_src === 'string' && meta.balaria_acceso_src === 'qr'
      const { estado, schemaMissing } = await resolveServerBalariaAcceso(
        auth as unknown as SupabaseClient,
        user.id,
        metaQr ? 'qr' : null
      )
      const isActive = schemaMissing || estado === 'activo'
      if (!isActive && !path.startsWith('/wellness/privacidad')) {
        redirect('/wellness/acceso')
      }
      if (isActive) {
        member = {
          id: user.id,
          email: user.email || '',
          createdAt: user.created_at,
          firstName: typeof meta.first_name === 'string' ? meta.first_name : '',
          lastName: typeof meta.last_name === 'string' ? meta.last_name : '',
          fullName: typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : '',
          onboarded: Boolean(meta.balaria_onboarded),
        }
      }
    }
    if (optionalAuthPage) publicPage = !member
  }
  const benefit = await getMemberBenefit()
  return <>
    <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.balariaTheme=localStorage.getItem('balaria-theme')||'automatico'}catch{}" }} />
    <WellnessShell publicPage={publicPage} benefit={benefit} member={member}>{children}</WellnessShell>
  </>
}
