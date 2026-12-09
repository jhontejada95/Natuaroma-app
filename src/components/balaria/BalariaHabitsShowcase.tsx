'use client'

import { useState } from 'react'
import { BalariaIcon, type BalariaIconName } from '@/components/balaria/BalariaIcon'

interface AppPractice {
  id: string
  name: string
  detail: string
  icon: BalariaIconName
}

const APP_PRACTICES: AppPractice[] = [
  {
    id: 'checkin',
    name: 'Check-in diario',
    detail: 'Registra cómo te sientes hoy',
    icon: 'calendario',
  },
  {
    id: 'guias',
    name: 'Guías de lectura',
    detail: 'Pausas breves para tu momento',
    icon: 'diario',
  },
  {
    id: 'respiracion',
    name: 'Respiración',
    detail: '2 min · Inhala 4 · Sostén 4 · Exhala 6',
    icon: 'respirar',
  },
  {
    id: 'audios',
    name: 'Audios',
    detail: 'Aromas, hombros y cierre tranquilo',
    icon: 'sonido',
  },
  {
    id: 'productos',
    name: 'Mis productos',
    detail: 'Tu botica Natuaroma organizada',
    icon: 'aroma',
  },
  {
    id: 'novedades',
    name: 'Novedades',
    detail: 'Recetas, lanzamientos y NUBARIA',
    icon: 'flor',
  },
]

const WEEK_DAYS = [
  { day: 'L', active: true },
  { day: 'M', active: true },
  { day: 'M', active: true },
  { day: 'J', active: false },
  { day: 'V', active: true },
  { day: 'S', active: true },
  { day: 'D', active: true, isToday: true },
]

export function BalariaHabitsShowcase() {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    checkin: true,
    respiracion: true,
    guias: false,
    audios: false,
    productos: false,
    novedades: false,
  })

  const completedCount = Object.values(checked).filter(Boolean).length
  const totalCount = APP_PRACTICES.length
  const progressPct = Math.round((completedCount / totalCount) * 100)

  const toggleItem = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const encouragement =
    completedCount === totalCount
      ? 'Hoy elegiste cuidarte en cada momento.'
      : completedCount >= 2
      ? 'Hoy elegiste cuidarte.'
      : completedCount === 1
      ? 'Cada pequeño momento cuenta.'
      : 'Hoy puedes empezar de nuevo.'

  return (
    <section
      id="habitos"
      aria-labelledby="habitos-title"
      className="relative overflow-hidden bg-[#EFE8DC] py-20 text-[#0F2D23] sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[.95fr_1.05fr] lg:gap-20">
          {/* Izquierda: Mockup interactivo con lo que existe en Balaria */}
          <div className="mx-auto w-full max-w-[390px] lg:mx-0">
            <div className="rounded-[36px] border-[6px] border-[#0F2D23] bg-[#F6F3EA] p-5 shadow-[0_28px_60px_rgba(15,45,35,0.14)] sm:p-6">
              {/* Tarjeta oscura de progreso diario */}
              <div className="balaria-dark rounded-[26px] bg-[#0F2D23] p-5 text-[#F6F3EA]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#DDE8DE]">{encouragement}</p>
                    <p className="balaria-tabular mt-1 font-display text-4xl font-normal leading-none">
                      {completedCount}/{totalCount}
                    </p>
                  </div>
                  <div className="relative h-14 w-14 shrink-0">
                    <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90" aria-hidden="true">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        stroke="rgba(246,243,234,0.18)"
                        strokeWidth="2.8"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        stroke="#E7D7C6"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeDasharray={`${progressPct} 100`}
                      />
                    </svg>
                    <span className="balaria-tabular absolute inset-0 flex items-center justify-center text-[11px] font-medium text-[#F6F3EA]">
                      {progressPct}%
                    </span>
                  </div>
                </div>

                {/* Ritmo de la semana */}
                <div className="mt-5 grid grid-cols-7 gap-1.5 border-t border-[#DDE8DE]/15 pt-4 text-center">
                  {WEEK_DAYS.map((d, i) => (
                    <div key={`${d.day}-${i}`} className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] text-[#C8D8CA]">{d.day}</span>
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-medium ${
                          d.isToday
                            ? 'bg-[#E7D7C6] text-[#0F2D23]'
                            : d.active
                            ? 'bg-[#7EA681]/30 text-[#F6F3EA]'
                            : 'bg-white/8 text-[#C8D8CA]'
                        }`}
                      >
                        {d.active ? <BalariaIcon name="confirmar" size={12} /> : '·'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lista interactiva de funciones reales de la app */}
              <div className="mt-4 space-y-2">
                {APP_PRACTICES.map((item) => {
                  const done = !!checked[item.id]
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-pressed={done}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors duration-200 ${
                        done
                          ? 'border-[#0F2D23]/20 bg-[#DDE8DE]'
                          : 'border-[#0F2D23]/12 bg-[#FFFFFF]/80 hover:border-[#0F2D23]/30'
                      }`}
                    >
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                          done ? 'bg-[#0F2D23] text-[#F6F3EA]' : 'bg-[#EFE8DC] text-[#0F2D23]'
                        }`}
                      >
                        <BalariaIcon name={done ? 'confirmar' : item.icon} size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[#0F2D23]">
                          {item.name}
                        </span>
                        <span className="block truncate text-xs text-[#284036]">
                          {item.detail}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-[#0F2D23]">
                        {done ? 'Listo' : 'Probar'}
                      </span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-4 text-center text-xs text-[#284036]">
                Toca cada momento para probar cómo se ve tu práctica dentro de Balaria.
              </p>
            </div>
          </div>

          {/* Derecha: Narrativa de práctica cotidiana */}
          <div>
            <h2 id="habitos-title" className="app-heading text-[#0F2D23]">
              Cada pequeño momento <em className="italic">cuenta.</em>
            </h2>
            <p className="app-lead mt-5 text-[#284036]">
              Aquí no hay rachas que te castigan ni notificaciones que exigen perfección. Balaria reúne tu check-in diario, guías de lectura, respiración, audios, tus productos y novedades en un solo lugar sereno.
            </p>

            {/* Principios editoriales en filetes */}
            <div className="mt-10 divide-y divide-[#0F2D23]/15 border-y border-[#0F2D23]/15">
              <div className="grid gap-2 py-6 sm:grid-cols-[160px_1fr] sm:gap-6">
                <h3 className="font-display text-2xl font-normal text-[#0F2D23]">Check-in</h3>
                <p className="text-sm leading-7 text-[#284036]">
                  Empieza contando cómo te sientes hoy y recibe una guía de lectura ajustada a tu momento del día.
                </p>
              </div>
              <div className="grid gap-2 py-6 sm:grid-cols-[160px_1fr] sm:gap-6">
                <h3 className="font-display text-2xl font-normal text-[#0F2D23]">Experiencias</h3>
                <p className="text-sm leading-7 text-[#284036]">
                  Alterna entre respiración guiada y audios breves pensados para acompañar tus productos Natuaroma.
                </p>
              </div>
              <div className="grid gap-2 py-6 sm:grid-cols-[160px_1fr] sm:gap-6">
                <h3 className="font-display text-2xl font-normal text-[#0F2D23]">Regreso</h3>
                <p className="text-sm leading-7 text-[#284036]">
                  Si pasan unos días sin entrar, no empiezas desde cero con culpa: hoy puedes volver a tu ritmo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
