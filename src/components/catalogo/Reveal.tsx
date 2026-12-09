'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Entrada animada al aparecer en pantalla. Sin JavaScript el contenido sigue visible:
 * solo se oculta cuando el script ya cargó y el elemento todavía no está a la vista.
 */
export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92) {
      // Ya está a la vista: entra con una pequeña animación inicial escalonada
      el.classList.add('cat-pre')
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => el.classList.add('is-in')))
      return
    }
    el.classList.add('cat-pre')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('is-in')
            io.disconnect()
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={`cat-reveal ${className}`} style={{ ['--d' as string]: `${delay}ms` }}>
      {children}
    </div>
  )
}
