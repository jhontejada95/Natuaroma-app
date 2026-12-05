'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { X, Plus, Smartphone } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'

type Platform = 'ios' | 'android' | 'other'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type NavigatorWithStandalone = Navigator & { standalone?: boolean }
type WindowWithMSStream = Window & { MSStream?: unknown }

function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other'
  const ua = navigator.userAgent
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !(window as WindowWithMSStream).MSStream
  const isAndroid = /Android/.test(ua)
  if (isIOS) return 'ios'
  if (isAndroid) return 'android'
  return 'other'
}

function isInStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as NavigatorWithStandalone).standalone === true
  )
}

interface PWAInstallGuideProps {
  onClose: () => void
}

export function PWAInstallGuide({ onClose }: PWAInstallGuideProps) {
  const [platform] = useState<Platform>(() => detectPlatform())
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    const handleInstalled = () => {
      setInstalled(true)
      setTimeout(onClose, 2000)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', handleInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [onClose])

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setInstalled(true)
      setTimeout(onClose, 2000)
    }
    setDeferredPrompt(null)
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="balaria-dark relative w-full max-w-sm bg-[#0F2D23] border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl">
        {/* Close */}
        <button
          onClick={onClose}
          aria-label="Cerrar guía de instalación"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <X size={14} className="text-[#F6F3EA]/80" />
        </button>

        {/* Header */}
        <div className="space-y-2 pr-8">
          <div className="flex items-center gap-2.5">
            <Image
              src="/balaria/logos/isotipo-negativo.svg"
              alt=""
              aria-hidden="true"
              width={28}
              height={24}
              className="h-6 w-auto"
            />
            <span className="font-display text-2xl font-medium text-[#F6F3EA]">{APP_NAME}</span>
          </div>
          <h2 className="text-[#F6F3EA] font-semibold text-lg leading-tight">
            Lleva {APP_NAME} en tu pantalla de inicio
          </h2>
          <p className="text-[#DDE8DE]/80 text-sm">
            Abre tu pausa en un toque, sin pasar por el navegador.
          </p>
        </div>

        {installed ? (
          <div className="bg-[#7EA681]/20 border border-[#7EA681]/40 rounded-2xl p-4 text-center space-y-1">
            <div className="text-lg font-semibold text-[#F6F3EA]">Instalado</div>
            <p className="text-[#DDE8DE] text-sm font-medium">{APP_NAME} ya está en tu pantalla de inicio</p>
          </div>
        ) : platform === 'ios' ? (
          <IOSSteps />
        ) : platform === 'android' && deferredPrompt ? (
          <AndroidInstall onInstall={handleAndroidInstall} />
        ) : (
          <DesktopInstructions />
        )}

        <button
          onClick={onClose}
          className="w-full py-2.5 text-sm text-[#DDE8DE] hover:text-[#F6F3EA] transition-colors"
        >
          Ahora no
        </button>
      </div>
    </div>
  )
}

function IOSSteps() {
  const steps = [
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      label: 'Toca el boton Compartir',
      sub: 'El icono de la flecha en la barra del navegador'
    },
    {
      icon: <Plus size={20} />,
      label: 'Selecciona "Agregar a inicio"',
      sub: 'Desplazate hacia abajo en el menu'
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      label: 'Presiona "Agregar"',
      sub: 'La app aparecera en tu pantalla de inicio'
    },
  ]

  return (
    <div className="space-y-3">
      <p className="text-[#E7D7C6] text-xs uppercase tracking-wider font-medium">Pasos en Safari</p>
      {steps.map((step, i) => (
        <div key={i} className="flex items-start gap-3 bg-white/8 rounded-2xl p-3.5">
          <div className="w-8 h-8 rounded-full bg-[#E7D7C6]/20 flex items-center justify-center flex-shrink-0 text-[#E7D7C6]">
            {step.icon}
          </div>
          <div>
            <p className="text-[#F6F3EA] text-sm font-medium">{step.label}</p>
            <p className="text-[#DDE8DE] text-xs mt-0.5">{step.sub}</p>
          </div>
        </div>
      ))}
      <p className="text-[#C8D8CA] text-xs text-center pt-1">Solo disponible desde Safari</p>
    </div>
  )
}

function AndroidInstall({ onInstall }: { onInstall: () => void }) {
  return (
    <div className="space-y-4">
      <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#E7D7C6]/20 flex items-center justify-center flex-shrink-0">
          <Smartphone size={20} className="text-[#E7D7C6]" />
        </div>
        <div>
          <p className="text-[#F6F3EA] text-sm font-medium">Instalar {APP_NAME}</p>
          <p className="text-[#DDE8DE]/70 text-xs">Se añadirá a tu pantalla de inicio</p>
        </div>
      </div>
      <button
        onClick={onInstall}
        className="w-full bg-[#E7D7C6] text-[#0F2D23] font-semibold py-3 rounded-2xl hover:bg-[#F6F3EA] transition-colors"
      >
        Instalar ahora
      </button>
    </div>
  )
}

function DesktopInstructions() {
  return (
    <div className="bg-white/5 rounded-2xl p-4 space-y-2">
      <p className="text-[#DDE8DE]/85 text-sm">En Chrome, busca el ícono de instalación en la barra de direcciones, o abre el menú y selecciona</p>
      <p className="text-[#F6F3EA] font-medium text-sm">&ldquo;Instalar {APP_NAME}&rdquo;</p>
    </div>
  )
}

// Hook to control display logic
export function usePWAInstallGuide() {
  const [show, setShow] = useState(false)

  const showGuide = () => {
    if (typeof window === 'undefined') return
    if (isInStandaloneMode()) return
    setShow(true)
  }

  const hideGuide = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pwa_guide_shown', '1')
    }
    setShow(false)
  }

  return { show, showGuide, hideGuide }
}
