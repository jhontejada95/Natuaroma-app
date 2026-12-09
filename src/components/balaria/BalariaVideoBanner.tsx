'use client'

import { useEffect, useRef, useState } from 'react'

const CLIPS = ['tres-personas', 'cascada', 'meditacion']
const POSTER = '/balaria/video/tres-personas-poster.webp'

export function BalariaVideoBanner() {
  const section = useRef<HTMLElement>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(false)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [loadedIndices, setLoadedIndices] = useState<number[]>([])
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener('change', sync)

    const node = section.current
    if (!node) return () => media.removeEventListener('change', sync)

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        if (entry.isIntersecting) {
          setShouldLoad(true)
        }
      },
      { rootMargin: '200px' }
    )
    observer.observe(node)

    return () => {
      observer.disconnect()
      media.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    if (!shouldLoad) return
    setLoadedIndices((prev) => (prev.includes(active) ? prev : [...prev, active]))
  }, [shouldLoad, active])

  useEffect(() => {
    if (reduced || !visible) {
      videos.current.forEach((video) => video?.pause())
      return
    }
    const interval = window.setInterval(() => {
      if (!document.hidden) {
        setActive((prev) => (prev + 1) % CLIPS.length)
      }
    }, 7000)
    return () => window.clearInterval(interval)
  }, [reduced, visible])

  useEffect(() => {
    if (reduced || !shouldLoad) return
    videos.current.forEach((video, index) => {
      if (!video) return
      video.muted = true
      video.defaultMuted = true
      video.playsInline = true
      if (visible && index === active) {
        if (video.readyState === 0) video.load()
        void video.play().catch(() => {})
      } else {
        video.pause()
      }
    })
  }, [active, visible, reduced, shouldLoad])

  return (
    <section
      ref={section}
      aria-label="Una pausa para volver a ti"
      className="balaria-video-banner relative isolate overflow-hidden border-b border-[#0F2D23]/15 bg-[#18382F] text-[#F6F3EA]"
      style={{ backgroundImage: `linear-gradient(90deg,rgba(7,28,21,.82),rgba(7,28,21,.32)),url(${POSTER})` }}
    >
      {!reduced &&
        CLIPS.map((clip, index) => {
          const loadClip = shouldLoad && (index === active || loadedIndices.includes(index))
          return (
            <video
              key={clip}
              ref={(node) => {
                videos.current[index] = node
              }}
              className={`balaria-video-layer ${active === index ? 'is-active' : ''}`}
              muted
              loop
              playsInline
              controls={false}
              disablePictureInPicture
              preload="none"
              poster={`/balaria/video/${clip}-poster.webp`}
              aria-hidden="true"
            >
              {loadClip && (
                <>
                  <source src={`/balaria/video/${clip}.mp4`} type="video/mp4" />
                  <source src={`/balaria/video/${clip}.webm`} type="video/webm" />
                </>
              )}
            </video>
          )
        })}
      <div className="balaria-video-shade pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto grid max-w-7xl gap-8 px-6 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16 lg:py-32">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-[#DDE8DE]">UN MOMENTO PARA TI</p>
          <h2 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,6.5vw,6rem)] font-normal leading-[1.02] tracking-[-0.025em]">
            Respira a tu ritmo. <em className="block font-normal italic text-[#E7D7C6]">Vuelve a ti.</em>
          </h2>
        </div>
        <p className="max-w-[24ch] border-l border-[#F6F3EA]/50 pl-5 text-sm leading-7 text-[#F6F3EA] lg:mb-2 lg:text-base">
          Elige un momento para ti. El resto puede esperar.
        </p>
      </div>
    </section>
  )
}
