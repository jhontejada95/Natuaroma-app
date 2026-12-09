'use client'

import { useEffect, useState } from 'react'
import { BalariaIcon, type BalariaIconName } from './BalariaIcon'
import { BalariaGuidedBreathing } from './BalariaGuidedBreathing'
import { BalariaExperiencePlayer, type Experience } from './BalariaExperiencePlayer'

const EXPERIENCES: Record<string, Experience> = {
  aromas: {
    id: 'aromas',
    title: 'Aromas para tu espacio',
    slug: 'aromas-espacio',
    duration: 78,
    phases: [
      { at: 0, text: 'Busca un lugar cómodo. Observa la luz y el aire de tu espacio.' },
      { at: 18, text: 'Si tienes un aroma que te gusta, acércalo sin prisa. También puedes continuar sin él.' },
      { at: 36, text: 'Nota qué detalles del lugar te gustaría conservar o cambiar hoy.' },
      { at: 54, text: 'Abre una ventana o acomoda un objeto. Haz un gesto pequeño para hacer tuyo este espacio.' },
      { at: 68, text: 'Quédate unos instantes aquí. Cuando quieras, continúa con tu día.' },
    ],
  },
  movimiento: {
    id: 'movimiento',
    title: 'Soltar hombros y cuello',
    slug: 'soltar-hombros',
    duration: 90,
    phases: [
      { at: 0, text: 'Siéntate o ponte de pie con apoyo cómodo. Deja descansar los brazos.' },
      { at: 20, text: 'Eleva los hombros con suavidad y déjalos bajar. Repite sin forzar.' },
      { at: 40, text: 'Gira la mirada lentamente a un lado y vuelve al centro. Luego al otro.' },
      { at: 60, text: 'Mueve los hombros en círculos pequeños. Detente si algo incomoda.' },
      { at: 78, text: 'Deja los brazos quietos. Observa cómo estás ahora y vuelve cuando quieras.' },
    ],
  },
  descanso: {
    id: 'descanso',
    title: 'Cierre tranquilo',
    slug: 'cierre-tranquilo',
    duration: 83,
    phases: [
      { at: 0, text: 'Busca un lugar cómodo y baja un poco el ritmo de esta jornada.' },
      { at: 18, text: 'Observa la luz y los sonidos cercanos, sin tener que cambiar nada.' },
      { at: 38, text: 'Recuerda un momento sencillo del día que quieras guardar.' },
      { at: 56, text: 'Si te apetece, deja a un lado una tarea para mañana.' },
      { at: 72, text: 'Quédate aquí un instante más. El día puede terminar a tu manera.' },
    ],
  },
}

const CAPSULES: { id: string; title: string; category: string; duration: string; icon: BalariaIconName; description: string }[] = [
  { id: 'respirar', title: 'Respiración en calma', category: 'Respiración guiada', duration: '2:00', icon: 'respirar', description: 'Una pausa guiada de 2 minutos para acompañar tu respiración.' },
  { id: 'aromas', title: 'Aromas para tu espacio', category: 'Guía sensorial', duration: '1:18', icon: 'difusor', description: 'Ideas para crear una atmósfera cercana en casa.' },
  { id: 'movimiento', title: 'Soltar hombros y cuello', category: 'Movimiento suave', duration: '1:30', icon: 'movimiento', description: 'Gestos sencillos para hacer una pausa frente a la pantalla.' },
  { id: 'descanso', title: 'Cierre tranquilo', category: 'Descanso', duration: '1:23', icon: 'sueno', description: 'Un momento sereno al terminar la jornada.' },
]

export function BalariaBreathingLibrary() {
  const [selectedId, setSelectedId] = useState(CAPSULES[0].id)

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('experiencia')
    if (CAPSULES.some(item => item.id === id)) queueMicrotask(() => setSelectedId(id!))
  }, [])

  const selected = CAPSULES.find((capsule) => capsule.id === selectedId) ?? CAPSULES[0]

  return (
    <section id="biblioteca" aria-labelledby="biblioteca-title" className="relative bg-[#F6F3EA] py-20 text-[#0F2D23] sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-start gap-10 px-6 sm:px-8 lg:grid-cols-[.92fr_1.08fr] lg:gap-20">
        {/* En móvil aparece primero el encabezado + selector, y el resultado (reproductor) justo debajo; en escritorio el reproductor queda sticky a la izquierda */}
        <div className="order-2 lg:order-1 lg:sticky lg:top-28" aria-live="polite">
          {selectedId === 'respirar' ? (
            <BalariaGuidedBreathing />
          ) : (
            <BalariaExperiencePlayer key={selectedId} experience={EXPERIENCES[selectedId]} />
          )}
          <div className="mt-5 rounded-[24px] border border-[#0F2D23]/12 bg-[#EFE8DC] p-5 sm:p-6 lg:hidden">
            <p className="text-xs font-semibold tracking-[.08em]">{selected.category} · {selected.duration}</p>
            <h3 className="mt-1.5 font-display text-2xl">{selected.title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-[#284036]">{selected.description}</p>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <h2 id="biblioteca-title" className="app-heading text-[#0F2D23]">
            Biblioteca viva para <em className="italic">volver a tu centro.</em>
          </h2>
          <p className="app-lead mt-5 text-[#284036]">
            Guías breves de respiración, aromas, movimiento suave y descanso. Elige la pausa que va contigo.
          </p>
          <div className="mt-8 border-t border-[#0F2D23]/18 lg:mt-10" aria-label="Cápsulas de la biblioteca Balaria">
            {CAPSULES.map((capsule) => (
              <button
                key={capsule.id}
                type="button"
                aria-pressed={selectedId === capsule.id}
                onClick={() => setSelectedId(capsule.id)}
                className={`group flex min-h-18 w-full items-center justify-between gap-4 border-b border-[#0F2D23]/15 py-3.5 text-left transition-colors hover:text-[#426B51] lg:min-h-20 lg:py-4 ${
                  selectedId === capsule.id ? 'text-[#0F2D23]' : ''
                }`}
              >
                <span className="flex items-center gap-3.5 lg:gap-4">
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
                      selectedId === capsule.id ? 'bg-[#0F2D23] text-[#F6F3EA]' : 'bg-[#DDE8DE]'
                    }`}
                  >
                    <BalariaIcon name={capsule.icon} size={18} />
                  </span>
                  <span>
                    <span className="block font-display text-[clamp(1.35rem,2.6vw,2.2rem)] leading-tight">
                      {capsule.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#284036]">{capsule.category}</span>
                  </span>
                </span>
                <span className="balaria-tabular shrink-0 text-xs font-medium text-[#284036]">{capsule.duration}</span>
              </button>
            ))}
          </div>
          <div className="mt-7 hidden rounded-[24px] border border-[#0F2D23]/12 bg-[#EFE8DC] p-6 sm:p-7 lg:block" aria-live="polite">
            <p className="text-xs font-semibold tracking-[.08em]">{selected.category} · {selected.duration}</p>
            <h3 className="mt-2 font-display text-3xl">{selected.title}</h3>
            <p className="mt-2 text-sm leading-7 text-[#284036]">{selected.description}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
