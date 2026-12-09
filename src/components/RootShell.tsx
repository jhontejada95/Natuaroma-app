'use client'

import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { CartButton } from '@/components/CartButton'
import { CartDrawer } from '@/components/CartDrawer'
import { CartToast } from '@/components/CartToast'
import { MobileNav } from '@/components/MobileNav'
import { WhatsAppButton } from '@/components/WhatsAppButton'
import { SiteFooter } from '@/components/SiteFooter'
import { StoreAtmosphere } from '@/components/StoreAtmosphere'
import { BalariaInstallPrompt } from '@/components/balaria/BalariaInstallPrompt'

function isBalariaPath(pathname: string | null): boolean {
  if (!pathname) return false
  return (
    pathname === '/app' ||
    pathname.startsWith('/app/') ||
    pathname === '/wellness' ||
    pathname.startsWith('/wellness/')
    || pathname === '/offline'
  )
}

export function RootShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  if (isBalariaPath(pathname)) {
    return <>{children}<BalariaInstallPrompt /></>
  }

  return (
    <>
      <div className="nat-announcement">Herbolaria destilada en Salento, Quindío · Envíos a toda Colombia</div>
      <header className="nat-header sticky top-0 z-50">
        <div className="nat-header-inner flex justify-between items-center">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="Natuaroma"
              width={180}
              height={48}
              className="h-10 md:h-12 w-auto object-contain"
              priority
            />
          </Link>
          <nav className="hidden md:flex gap-8 items-center" aria-label="Navegación principal">
            {[
              { href: '/tienda', label: 'Tienda' },
              { href: '/tienda#coleccion', label: 'Colecciones' },
              { href: '/nosotros', label: 'Nosotros' },
              { href: '/app', label: 'Balaria' },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="nat-nav-link text-sm text-on-surface-variant hover:text-primary transition-colors duration-300 font-body"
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
      <CartToast />
      <StoreAtmosphere />
      <WhatsAppButton />

      <div>{children}</div>

      <SiteFooter />
    </>
  )
}
