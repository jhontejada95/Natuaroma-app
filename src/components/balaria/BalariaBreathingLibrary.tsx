'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { BalariaIcon, type BalariaIconName } from '@/components/balaria/BalariaIcon'

interface LibraryCapsule {
  id: string
  title: string
  category: string
  duration: string
  icon: BalariaIconName
  description: string
  note: string
}

const CAPSULES: LibraryCapsule[] = [
  {
    id: 'respiracion-4-4-6',
    title: 'Respiración en calma',
    category: 'Respiración guiada',
    duration: '2 min',
    icon: 'respirar',
    description: 'Una cadencia suave de inhalación, pausa y exhalación larga para bajar el ruido del día.',
    note: 'Ideal entre reuniones o al volver a casa.',
  },
  {
    id: 'aromas-cotidianos',
    title: 'Aromas para tu espacio',
    category: 'Guía sensorial',
    duration: '4 min',
    icon: 'difusor',
    description: 'Cómo combinar tus aceites y velas según el momento del día para crear atmósfera sin saturar.',
    note: 'Acompaña tus productos Natuaroma en casa.',
  },
  {
    id: 'pausa-movimiento',
    title: 'Soltar hombros y cuello',
    category: 'Movimiento suave',
    duration: '5 min',
    icon: 'movimiento',
    description: 'Estiramientos breves de pie o sentado para devolverle ligereza al cuerpo sin cambiar de ropa.',
    note: 'Pensado para tardes frente a la pantalla.',
  },
  {
    id: 'cierre-nocturno',
    title: 'Cierre tranquilo',
    category: 'Descanso',
    duration: '6 min',
    icon: 'sueno',
    description: 'Una secuencia serena para despedir la jornada, agradecer un momento y prepararte para dormir.',
    note: 'Sin pantallas brillantes, con voz pausada.',
  },
]

const PHASES = [
  { label: 'Inhala suave', seconds: 4, scale: 1.18, icon: 'inhalar' as BalariaIconName },
  { label: 'Sostén en calma', seconds: 4, scale: 1.18, icon: 'pausa' as BalariaIconName },
  { label: 'Exhala despacio', seconds: 6, scale: 0.86, icon: 'exhalar' as BalariaIconName },
]

