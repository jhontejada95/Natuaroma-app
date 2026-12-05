'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { X } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'
import { BalariaIcon } from '@/components/balaria/BalariaIcon'

const LANDING_NAV = [
  { href: '#ritual', label: 'Ritual' },
  { href: '#biblioteca', label: 'Biblioteca' },
  { href: '#habitos', label: 'Hábitos' },
  { href: '#puente', label: 'Ecosistema' },
  { href: '#activar', label: 'Activar' },
]

interface BalariaHeaderProps {
  variant?: 'landing' | 'auth'
}

export function BalariaHeader({ variant = 'landing' }: BalariaHeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  if (variant === 'auth') {
    return (
      <header className="balaria-dark sticky top-0 z-40 border-b border-[#DDE8DE]/12 bg-[#0F2D23] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link
            href="/app"
            aria-label={`${APP_NAME} — Volver al inicio`}
            className="inline-flex min-h-[44px] items-center"
          >
            <Image
              src="/balaria/logos/horizontal-negativo.svg"
              alt={APP_NAME}
              width={154}
              height={26}
              priority
              className="h-6 w-auto"
            />
          </Link>
          <nav aria-label={`Navegación de ${APP_NAME}`} className="flex items-center gap-4">
            <Link
              href="/app"
              className="inline-flex min-h-[44px] items-center text-sm text-[#DDE8DE] transition-colors duration-200 hover:text-[#F6F3EA]"
            >
              Conocer {APP_NAME}
            </Link>
          </nav>
        </div>
      </header>
    )
  }

  return (
    <header
      className={`balaria-dark fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-[#DDE8DE]/15 bg-[#0F2D23] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:h-20">
        <Link
          href="/app"
          aria-label={`${APP_NAME} — Inicio`}
          className="inline-flex min-h-[44px] shrink-0 items-center"
        >
          <Image
            src="/balaria/logos/horizontal-negativo.svg"
            alt={APP_NAME}
            width={168}
            height={29}
            priority
            className="h-6 w-auto sm:h-7"
          />
        </Link>

        <nav
          aria-label={`Navegación principal de ${APP_NAME}`}
          className="hidden items-center gap-7 lg:flex"
        >
          {LANDING_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium tracking-[0.04em] text-[#DDE8DE] transition-colors duration-200 hover:text-[#F6F3EA]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/wellness/login"
            className="inline-flex min-h-[44px] items-center px-3 text-[13px] font-medium text-[#DDE8DE] transition-colors duration-200 hover:text-[#F6F3EA]"
          >
            Ingresar
          </Link>
          <Link
            href="/wellness/activar"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E7D7C6] px-5 py-2.5 text-[13px] font-semibold text-[#0F2D23] transition-[background-color,transform] duration-200 hover:bg-[#F6F3EA] active:scale-[0.98]"
          >
            <span>Activar con mi código</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/wellness/activar"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#E7D7C6] px-3.5 py-2 text-xs font-semibold text-[#0F2D23] transition-colors duration-200 hover:bg-[#F6F3EA]"
          >
            Activar
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="balaria-mobile-menu"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DDE8DE]/25 text-[#F6F3EA] transition-colors duration-200 hover:bg-white/10"
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <BalariaIcon name="menu" size={20} />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <div
        id="balaria-mobile-menu"
        hidden={!menuOpen}
        className="border-t border-[#DDE8DE]/15 bg-[#0F2D23] px-6 pb-7 pt-4 lg:hidden"
      >
        <nav aria-label={`Navegación móvil de ${APP_NAME}`} className="flex flex-col">
          {LANDING_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[48px] items-center justify-between border-b border-[#DDE8DE]/12 font-display text-2xl font-normal text-[#F6F3EA] transition-colors duration-200 hover:text-[#E7D7C6]"
            >
              <span>{item.label}</span>
              <span aria-hidden="true" className="text-sm text-[#DDE8DE]">
                ↗
              </span>
            </a>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/wellness/activar"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#E7D7C6] px-6 text-sm font-semibold text-[#0F2D23] transition-colors duration-200 hover:bg-[#F6F3EA]"
          >
            Activar con mi código
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/wellness/login"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#DDE8DE]/35 px-6 text-sm font-medium text-[#F6F3EA] transition-colors duration-200 hover:bg-white/10"
          >
            Ingresar a mi espacio
          </Link>
        </div>
      </div>
    </header>
  )
}
