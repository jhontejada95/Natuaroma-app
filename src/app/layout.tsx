import type { Metadata, Viewport } from 'next'
import { Noto_Serif, Be_Vietnam_Pro } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'
import './globals.css'
import { CartButton } from '@/components/CartButton'
import { CartDrawer } from '@/components/CartDrawer'
import { MobileNav } from '@/components/MobileNav'
import { WhatsAppButton } from '@/components/WhatsAppButton'
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration'
import { SiteFooter } from '@/components/SiteFooter'

const notoSerif = Noto_Serif({
  subsets: ['latin'],
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin'],
  weight: ['400', '600'],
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

        <header className="fixed top-4 left-4 right-4 z-50 max-w-7xl mx-auto">
          <div className="rounded-full px-6 py-3 bg-surface/80 backdrop-blur-md ambient-shadow flex justify-between items-center">
            <Link href="/" className="flex items-center">
              <Image src="/logo.png" alt="Natuaroma" width={180} height={48} className="h-10 md:h-12 w-auto object-contain" priority />
            </Link>
            <nav className="hidden md:flex gap-8 items-center">
              {[
                { href: '/tienda', label: 'Tienda' },
                { href: '/nosotros', label: 'Nosotros' },
                { href: '/app', label: 'App' },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm text-on-surface-variant hover:text-primary transition-colors duration-300 font-body"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <CartButton />
              <MobileNav />
            </div>
          </div>
        </header>

        <CartDrawer />
        <WhatsAppButton />

        <main className="pt-20">
          {children}
        </main>

        <SiteFooter />

      </body>
    </html>
  )
}
