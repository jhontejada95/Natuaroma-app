import type { Viewport } from 'next'
import { balariaFontClasses } from '@/lib/balaria-fonts'
import { BalariaHeader } from '@/components/balaria/BalariaHeader'
import { BalariaFooter } from '@/components/balaria/BalariaFooter'

export const viewport: Viewport = {
  themeColor: '#0F2D23',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
}

export default function AppLandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      id="inicio-balaria"
      className={`${balariaFontClasses} balaria-theme balaria-shell-dark flex min-h-dvh flex-col`}
    >
      <BalariaHeader variant="landing" />
      <main className="flex-1">{children}</main>
      <BalariaFooter />
    </div>
  )
}
