'use client'

import { useEffect, useRef } from 'react'

type DotParticle = {
  x: number
  y: number
  homeX: number
  homeY: number
  vx: number
  vy: number
  radius: number
  color: string
  phase: number
}

export function EmptyBagParticles({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const host = canvas?.parentElement
    if (!canvas || !ctx || !host) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -9999, y: -9999, active: false }

    let width = 0
    let height = 0
    let particles: DotParticle[] = []
    let frame = 0
    let visible = true

    const accentColor = tone === 'light' ? 'rgba(34, 52, 38, 0.28)' : 'rgba(220, 229, 190, 0.62)'
    const baseColor = tone === 'light' ? 'rgba(94, 132, 97, 0.24)' : 'rgba(139, 173, 134, 0.52)'

    const draw = () => {
      if (width <= 1 || height <= 1) return
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const buildParticles = () => {
      const rect = host.getBoundingClientRect()
      width = Math.max(0, Math.round(rect.width))
      height = Math.max(0, Math.round(rect.height))
      if (width <= 1 || height <= 1) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const spacing = width < 480 ? 54 : 64
      const cols = Math.max(5, Math.ceil(width / spacing))
      const rows = Math.max(5, Math.ceil(height / spacing))
      const next: DotParticle[] = []

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const jitterX = Math.sin(r * 12.9898 + c * 78.233) * 16
          const jitterY = Math.cos(r * 39.346 + c * 11.135) * 16
          const homeX = (c + 0.5) * (width / cols) + jitterX
          const homeY = (r + 0.5) * (height / rows) + jitterY
          const accent = (r + c) % 3 === 0
          next.push({
            x: homeX,
            y: homeY,
            homeX,
            homeY,
            vx: 0,
            vy: 0,
            radius: accent ? 2.1 : 1.45,
            color: accent ? accentColor : baseColor,
            phase: (r * 0.85 + c * 1.3) % (Math.PI * 2),
          })
        }
      }
      particles = next
      draw()
    }

    const tick = (now: number) => {
      if (!visible || document.hidden || reducedMotion.matches) {
        frame = 0
        return
      }
      if (width <= 1 || height <= 1) {
        buildParticles()
      }
      const t = now * 0.0022
      const influenceRadius = 140

      for (const p of particles) {
        const targetX = p.homeX + Math.sin(t + p.phase) * 10 + Math.cos(t * 0.65 - p.phase) * 4
        const targetY = p.homeY + Math.cos(t * 0.92 + p.phase) * 10 + Math.sin(t * 0.58 + p.phase) * 4

        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist > 0.5 && dist < influenceRadius) {
            const force = (1 - dist / influenceRadius) * 4.4
            p.vx += (dx / dist) * force
            p.vy += (dy / dist) * force
          }
        }

        p.vx += (targetX - p.x) * 0.09
        p.vy += (targetY - p.y) * 0.09
        p.vx *= 0.85
        p.vy *= 0.85
        p.x += p.vx
        p.y += p.vy
      }

      draw()
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (reducedMotion.matches) {
        draw()
        return
      }
      if (!frame && visible && !document.hidden) {
        frame = requestAnimationFrame(tick)
      }
    }

    const stop = () => {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
      start()
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    const onEnvChange = () => {
      stop()
      buildParticles()
      start()
    }

    const resizeObserver = new ResizeObserver(onEnvChange)
    resizeObserver.observe(host)

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        if (particles.length === 0) buildParticles()
        start()
      } else {
        stop()
      }
    })
    intersectionObserver.observe(host)

    host.addEventListener('pointermove', onPointerMove, { passive: true })
    host.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', start)
    reducedMotion.addEventListener('change', onEnvChange)

    buildParticles()
    start()

    return () => {
      stop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', start)
      reducedMotion.removeEventListener('change', onEnvChange)
    }
  }, [tone])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="empty-bag-particles pointer-events-none !absolute inset-0 z-0 h-full w-full"
    />
  )
}
