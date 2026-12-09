'use client'

import { useEffect, useRef, useState } from 'react'

interface BalariaRevealProps {
  children: React.ReactNode
  className?: string
  delayMs?: number
}

export function BalariaReveal({ children, className = '', delayMs = 0 }: BalariaRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'visible' | 'pending'>('visible')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof window === 'undefined') return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const rect = el.getBoundingClientRect()
    // Si ya está visible en el viewport inicial, no lo retrasamos
    if (rect.top < window.innerHeight * 0.94) return

    setState('pending')

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState('visible')
            observer.disconnect()
          }
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.04 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-reveal={state}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`balaria-reveal ${className}`}
    >
      {children}
    </div>
  )
}
