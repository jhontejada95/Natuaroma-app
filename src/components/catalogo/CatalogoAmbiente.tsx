'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'

/**
 * Fondo vivo del catálogo: palmas de cera con parallax suave, niebla que deriva
 * y partículas (polen / luciérnagas) flotando. Todo con transform/opacity (barato en celular)
 * y detenido si la persona pidió menos movimiento.
 */
const PARTICULAS = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 3 + ((i * 5) % 7),
  dur: 16 + ((i * 7) % 15),
  delay: -((i * 3.7) % 24),
  drift: ((i * 13) % 40) - 20,
  tono: i % 3,
}))

export function CatalogoAmbiente() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = window.requestAnimationFrame(() => {
        raf = 0
        el.style.setProperty('--cat-y', String(Math.round(window.scrollY)))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="cat-ambient">
      <div className="cat-mist cat-mist-a" />
      <div className="cat-mist cat-mist-b" />

      <Image src="/catalogo/ass/palma-de-cera.svg" alt="" width={220} height={520} unoptimized className="cat-palma cat-palma-l" />
      <Image src="/catalogo/ass/palma-de-cera.svg" alt="" width={220} height={520} unoptimized className="cat-palma cat-palma-r" />
      <Image src="/catalogo/ass/palma-de-cera.svg" alt="" width={220} height={520} unoptimized className="cat-palma cat-palma-m" />

      {PARTICULAS.map((p, i) => (
        <span
          key={i}
          className={`cat-dot cat-dot-${p.tono}`}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            ['--cat-drift' as string]: `${p.drift}vw`,
          }}
        />
      ))}
    </div>
  )
}
