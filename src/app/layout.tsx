import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration'
import { RootShell } from '@/components/RootShell'
import { CONTACT_EMAIL } from '@/lib/legal'
import { DEFAULT_OG_IMAGE, getSiteUrl } from '@/lib/seo'

const notoSerif = localFont({
  src: [
    { path: '../fonts/NotoSerif.woff2', weight: '300 700', style: 'normal' },
    { path: '../fonts/NotoSerif-Italic.woff2', weight: '300 700', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
})

const beVietnamPro = localFont({
  src: [
    { path: '../fonts/BeVietnamPro-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/BeVietnamPro-SemiBold.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-body',
  display: 'swap',
})

const siteUrl = getSiteUrl()

const defaultTitle = 'Natuaroma — Aceites esenciales y aromas para tu hogar'
const defaultDescription =
  'Aceites esenciales, aromas para el hogar y cuidado cotidiano destilados al vapor en Salento, Quindío. Envíos a toda Colombia y pago seguro.'

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'Natuaroma',
      url: siteUrl,
      logo: `${siteUrl}/logo.png`,
      email: CONTACT_EMAIL,
      foundingDate: '1991',
      sameAs: ['https://instagram.com/natuaroma'],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Salento',
        addressRegion: 'Quindío',
        addressCountry: 'CO',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: 'Natuaroma',
      url: siteUrl,
      inLanguage: 'es-CO',
      publisher: { '@id': `${siteUrl}/#organization` },
    },
  ],
}

export const viewport: Viewport = {
  themeColor: '#223426',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: defaultTitle,
  description: defaultDescription,
  keywords: ['aceites esenciales', 'aromas para el hogar', 'cuidado cotidiano', 'Natuaroma', 'Colombia'],
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Natuaroma',
  },
  openGraph: {
    title: defaultTitle,
    description: defaultDescription,
    url: siteUrl,
    siteName: 'Natuaroma',
    locale: 'es_CO',
    type: 'website',
    images: [
      {
        url: DEFAULT_OG_IMAGE.url,
        width: DEFAULT_OG_IMAGE.width,
        height: DEFAULT_OG_IMAGE.height,
        alt: DEFAULT_OG_IMAGE.alt,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: [DEFAULT_OG_IMAGE.url],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={notoSerif.variable + ' ' + beVietnamPro.variable}>
      <body className="bg-background text-on-surface antialiased overflow-x-hidden" style={{ fontFamily: 'var(--font-body), sans-serif' }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd).replace(/</g, '\\u003c') }}
        />

        <ServiceWorkerRegistration />

        <RootShell>{children}</RootShell>

      </body>
    </html>
  )
}
