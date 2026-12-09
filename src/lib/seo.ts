import type { Metadata } from 'next'

export const DEFAULT_OG_IMAGE = {
  url: '/campaigns/giro/giro-05-coleccion.webp',
  width: 1200,
  height: 630,
  alt: 'Colección botánica Natuaroma: aceites esenciales y aromas hechos en Colombia',
} as const

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL
  if (!raw) {
    throw new Error('NEXT_PUBLIC_SITE_URL is required')
  }
  return raw.replace(/\/+$/, '')
}

type BuildPageMetadataInput = {
  title: string
  description: string
  path: string
  image?: {
    url: string
    width?: number
    height?: number
    alt?: string
  }
  type?: 'website' | 'article'
  siteName?: string
  keywords?: string[]
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  siteName = 'Natuaroma',
  keywords,
}: BuildPageMetadataInput): Metadata {
  const ogImage = image ?? DEFAULT_OG_IMAGE
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName,
      locale: 'es_CO',
      type,
      images: [
        {
          url: ogImage.url,
          width: ogImage.width ?? 1200,
          height: ogImage.height ?? 630,
          alt: ogImage.alt ?? title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  }
}
