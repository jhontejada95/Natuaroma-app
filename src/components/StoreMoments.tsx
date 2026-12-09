'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { moments } from '@/lib/storeMoments'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export function StoreMoments() {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const startX = useRef<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const move = (delta: number) => setActive(i => (i + delta + moments.length) % moments.length)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (open === null) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'Tab') {
        const focusable = Array.from(document.querySelectorAll<HTMLElement>('.nat-moment-dialog button,.nat-moment-dialog a,.nat-moment-dialog video'))
        const first = focusable[0], last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = old; triggerRef.current?.focus() }
  }, [open])

  return (
    <section className="nat-moments" data-reveal="" aria-labelledby="moments-title">
      <div className="nat-section-head">
        <h2 id="moments-title">Momentos <em>Natuaroma.</em></h2>
        <p>Cuatro aromas, cuatro maneras de vivirlos.</p>
      </div>
      <div
        className="nat-moment-coverflow"
        role="region"
        aria-roledescription="carrusel"
        aria-label="Momentos Natuaroma"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') { e.preventDefault(); move(1) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1) }
        }}
        onPointerDown={e => { if (!isMobile) startX.current = e.clientX }}
        onPointerUp={e => {
          if (!isMobile && startX.current !== null && Math.abs(e.clientX - startX.current) > 45) {
            move(e.clientX < startX.current ? 1 : -1)
          }
          startX.current = null
        }}
      >
        <div className="nat-moment-coverflow-stage">
          {moments.map((moment, i) => {
            const offset = (i - active + moments.length) % moments.length
            const position = offset === 0 ? 0 : offset === 1 ? 1 : offset === moments.length - 1 ? -1 : 2
            const openDirect = isMobile || position === 0
            return (
              <button
                key={moment.product}
                type="button"
                className={`nat-moment-cover-card ${position === 0 ? 'is-active' : ''}`}
                data-position={position}
                style={{ '--position': position } as CSSProperties}
                aria-label={`${moment.title}${openDirect ? ', abrir video' : ', centrar tarjeta'}`}
                aria-current={position === 0 ? 'true' : undefined}
                tabIndex={isMobile || position !== 2 ? 0 : -1}
                onClick={e => {
                  if (!openDirect) setActive(i)
                  else {
                    triggerRef.current = e.currentTarget
                    setOpen(i)
                  }
                }}
              >
                <span className="nat-moment-image">
                  <Image src={moment.poster} alt="" fill loading="lazy" sizes="(max-width: 640px) 74vw, 320px" className="object-cover" />
                  <span className="nat-moment-open">{openDirect ? 'Ver video' : 'Centrar'}</span>
                </span>
                <span className="nat-moment-name">{moment.title}</span>
              </button>
            )
          })}
        </div>
        <div className="nat-moment-navigation">
          <button type="button" onClick={() => move(-1)} aria-label="Momento anterior">
            <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <span aria-live="polite">{active + 1} / {moments.length}</span>
          <button type="button" onClick={() => move(1)} aria-label="Momento siguiente">
            <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
      {open !== null && (
        <div className="nat-moment-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(null) }}>
          <div className="nat-moment-dialog" role="dialog" aria-modal="true" aria-label={moments[open].title}>
            <button ref={closeRef} type="button" className="nat-moment-close" onClick={() => setOpen(null)} aria-label="Cerrar visor">×</button>
            <video src={moments[open].src} poster={moments[open].poster} controls muted playsInline preload="none" />
            <h3>{moments[open].title}</h3>
            <p>{moments[open].caption}</p>
            <a className="nat-btn-secondary mt-4" href={`/productos/${moments[open].product}`}>Conocer el producto</a>
          </div>
        </div>
      )}
    </section>
  )
}
