import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration'
import { RootShell } from '@/components/RootShell'

const notoSerif = localFont({
  src: [
    { path: '../fonts/NotoSerif.ttf', weight: '100 900', style: 'normal' },
    { path: '../fonts/NotoSerif-Italic.ttf', weight: '100 900', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
})

const beVietnamPro = localFont({
  src: [
    { path: '../fonts/BeVietnamPro-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../fonts/BeVietnamPro-SemiBold.ttf', weight: '600', style: 'normal' },
  ],
  variable: '--font-body',
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
if (!siteUrl) {
  throw new Error('NEXT_PUBLIC_SITE_URL is required')
}

export const viewport: Viewport = {
  themeColor: '#223426',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Natuaroma - Bienestar que se siente, se respira y se vive',
  description: 'Aceites esenciales, velas aromáticas y rituales naturales artesanales 100% hechos en Colombia.',
  keywords: ['aceites esenciales', 'velas aromáticas', 'bienestar natural', 'aromaterapia', 'Colombia', 'wellness'],
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Natuaroma',
  },
  openGraph: {
    title: 'Natuaroma - Bienestar que se siente, se respira y se vive',
    description: 'Productos naturales artesanales de Colombia.',
    url: siteUrl,
    siteName: 'Natuaroma',
    locale: 'es_CO',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={notoSerif.variable + ' ' + beVietnamPro.variable}>
      <body className="bg-background text-on-surface antialiased overflow-x-hidden" style={{ fontFamily: 'var(--font-body), sans-serif' }}>

        <ServiceWorkerRegistration />

        <RootShell>{children}</RootShell>

      </body>
    </html>
  )
}
