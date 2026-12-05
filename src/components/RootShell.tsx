'use client'

import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { CartButton } from '@/components/CartButton'
import { CartDrawer } from '@/components/CartDrawer'
import { MobileNav } from '@/components/MobileNav'
import { WhatsAppButton } from '@/components/WhatsAppButton'
import { SiteFooter } from '@/components/SiteFooter'
import { StoreAtmosphere } from '@/components/StoreAtmosphere'

function isBalariaPath(pathname: string | null): boolean {
  if (!pathname) return false
  return (
    pathname === '/app' ||
    pathname.startsWith('/app/') ||
    pathname === '/wellness' ||
    pathname.startsWith('/wellness/')
  )
}

export function RootShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  if (isBalariaPath(pathname)) {
    return <>{children}</>
  }

  return (
    <>
      <header className="fixed top-4 left-4 right-4 z-50 max-w-7xl mx-auto">
        <div className="rounded-full px-6 py-3 bg-surface/80 backdrop-blur-md ambient-shadow flex justify-between items-center">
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
      <StoreAtmosphere />
      <WhatsAppButton />

      <main className="pt-20">{children}</main>

      <SiteFooter />
    </>
  )
}
