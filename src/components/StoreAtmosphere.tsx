'use client'

import { useEffect, useRef, useState } from 'react'

export function StoreAtmosphere() {
  const cursor = useRef<HTMLSpanElement>(null)
  const [enableCursor, setEnableCursor] = useState(false)

  useEffect(() => {
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fineMedia = window.matchMedia('(hover: hover) and (pointer: fine)')
    const coarseMedia = window.matchMedia('(pointer: coarse)')

    const syncCursorFlag = () => {
      setEnableCursor(!reducedMedia.matches && fineMedia.matches && !coarseMedia.matches)
    }
    syncCursorFlag()
    reducedMedia.addEventListener('change', syncCursorFlag)
    fineMedia.addEventListener('change', syncCursorFlag)
    coarseMedia.addEventListener('change', syncCursorFlag)

    // Scroll reveal suave para móvil y escritorio, respetando prefers-reduced-motion
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.storefront [data-reveal]'))
    let observer: IntersectionObserver | null = null

    if (reducedMedia.matches) {
      elements.forEach((element) => {
        element.dataset.reveal = 'visible'
      })
    } else if (elements.length > 0) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              ;(entry.target as HTMLElement).dataset.reveal = 'visible'
              observer?.unobserve(entry.target)
            }
          })
        },
        { rootMargin: '0px 0px -5% 0px', threshold: 0.06 }
      )

      elements.forEach((element) => {
        const rect = element.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.94) {
          element.dataset.reveal = 'visible'
        } else {
          element.dataset.reveal = 'pending'
          observer?.observe(element)
        }
      })
    }

    if (reducedMedia.matches || !fineMedia.matches || coarseMedia.matches) {
      return () => {
        observer?.disconnect()
        reducedMedia.removeEventListener('change', syncCursorFlag)
        fineMedia.removeEventListener('change', syncCursorFlag)
        coarseMedia.removeEventListener('change', syncCursorFlag)
      }
    }

    let frame = 0
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (cursor.current) {
          cursor.current.dataset.ready = 'true'
          cursor.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
          cursor.current.dataset.active = (event.target as Element).closest('a,button,[role="button"]') ? 'true' : 'false'
        }
      })
    }
    const hideCursor = () => {
      if (cursor.current) cursor.current.dataset.ready = 'false'
    }
    const tilt = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const card = (event.target as Element).closest<HTMLElement>('.store-product-card')
      const button = (event.target as Element).closest<HTMLElement>('.store-button, .store-liquid-button')
      if (button) {
        const bounds = button.getBoundingClientRect()
        button.style.transform = `translate3d(${((event.clientX - bounds.left) / bounds.width - 0.5) * 7}px, ${((event.clientY - bounds.top) / bounds.height - 0.5) * 7}px, 0)`
      }
      if (!card) return
      const box = card.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      card.style.transform = `perspective(1000px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg) translateY(-4px)`
    }
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const card = (event.target as Element).closest<HTMLElement>('.store-product-card')
      if (card) card.style.transform = ''
      const button = (event.target as Element).closest<HTMLElement>('.store-button, .store-liquid-button')
      if (button && !button.contains(event.relatedTarget as Node)) button.style.transform = ''
    }
    const ripple = (event: MouseEvent) => {
      const button = (event.target as Element).closest<HTMLElement>('.store-button, .store-liquid-button')
      if (!button) return
      const bounds = button.getBoundingClientRect()
      const wave = document.createElement('span')
      wave.className = 'store-ripple'
      wave.style.left = `${event.clientX - bounds.left}px`
      wave.style.top = `${event.clientY - bounds.top}px`
      button.appendChild(wave)
      wave.addEventListener('animationend', () => wave.remove(), { once: true })
    }

    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointermove', tilt, { passive: true })
    document.addEventListener('pointerout', leave, { passive: true })
    document.addEventListener('pointerleave', hideCursor, { passive: true })
    document.addEventListener('click', ripple)

    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
      reducedMedia.removeEventListener('change', syncCursorFlag)
      fineMedia.removeEventListener('change', syncCursorFlag)
      coarseMedia.removeEventListener('change', syncCursorFlag)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointermove', tilt)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('pointerleave', hideCursor)
      document.removeEventListener('click', ripple)
    }
  }, [])

  if (!enableCursor) return null
  return <span ref={cursor} className="store-cursor" data-ready="false" aria-hidden="true" />
}
