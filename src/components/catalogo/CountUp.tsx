'use client'

import { useEffect, useRef, useState } from 'react'

/** Número que sube hasta su valor al entrar en pantalla (respeta reduced-motion). */
export function CountUp({ to, prefix = '', suffix = '', duration = 1600 }: { to: number; prefix?: string; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(to)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    let raf = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - t, 3)
          setValue(Math.round(to * eased))
          if (t < 1) raf = window.requestAnimationFrame(tick)
        }
        setValue(0)
        raf = window.requestAnimationFrame(tick)
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [to, duration])

  return <span ref={ref} className="tabular-nums">{prefix}{value}{suffix}</span>
}
