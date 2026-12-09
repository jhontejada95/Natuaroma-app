'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'

export function BalariaHeroScene() {
  const scene = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scene.current
    if (
      !el ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    let frame = 0
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--scene-x', `${x * 16}px`)
        el.style.setProperty('--scene-y', `${y * 12}px`)
        el.style.setProperty('--scene-rx', `${-y * 5}deg`)
        el.style.setProperty('--scene-ry', `${x * 6}deg`)
      })
    }
    const leave = () => {
      el.style.setProperty('--scene-x', '0px')
      el.style.setProperty('--scene-y', '0px')
      el.style.setProperty('--scene-rx', '0deg')
      el.style.setProperty('--scene-ry', '0deg')
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div
      ref={scene}
      className="balaria-hero-scene balaria-hero-scene-real"
      role="group"
      aria-label="Aplicación Balaria en dos teléfonos reales: Hoy y respiración guiada"
    >
      <div className="balaria-scene-halo" aria-hidden="true" />
      <div className="balaria-scene-specks" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="balaria-hero-phones-stage">
        <div className="balaria-hero-phones-frame">
          <Image
            src="/images/conoce-balaria-v2.webp"
            alt="Dos teléfonos reales mostrando Balaria: pantalla Hoy y sesión de respiración guiada"
            width={1440}
            height={804}
            priority
            fetchPriority="high"
            sizes="(max-width: 1024px) 92vw, 600px"
            className="h-auto w-full object-cover"
          />
        </div>
      </div>
      <p className="balaria-scene-caption">Tu espacio, en la palma de tu mano.</p>
    </div>
  )
}