export function BalariaBreathingLibrary() {
  const [selectedId, setSelectedId] = useState(CAPSULES[0].id)
  const [breathing, setBreathing] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [countdown, setCountdown] = useState(PHASES[0].seconds)

  const selectedCapsule = CAPSULES.find((c) => c.id === selectedId) ?? CAPSULES[0]
  const activePhase = PHASES[phaseIdx]

  useEffect(() => {
    if (!breathing) return

    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1
        setPhaseIdx((currentIdx) => {
          const nextIdx = (currentIdx + 1) % PHASES.length
          setCountdown(PHASES[nextIdx].seconds)
          return nextIdx
        })
        return prev
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [breathing])

  const handleToggleBreathing = () => {
    setBreathing((prev) => {
      if (prev) {
        setPhaseIdx(0)
        setCountdown(PHASES[0].seconds)
        return false
      }
      setPhaseIdx(0)
      setCountdown(PHASES[0].seconds)
      return true
    })
  }

  return (
    <section
      id="biblioteca"
      aria-labelledby="biblioteca-title"
      className="relative overflow-hidden bg-[#F6F3EA] py-20 text-[#0F2D23] sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid items-start gap-14 lg:grid-cols-[.92fr_1.08fr] lg:gap-20">
          {/* Izquierda: Compañero interactivo de respiración en Organic Glass */}
          <div className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-[32px] border border-[#0F2D23]/12 bg-[#DDE8DE] p-6 sm:p-8">
              <Image
                src="/balaria/patrones/fluidez.svg"
                alt=""
                aria-hidden="true"
                fill
                className="pointer-events-none object-cover opacity-35"
              />

              <div className="balaria-glass relative z-10 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2D23] text-[#F6F3EA]">
                      <BalariaIcon name={breathing ? activePhase.icon : 'respirar'} size={17} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0F2D23]">Respiración guiada</p>
                      <p className="text-xs text-[#284036]">Cadencia 4 · 4 · 6</p>
                    </div>
                  </div>
                  <span className="balaria-tabular rounded-full border border-[#0F2D23]/15 bg-[#F6F3EA] px-3 py-1 text-xs font-medium text-[#0F2D23]">
                    {breathing ? `${countdown} s` : '2 min'}
                  </span>
                </div>

                {/* Orbe orgánico de respiración (solo transform y opacity) */}
                <div className="relative mx-auto my-9 flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56">
                  <div
                    aria-hidden="true"
                    className="absolute inset-4 rounded-full bg-[#7EA681]/25 transition-[transform,opacity] ease-in-out"
                    style={{
                      transitionDuration: breathing ? `${activePhase.seconds * 950}ms` : '600ms',
                      transform: `scale(${breathing ? activePhase.scale : 1})`,
                      opacity: breathing ? 0.9 : 0.55,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-9 rounded-full border border-[#0F2D23]/20 bg-[#E7D7C6]/50 transition-[transform,opacity] ease-in-out"
                    style={{
                      transitionDuration: breathing ? `${activePhase.seconds * 950}ms` : '600ms',
                      transform: `scale(${breathing ? activePhase.scale * 0.94 : 0.96})`,
                    }}
                  />
                  <div className="relative z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#0F2D23] px-3 text-center text-[#F6F3EA] shadow-[0_14px_30px_rgba(15,45,35,0.2)]">
                    <span className="font-display text-xl leading-tight">
                      {breathing ? activePhase.label : 'Respira'}
                    </span>
                    <span className="balaria-tabular mt-1 text-xs text-[#DDE8DE]">
                      {breathing ? `${countdown} segundos` : 'a tu ritmo'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 text-center">
                  <button
                    type="button"
                    onClick={handleToggleBreathing}
                    className="app-button w-full bg-[#0F2D23] text-[#F6F3EA] hover:bg-[#1A4033]"
                  >
                    <BalariaIcon name={breathing ? 'pausa' : 'reproducir'} size={16} />
                    <span>{breathing ? 'Pausar ejercicio' : 'Probar una pausa ahora'}</span>
                  </button>
                  <p className="text-xs leading-5 text-[#284036]">
                    Vista interactiva de la experiencia dentro de Balaria.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Derecha: Índice editorial de biblioteca (estilo NUBARIA, sin cajas genéricas) */}
          <div>
            <h2 id="biblioteca-title" className="app-heading text-[#0F2D23]">
              Biblioteca viva para <em className="italic">volver a tu centro.</em>
            </h2>
            <p className="app-lead mt-5 text-[#284036]">
              Guías breves de respiración, rituales con aromas, movimiento suave y cierres nocturnos. Todo organizado para encontrar lo que necesitas en segundos, sin ruido.
            </p>

            <div
              role="tablist"
              aria-label="Cápsulas de la biblioteca Balaria"
              className="mt-10 border-t border-[#0F2D23]/18"
            >
              {CAPSULES.map((capsule) => {
                const isSelected = capsule.id === selectedCapsule.id
                return (
                  <button
                    key={capsule.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`capsule-panel-${capsule.id}`}
                    id={`capsule-tab-${capsule.id}`}
                    onClick={() => setSelectedId(capsule.id)}
                    className={`group flex w-full items-center justify-between gap-4 border-b border-[#0F2D23]/15 py-5 text-left transition-colors duration-200 ${
                      isSelected ? 'text-[#0F2D23]' : 'text-[#284036] hover:text-[#0F2D23]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                          isSelected
                            ? 'bg-[#0F2D23] text-[#F6F3EA]'
                            : 'bg-[#DDE8DE] text-[#0F2D23] group-hover:bg-[#E7D7C6]'
                        }`}
                      >
                        <BalariaIcon name={capsule.icon} size={18} />
                      </span>
                      <div>
                        <span className="block font-display text-[clamp(1.55rem,2.6vw,2.2rem)] font-normal leading-tight">
                          {capsule.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-[#284036]">
                          {capsule.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="balaria-tabular text-xs font-medium text-[#284036]">
                        {capsule.duration}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`text-lg transition-transform duration-200 ${
                          isSelected ? 'translate-x-0.5 text-[#0F2D23]' : 'text-[#284036]'
                        }`}
                      >
                        →
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Panel de detalle editorial de la cápsula activa */}
            <div
              id={`capsule-panel-${selectedCapsule.id}`}
              role="tabpanel"
              aria-labelledby={`capsule-tab-${selectedCapsule.id}`}
              className="mt-7 rounded-[24px] border border-[#0F2D23]/12 bg-[#EFE8DC] p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-[0.08em] text-[#0F2D23]">
                  {selectedCapsule.category}
                </span>
                <span className="balaria-tabular text-xs font-medium text-[#284036]">
                  Duración sugerida · {selectedCapsule.duration}
                </span>
              </div>
              <p className="mt-3 text-base leading-7 text-[#0F2D23]">
                {selectedCapsule.description}
              </p>
              <p className="mt-3 text-sm text-[#284036]">
                {selectedCapsule.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
