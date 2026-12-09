'use client'

import { useCartStore } from '@/lib/store/cartStore'
import { useState } from 'react'
import { Check } from 'lucide-react'

type Props = {
  product: { id: string; name: string; price: number; image_url: string }
  disabled?: boolean
  disabledLabel?: string
}

export function AddToCartButton({ product, disabled, disabledLabel = 'Agotado' }: Props) {
  const addItem = useCartStore((state) => state.addItem)
  const [phase, setPhase] = useState<'idle' | 'loading' | 'added'>('idle')

  function handleClick() {
    addItem(product)
    setPhase('loading')
    setTimeout(() => setPhase('added'), 260)
    setTimeout(() => setPhase('idle'), 1800)
  }

  if (disabled) {
    return (
      <button
        disabled
        className="min-h-12 w-full bg-surface-container-high py-3 text-sm font-semibold text-on-surface-variant cursor-not-allowed"
      >
        {disabledLabel}
      </button>
    )
  }

  return (
    <button
      onClick={handleClick}
      disabled={phase === 'loading'}
      aria-live="polite"
      className={'store-liquid-button flex min-h-12 w-full items-center justify-center gap-2 px-6 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary ' +
        (phase === 'added'
          ? 'bg-primary-fixed text-primary'
          : 'bg-primary text-white hover:bg-primary-container')}
    >
      {phase === 'loading' ? <span className="store-loader" aria-label="Agregando a la bolsa" /> : phase === 'added' ? (
        <>
          <Check size={14} />
      Agregado a la bolsa
        </>
      ) : (
        'Agregar a la bolsa'
      )}
    </button>
  )
}
