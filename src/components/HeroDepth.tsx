'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const BotanicalWebGL = dynamic(() => import('./BotanicalWebGL'), { ssr: false })

export function HeroDepth() {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const query = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    const update = () => setEnabled(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return <div className="store-depth" aria-hidden="true">{enabled && <BotanicalWebGL />}</div>
}
