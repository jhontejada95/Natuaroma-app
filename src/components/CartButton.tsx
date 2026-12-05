'use client'

import { useCartStore } from '@/lib/store/cartStore'
import { ShoppingBag } from 'lucide-react'
import { useSyncExternalStore } from 'react'

export function CartButton() {
  const toggleCart = useCartStore((state) => state.toggleCart)
  const cartCount = useCartStore((state) => state.cartCount())
  
  // Para evitar hydration mismatch en Next.js con Zustand persist
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)

  return (
    <button 
      onClick={toggleCart}
      aria-label={mounted && cartCount > 0 ? `Abrir bolsa, ${cartCount} productos` : 'Abrir bolsa'}
      className="relative flex size-11 items-center justify-center text-primary hover:bg-primary-fixed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <ShoppingBag size={24} />
      {mounted && cartCount > 0 && (
        <span className="absolute top-0 right-0 -mt-1 -mr-1 bg-primary text-surface text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {cartCount}
        </span>
      )}
    </button>
  )
}
