'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { CampaignSlide } from '@/lib/storeCampaigns'

export function CampaignCarousel({ campaigns }: { campaigns: CampaignSlide[] }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [visible, setVisible] = useState(true)
  const [tabVisible, setTabVisible] = useState(true)
  const [cycle, setCycle] = useState(0)
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const startX = useRef<number | null>(null)
  const wasDragged = useRef(false)
  const scrollFrame = useRef(0)
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileMedia = window.matchMedia('(max-width: 767px)')
    const update = () => {
      setReduced(media.matches)
      setIsMobile(mobileMedia.matches)
    }
    update()
    media.addEventListener('change', update)
    mobileMedia.addEventListener('change', update)
    return () => {
      media.removeEventListener('change', update)
      mobileMedia.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 })
    if (root.current) observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const update = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (paused || reduced || !visible || !tabVisible || isMobile) return
    const timer = window.setTimeout(() => setActive(i => (i + 1) % campaigns.length), 5000)
    return () => window.clearTimeout(timer)
  }, [active, paused, reduced, visible, tabVisible, cycle, isMobile, campaigns.length])

  useEffect(() => () => {
    if (touchTimer.current) clearTimeout(touchTimer.current)
    if (scrollFrame.current) cancelAnimationFrame(scrollFrame.current)
  }, [])

  const scrollToSlide = (index: number) => {
    setActive(index)
    setCycle(n => n + 1)
    if (isMobile && track.current) {
      track.current.scrollTo({
        left: index * track.current.clientWidth,
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
  }

  const change = (delta: number) => {
    const next = (active + delta + campaigns.length) % campaigns.length
    scrollToSlide(next)
  }

  const resumeTouch = () => {
    if (touchTimer.current) clearTimeout(touchTimer.current)
    touchTimer.current = setTimeout(() => setPaused(false), 5000)
  }

  const handleTrackScroll = () => {
    if (!isMobile || !track.current) return
    if (scrollFrame.current) return
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0
      const el = track.current
      if (!el || el.clientWidth <= 0) return
      const nextIndex = Math.max(0, Math.min(campaigns.length - 1, Math.round(el.scrollLeft / el.clientWidth)))
      setActive(prev => (prev === nextIndex ? prev : nextIndex))
    })
  }

  return (
    <section
      ref={root}
      className="nat-campaign"
      aria-label="Campañas Natuaroma"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false) }}
    >
      <div
        className="nat-campaign-stage"
        onPointerDown={e => {
          if (isMobile) {
            setPaused(true)
            if (touchTimer.current) clearTimeout(touchTimer.current)
            return
          }
          if (e.target instanceof Element && e.target.closest('button')) return
          startX.current = e.clientX
          wasDragged.current = false
          if (e.pointerType === 'touch') {
            setPaused(true)
            if (touchTimer.current) clearTimeout(touchTimer.current)
          }
        }}
        onPointerUp={e => {
          if (isMobile) {
            resumeTouch()
            return
          }
          if (startX.current !== null) {
            const dx = e.clientX - startX.current
            if (Math.abs(dx) > 45) {
              wasDragged.current = true
              change(dx < 0 ? 1 : -1)
            }
          }
          startX.current = null
          if (e.pointerType === 'touch') resumeTouch()
        }}
        onPointerCancel={() => {
          startX.current = null
          resumeTouch()
        }}
      >
        <div ref={track} className="nat-campaign-track" onScroll={handleTrackScroll}>
          {campaigns.map((item, i) => (
            <a
              key={item.image}
              href={item.href}
              aria-label={`${item.title} — ${item.cta}`}
              className={`nat-campaign-slide ${i === active ? 'is-active' : ''} ${item.tone === 'vivid' ? 'is-vivid' : ''}`}
              aria-hidden={!isMobile && i !== active}
              tabIndex={isMobile || i === active ? 0 : -1}
              onClick={e => {
                if (wasDragged.current) {
                  e.preventDefault()
                  wasDragged.current = false
                }
              }}
            >
              <span className="nat-campaign-media">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  sizes="100vw"
                  className="nat-campaign-image object-cover object-center"
                  style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                />
              </span>
              <span className="nat-campaign-copy">
                <span className="nat-campaign-title" role="heading" aria-level={i === active ? 1 : 2}>
                  {item.title}
                </span>
                <span className="nat-campaign-subtitle">{item.subtitle}</span>
                <span className="nat-campaign-cta">
                  <span>{item.cta}</span>
                  <span className="nat-campaign-cta-arrow" aria-hidden="true">→</span>
                </span>
              </span>
            </a>
          ))}
        </div>

        <button
          className="nat-campaign-arrow prev"
          type="button"
          aria-label="Campaña anterior"
          onClick={() => change(-1)}
        >
          <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          className="nat-campaign-arrow next"
          type="button"
          aria-label="Campaña siguiente"
          onClick={() => change(1)}
        >
          <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <div className="nat-campaign-dots" aria-label="Elegir campaña">
          {campaigns.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir a campaña ${i + 1}`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => scrollToSlide(i)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
