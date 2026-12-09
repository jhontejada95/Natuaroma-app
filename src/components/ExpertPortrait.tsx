'use client'

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

const particles = Array.from({ length: 16 }, (_, index) => ({
  angle: (index * 137.5 * Math.PI) / 180,
  radius: 30 + (index % 4) * 6,
  size: 4 + (index % 3) * 3,
  delay: (index % 6) * -0.8,
}))

export function ExpertPortrait({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = scene.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.08 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!visible || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches || !photo.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    photo.current.style.transform = `perspective(650px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translate3d(${x * 5}px, ${y * 5}px, 0)`
  }

  const reset = () => { if (photo.current) photo.current.style.transform = '' }

  return <div ref={scene} className={`nat-expert-scene ${visible ? 'is-visible' : ''}`} onPointerMove={move} onPointerLeave={reset}>
    <div className="nat-expert-ambient" aria-hidden="true">
      <span className="nat-expert-ring nat-expert-ring-one" />
      <span className="nat-expert-ring nat-expert-ring-two" />
      <span className="nat-expert-ring nat-expert-ring-three" />
      {particles.map((particle, index) => <i key={index} className="nat-expert-particle" style={{
        '--particle-x': `${50 + Math.cos(particle.angle) * particle.radius}%`,
        '--particle-y': `${50 + Math.sin(particle.angle) * particle.radius}%`,
        '--particle-size': `${particle.size}px`,
        '--particle-delay': `${particle.delay}s`,
      } as CSSProperties} />)}
    </div>
    <div ref={photo} className="nat-expert-photo">{children}</div>
  </div>
}
