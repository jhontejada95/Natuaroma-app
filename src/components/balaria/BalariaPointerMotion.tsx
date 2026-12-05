'use client'

import { useEffect } from 'react'

export function BalariaPointerMotion() {
  useEffect(() => {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = document.querySelectorAll<HTMLElement>('.app-landing .app-button, .balaria-journey-card')
    const cleanups: Array<() => void> = []
    items.forEach((item) => {
      let frame = 0
      const move = (event: PointerEvent) => {
        const rect = item.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - .5
        const y = (event.clientY - rect.top) / rect.height - .5
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          item.style.transform = item.classList.contains('balaria-journey-card')
            ? `perspective(850px) rotateX(${-y * 7}deg) rotateY(${x * 8}deg) translateY(-4px)`
            : `translate3d(${x * 7}px,${y * 6}px,0)`
        })
      }
      const leave = () => { cancelAnimationFrame(frame); item.style.transform = '' }
      item.addEventListener('pointermove', move)
      item.addEventListener('pointerleave', leave)
      cleanups.push(() => { cancelAnimationFrame(frame); item.removeEventListener('pointermove', move); item.removeEventListener('pointerleave', leave) })
    })
    return () => cleanups.forEach(cleanup => cleanup())
  }, [])
  return null
}
