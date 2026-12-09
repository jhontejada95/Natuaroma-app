'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'

const CHAPTERS: { title: string; text: string; tone: string; art: string }[] = [
  { title: 'Respira', text: 'Encuentra tu ritmo.', tone: 'bg-[#DDE8DE]', art: '/balaria/video/meditacion-poster.webp' },
  { title: 'Escucha', text: 'Una voz para acompañarte.', tone: 'bg-[#E7D7C6]', art: '/balaria/video/cascada-poster.webp' },
  { title: 'Elige un aroma', text: 'Haz espacio al ritual.', tone: 'bg-[#D4DFD2]', art: '/campaigns/lavanda.webp' },
  { title: 'Muévete', text: 'Un gesto suave basta.', tone: 'bg-[#E8E4D7]', art: '/balaria/video/tres-personas-poster.webp' },
  { title: 'Hazlo tuyo', text: 'Guarda cada momento.', tone: 'bg-[#DDE8DE]', art: '/balaria/screenshots/habitos-r5.png' },
  { title: 'Vuelve', text: 'Cuando quieras, aquí estamos.', tone: 'bg-[#E7D7C6]', art: '/balaria/video/cascada-poster.webp' },
]

export function BalariaJourney() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = section.current, rail = track.current
    if (!root || !rail || matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches) return
    let frame = 0, visible = false
    const update = () => {
      frame = 0
      if (!visible) return
      const rect = root.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - innerHeight)))
      rail.style.transform = `translate3d(${-progress * Math.max(0, rail.scrollWidth - (rail.parentElement?.clientWidth ?? 0))}px,0,0)`
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) update() })
    observer.observe(root)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])
  return <section ref={section} className="balaria-journey" aria-labelledby="balaria-journey-title">
    <div className="balaria-journey-pin">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <p className="text-xs uppercase tracking-[.2em] text-[#42604D]">Un recorrido a tu ritmo</p>
        <h2 id="balaria-journey-title" className="mt-3 font-display text-[clamp(2.8rem,5vw,5rem)] leading-none">Una pausa abre <em>otra forma de estar.</em></h2>
        <div className="balaria-journey-window mt-9"><div ref={track} className="balaria-journey-track">{CHAPTERS.map((chapter, index) => <article key={chapter.title} className={`balaria-journey-card ${chapter.tone}`}><div className={`balaria-journey-art ${chapter.title === 'Hazlo tuyo' ? 'balaria-journey-phone' : ''}`}><Image src={chapter.art} alt={chapter.title === 'Hazlo tuyo' ? 'Pantalla real de hábitos guardados en Balaria' : ''} fill loading="lazy" sizes="(max-width: 767px) 80vw, 340px" className={chapter.title === 'Hazlo tuyo' ? 'object-contain object-top' : 'object-cover'} /></div><span className="mt-auto text-xs tracking-[.15em] text-[#42604D]">{String(index + 1).padStart(2,'0')} / 06</span><h3 className="mt-2 font-display text-4xl">{chapter.title}</h3><p className="mt-2 text-sm leading-6 text-[#284036]">{chapter.text}</p></article>)}</div></div>
      </div>
    </div>
  </section>
}
