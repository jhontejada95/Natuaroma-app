'use client'

import Image from 'next/image'
import { useState } from 'react'

export function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [active, setActive] = useState(0)
  return <div className="nat-product-gallery">
    <div className="store-product-image relative aspect-square overflow-hidden border border-outline-variant bg-white">
      <Image src={images[active]} alt={`${name}${images.length > 1 ? `, vista ${active + 1}` : ''}`} fill priority fetchPriority="high" sizes="(max-width: 1024px) 92vw, 46vw" className="object-contain" />
    </div>
    {images.length > 1 && <div className="mt-3 flex gap-3" role="group" aria-label="Vistas del producto" onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + images.length) % images.length; setActive(next); (e.currentTarget.children[next] as HTMLButtonElement).focus() } }}>{images.map((src, index) => <button key={src} type="button" onClick={() => setActive(index)} aria-label={`Ver imagen ${index + 1} de ${name}`} aria-pressed={active === index} className={`nat-gallery-thumb relative h-20 w-20 overflow-hidden border-2 bg-white ${active === index ? 'border-primary' : 'border-outline-variant'}`}><Image src={src} alt="" fill loading="lazy" sizes="80px" className="object-contain"/></button>)}</div>}
  </div>
}
