'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function ServiceWorkerRegistration() {
  const pathname = usePathname()
  useEffect(() => {
    const isBalaria = pathname === '/app' || pathname?.startsWith('/wellness') || pathname === '/offline'
    const productionHost = ['natuaroma.shop', 'www.natuaroma.shop', 'jhon-pc.cetacean-altair.ts.net'].includes(window.location.hostname)
    if (process.env.NODE_ENV !== 'production' || !productionHost || !isBalaria || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('Balaria SW registration failed:', err))
  }, [pathname])

  return null
}
