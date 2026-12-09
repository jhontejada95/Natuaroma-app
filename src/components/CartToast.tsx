'use client'

import { useEffect, useState } from 'react'
import { useCartStore } from '@/lib/store/cartStore'

export function CartToast() {
  const [name, setName] = useState('')
  const open = useCartStore(s => s.toggleCart)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const onAdd = (event: Event) => { setName((event as CustomEvent<string>).detail); clearTimeout(timer); timer = setTimeout(() => setName(''), 3200) }
    window.addEventListener('natuaroma:cart-added', onAdd)
    return () => { window.removeEventListener('natuaroma:cart-added', onAdd); clearTimeout(timer) }
  }, [])
  return <div className={`nat-cart-toast ${name ? 'is-visible' : ''}`} role="status" aria-live="polite">{name && <><span>{name} · agregado a la bolsa</span><button type="button" onClick={() => { setName(''); open() }}>Ver bolsa</button></>}</div>
}
