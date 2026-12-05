'use client'

import { useEffect, useRef } from 'react'
import { BalariaIcon, type BalariaIconName } from './BalariaIcon'

const CHAPTERS: { title: string; text: string; icon: BalariaIconName; tone: string }[] = [
  { title: 'Respira', text: 'Baja el ritmo con una guía breve que cabe en tu día.', icon: 'respirar', tone: 'bg-[#DDE8DE]' },
  { title: 'Encuentra tu ritual', text: 'Aromas y gestos sencillos para hacer tuyo cada momento.', icon: 'difusor', tone: 'bg-[#E7D7C6]' },
  { title: 'Vuelve cuando quieras', text: 'Registra tus pausas sin exigencias ni cuentas pendientes.', icon: 'habito', tone: 'bg-[#D4DFD2]' },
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
      const progress = Math.min(1, Math.max(0, -rect.top / (rect.height - innerHeight)))
      rail.style.transform = `translate3d(${-progress * (rail.scrollWidth - (rail.parentElement?.clientWidth ?? 0))}px,0,0)`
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
        <div className="balaria-journey-window mt-9"><div ref={track} className="balaria-journey-track">{CHAPTERS.map((chapter, index) => <article key={chapter.title} className={`balaria-journey-card ${chapter.tone}`}><span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0F2D23] text-white"><BalariaIcon name={chapter.icon} size={23} /></span><span className="mt-auto text-xs tracking-[.15em] text-[#42604D]">{String(index + 1).padStart(2,'0')} / 03</span><h3 className="mt-2 font-display text-4xl">{chapter.title}</h3><p className="mt-3 max-w-[32ch] leading-7 text-[#284036]">{chapter.text}</p></article>)}</div></div>
      </div>
    </div>
  </section>
}
