'use client'

import { useCallback, useRef, useState } from 'react'
import type { CatalogoProducto } from '@/lib/catalogo.types'
import { DestacadoCard } from './DestacadoCard'
import { DestacadoModal } from './DestacadoModal'

type DestacadosShowcaseProps = {
  productos: CatalogoProducto[]
}

const MAX_DESTACADOS = 6

export function DestacadosShowcase({ productos }: DestacadosShowcaseProps) {
  const items = productos.slice(0, MAX_DESTACADOS)
  const [selected, setSelected] = useState<CatalogoProducto | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  const handleSelect = useCallback(
    (producto: CatalogoProducto, trigger: HTMLButtonElement) => {
      triggerRef.current = trigger
      setSelected(producto)
    },
    []
  )

  const handleClose = useCallback(() => {
    setSelected(null)
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus()
    })
  }, [])

  if (!items.length) return null

  return (
    <>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-4">
        {items.map((producto, index) => (
          <DestacadoCard
            key={producto.id}
            producto={producto}
            index={index}
            onSelect={handleSelect}
          />
        ))}
      </div>

      <DestacadoModal producto={selected} onClose={handleClose} />
    </>
  )
}
