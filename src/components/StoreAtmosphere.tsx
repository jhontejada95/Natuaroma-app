'use client'

import { useEffect, useRef } from 'react'

export function StoreAtmosphere() {
  const cursor = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    const elements = document.querySelectorAll<HTMLElement>('.storefront [data-reveal]')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).dataset.reveal = 'visible'
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: .12 })
    elements.forEach((element) => observer.observe(element))

    if (!fine) return () => observer.disconnect()
    let frame = 0
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (cursor.current) cursor.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      })
    }
    const tilt = (event: PointerEvent) => {
      const card = (event.target as Element).closest<HTMLElement>('.store-product-card')
      const button = (event.target as Element).closest<HTMLElement>('.store-button, .store-liquid-button')
      if (button) {
        const bounds = button.getBoundingClientRect()
        button.style.transform = `translate3d(${((event.clientX - bounds.left) / bounds.width - .5) * 7}px, ${((event.clientY - bounds.top) / bounds.height - .5) * 7}px, 0)`
      }
      if (!card) return
      const box = card.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - .5
      const y = (event.clientY - box.top) / box.height - .5
      card.style.transform = `perspective(1000px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg) translateY(-4px)`
    }
    const leave = (event: PointerEvent) => {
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
    document.addEventListener('click', ripple)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointermove', tilt)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('click', ripple)
    }
  }, [])

  return <span ref={cursor} className="store-cursor" aria-hidden="true" />
}
