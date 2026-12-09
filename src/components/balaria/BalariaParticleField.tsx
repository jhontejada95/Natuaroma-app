'use client'

import { useEffect, useRef } from 'react'

type Particle = { x: number; y: number; homeX: number; homeY: number; vx: number; vy: number; size: number }

export function BalariaParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = window.matchMedia('(max-width: 640px)')
    const pointer = { x: -1000, y: -1000, active: false }
    let visible = true
    let frame = 0
    let particles: Particle[] = []
    let width = 0
    let height = 0
    let size = 0

    const draw = () => {
      if (!width || !height) return
      const cx = width / 2
      const cy = height / 2
      context.clearRect(0, 0, width, height)
      context.strokeStyle = 'rgba(221,232,222,.16)'
      context.lineWidth = 1
      for (const radius of [size * 0.48, size * 0.36, size * 0.24]) {
        context.beginPath()
        context.arc(cx, cy, radius, 0, Math.PI * 2)
        context.stroke()
      }
      for (const p of particles) {
        context.fillStyle = p.size > 1.4 ? 'rgba(231,215,198,.85)' : 'rgba(221,232,222,.7)'
        context.beginPath()
        context.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        context.fill()
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      size = Math.min(width, height)
      const cx = width / 2
      const cy = height / 2
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = mobile.matches ? 46 : 88
      particles = Array.from({ length: count }, (_, i) => {
        const angle = i * 2.399963
        const radius = Math.sqrt((i + 0.5) / count) * size * 0.46
        const x = cx + Math.cos(angle) * radius
        const y = cy + Math.sin(angle) * radius
        return { x, y, homeX: x, homeY: y, vx: 0, vy: 0, size: i % 8 === 0 ? 1.7 : 1.05 }
      })
      draw()
    }

    const tick = () => {
      if (!visible || document.hidden || motion.matches) {
        frame = 0
        return
      }
      for (const p of particles) {
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const distance = Math.max(Math.hypot(dx, dy), 1)
        const influence = pointer.active ? Math.max(0, 1 - distance / (size * 0.34)) : 0
        p.vx += (p.homeX - p.x) * 0.026 + (dx / distance) * influence * 1.8
        p.vy += (p.homeY - p.y) * 0.026 + (dy / distance) * influence * 1.8
        p.vx *= 0.84
        p.vy *= 0.84
        p.x += p.vx
        p.y += p.vy
      }
      draw()
      frame = requestAnimationFrame(tick)
    }

    const resume = () => {
      if (!frame && visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick)
    }
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
      resume()
    }
    const onLeave = () => {
      pointer.active = false
    }
    const onMotion = () => {
      if (motion.matches) {
        cancelAnimationFrame(frame)
        frame = 0
        particles.forEach(p => {
          p.x = p.homeX
          p.y = p.homeY
        })
        draw()
      } else resume()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) resume()
      else {
        cancelAnimationFrame(frame)
        frame = 0
      }
    })
    observer.observe(canvas)
    canvas.addEventListener('pointermove', onPointer)
    canvas.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', resume)
    motion.addEventListener('change', onMotion)
    resize()
    resume()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      observer.disconnect()
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', resume)
      motion.removeEventListener('change', onMotion)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full touch-pan-y" />
}
