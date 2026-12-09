import type { Metadata, Viewport } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { balariaFontClasses } from '@/lib/balaria-fonts'

export const metadata: Metadata = { title: 'Sin conexión · Balaria', robots: { index: false, follow: false } }
export const viewport: Viewport = { themeColor: '#0F2D23', width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function OfflinePage() {
  return <main className={`${balariaFontClasses} balaria-theme balaria-shell-dark flex min-h-dvh items-center justify-center px-6 py-16 text-[#F6F3EA]`}>
    <div className="relative w-full max-w-lg overflow-hidden rounded-[32px] border border-[#DDE8DE]/25 bg-[#174034] px-8 py-12 text-center shadow-2xl sm:px-14">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#DDE8DE]/15" />
      <Image src="/balaria/logos/isotipo-negativo.svg" alt="" width={74} height={64} className="mx-auto h-16 w-auto" />
      <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-[#DDE8DE]">Una pausa en el camino</p>
      <h1 className="mt-4 font-display text-5xl leading-none text-[#F6F3EA] sm:text-6xl">Sin conexión, <em className="text-[#E7D7C6]">por ahora.</em></h1>
      <p className="mx-auto mt-6 max-w-sm text-base leading-7 text-[#DDE8DE]">Revisa tu conexión y vuelve a intentarlo. Tu espacio estará aquí cuando regreses.</p>
      <Link href="/app" className="mt-9 inline-flex min-h-12 items-center justify-center rounded-full bg-[#E7D7C6] px-7 py-3 font-medium text-[#0F2D23]">Intentar de nuevo →</Link>
    </div>
  </main>
}
