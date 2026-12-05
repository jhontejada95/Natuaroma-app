'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { BalariaIcon } from './BalariaIcon'

function Phone({ variant }: { variant: 'home' | 'library' }) {
  return <div className={`balaria-phone balaria-phone-${variant}`}>
    <div className="balaria-phone-inner">
      <div className="balaria-phone-status"><span>09:41</span><span className="balaria-phone-island" /><span>● ▰</span></div>
      <Image src="/balaria/logos/horizontal-principal.svg" alt="" width={102} height={20} className="mt-5 h-4 w-auto" />
      {variant === 'home' ? <>
        <p className="mt-7 text-[11px] text-[#284036]">Qué bueno tenerte aquí.</p>
        <h3 className="mt-1 font-display text-[2rem] leading-none">Vuelve a ti.</h3>
        <div className="balaria-phone-art mt-6"><Image src="/balaria/patrones/fluidez.svg" alt="" fill className="object-cover" /><span>Respiración · 2 min</span></div>
        <p className="mt-4 text-sm font-semibold">Respira a tu ritmo.</p>
        <p className="mt-1 text-[11px] text-[#284036]">Una pausa para este momento.</p>
        <div className="balaria-phone-habit mt-5"><BalariaIcon name="difusor" size={20} /><span>Tu ritual de mañana<br /><small>Un aroma, un instante.</small></span><BalariaIcon name="confirmar" size={16} /></div>
      </> : <>
        <p className="mt-7 text-[11px] text-[#284036]">Tu espacio para explorar</p>
        <h3 className="mt-1 font-display text-[2rem] leading-none">Biblioteca viva.</h3>
        <div className="balaria-library-orb mt-6"><span>Inhala<br />despacio</span></div>
        <p className="mt-4 text-sm font-semibold">Pausa guiada</p>
        <p className="mt-1 text-[11px] text-[#284036]">Cadencia 4 · 4 · 6</p>
        <div className="balaria-phone-habit mt-5"><BalariaIcon name="sueno" size={20} /><span>Cierre tranquilo<br /><small>6 minutos para ti.</small></span><span>→</span></div>
      </>}
      <div className="balaria-phone-nav"><span>⌂<small>Inicio</small></span><span>◌<small>Biblioteca</small></span><span>✧<small>Hábitos</small></span></div>
    </div>
  </div>
}

export function BalariaHeroScene() {
  const scene = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scene.current
    if (!el || !matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const move = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - .5
      const y = (event.clientY - rect.top) / rect.height - .5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--scene-x', `${x * 22}px`)
        el.style.setProperty('--scene-y', `${y * 16}px`)
        el.style.setProperty('--scene-rx', `${-y * 8}deg`)
        el.style.setProperty('--scene-ry', `${x * 10}deg`)
      })
    }
    const leave = () => { el.style.setProperty('--scene-x', '0px'); el.style.setProperty('--scene-y', '0px'); el.style.setProperty('--scene-rx', '0deg'); el.style.setProperty('--scene-ry', '0deg') }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(frame); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [])
  return <div ref={scene} className="balaria-hero-scene" role="img" aria-label="Dos vistas de Balaria: inicio con ritual diario y biblioteca con respiración guiada">
    <div className="balaria-scene-halo" aria-hidden="true" />
    <div className="balaria-scene-specks" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div>
    <div className="balaria-phone-float balaria-phone-float-back"><Phone variant="library" /></div>
    <div className="balaria-phone-float balaria-phone-float-front"><Phone variant="home" /></div>
    <span className="balaria-scene-caption">Tu espacio, en la palma de tu mano.</span>
  </div>
}
