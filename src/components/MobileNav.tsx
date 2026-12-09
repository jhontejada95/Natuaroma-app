'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Menu, X, Leaf } from 'lucide-react'

const NAV_LINKS = [
  { href: '/tienda', label: 'Tienda' },
  { href: '/tienda#coleccion', label: 'Colecciones' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/app', label: 'Balaria' },
  { href: '/wellness/login', label: 'Ingresar' },
]

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = oldOverflow
      previous?.focus()
    }
  }, [open])

  function trapFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || !dialogRef.current) return
    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button,a[href]'))
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="md:hidden w-11 h-11 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors text-primary"
        aria-label="Abrir menú"
        aria-expanded={open}
      >
        <Menu size={22} />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dialogRef}
            onKeyDown={trapFocus}
            className="md:hidden fixed inset-0 z-[120] flex flex-col bg-[#223426] text-[#f7f4ec]"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
          >
            {/* Header sólido */}
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <Leaf size={20} className="text-[#dce5be]" aria-hidden="true" />
                <span className="font-display text-2xl italic text-[#f7f4ec]">Natuaroma</span>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dce5be]"
                aria-label="Cerrar menú"
              >
                <span>Cerrar</span>
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Enlaces grandes y legibles */}
            <nav aria-label="Navegación móvil" className="flex-1 overflow-y-auto px-6 py-6">
              <ul className="divide-y divide-white/15">
                {NAV_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-16 items-center justify-between py-4 font-display text-3xl font-normal text-[#f7f4ec] transition-colors hover:text-[#dce5be] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dce5be]"
                    >
                      <span>{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Botón principal inferior */}
            <div className="border-t border-white/15 p-6">
              <a
                href="/tienda"
                onClick={() => setOpen(false)}
                className="flex min-h-13 w-full items-center justify-center rounded-full bg-[#dce5be] px-6 py-3.5 text-sm font-semibold text-[#18301d] transition-colors hover:bg-[#edf3d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Ver productos
              </a>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
