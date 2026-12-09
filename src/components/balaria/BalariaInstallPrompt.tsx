'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

export function BalariaInstallPrompt() {
  const pathname = usePathname()
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null)
  const [ios, setIos] = useState(false)
  const [visible, setVisible] = useState(false)
  const [showSteps, setShowSteps] = useState(false)

  useEffect(() => {
    if (!pathname?.startsWith('/wellness') && pathname !== '/app') return
    if (window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && (navigator as Navigator & { standalone?: boolean }).standalone)) return
    if (window.localStorage.getItem('balaria-install-dismissed')) return
    const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const onPrompt = (event: Event) => { event.preventDefault(); setInstallEvent(event as InstallEvent); setVisible(true) }
    const onInstalled = () => { setVisible(false); setInstallEvent(null) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    const timer = isIos ? window.setTimeout(() => { setIos(true); setVisible(true) }, 7000) : undefined
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); if (timer) window.clearTimeout(timer) }
  }, [pathname])

  const isImmersivePlayer = Boolean(
    pathname?.includes('/experiencias/respiracion') || pathname?.includes('/experiencias/audio')
  )
  if (isImmersivePlayer || !visible || (!installEvent && !ios)) return null
  const dismiss = () => { window.localStorage.setItem('balaria-install-dismissed', '1'); setVisible(false) }
  const install = async () => {
    if (installEvent) {
      await installEvent.prompt()
      const choice = await installEvent.userChoice
      if (choice.outcome === 'accepted') setVisible(false)
      setInstallEvent(null)
    } else setShowSteps(true)
  }

  return <aside aria-label="Instalar Balaria" className="balaria-install fixed inset-x-4 bottom-4 z-[90] mx-auto max-w-md rounded-[22px] border border-[#B9CDBB] bg-[#F6F3EA] p-4 text-[#0F2D23] shadow-[0_16px_48px_rgba(15,45,35,.2)] sm:left-auto sm:right-6 sm:mx-0">
    <div className="flex items-center gap-3">
      <Image src="/balaria/pwa/icon-192-any.png" alt="" width={44} height={44} className="rounded-xl" />
      <div className="min-w-0 flex-1"><strong className="block text-sm">Balaria, siempre a mano</strong><p className="text-xs leading-5 text-[#365747]">Añádela a tu pantalla de inicio.</p></div>
      <button type="button" onClick={dismiss} aria-label="Cerrar sugerencia de instalación" className="grid h-11 w-11 place-items-center rounded-full text-xl text-[#365747] hover:bg-[#DDE8DE]">×</button>
    </div>
    {showSteps && <p className="mt-3 rounded-xl bg-[#DDE8DE] p-3 text-sm leading-6">En Safari, toca Compartir <span aria-hidden="true">□↑</span> y luego «Añadir a pantalla de inicio». Abre Balaria desde el nuevo icono.</p>}
    <button type="button" onClick={install} className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-[#0F2D23] px-5 py-2.5 text-sm font-semibold text-[#F6F3EA]">{ios ? 'Ver cómo instalar' : 'Instalar Balaria'}</button>
  </aside>
}
