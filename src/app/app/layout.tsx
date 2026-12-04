import type { Viewport } from 'next'
import { balariaFontClasses } from '@/lib/balaria-fonts'

export const viewport: Viewport = {
  themeColor: '#0F2D23',
  width: 'device-width',
  initialScale: 1,
}

export default function AppLandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${balariaFontClasses} balaria-theme`}>
      {children}
    </div>
  )
}
