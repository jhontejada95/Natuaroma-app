'use client'

import { useState } from 'react'
import Image from 'next/image'
import { BalariaIcon, type BalariaIconName } from '@/components/balaria/BalariaIcon'

interface RitualMoment {
  id: 'manana' | 'pausa' | 'noche'
  time: string
  label: string
  headline: string
  headlineItalic: string
  copy: string
  aromaNote: string
  duration: string
  gesture: string
  icon: BalariaIconName
  pattern: string
  isDark: boolean
  surfaceClass: string
  borderClass: string
  inkClass: string
  mutedClass: string
  accentBgClass: string
  accentInkClass: string
  phoneBgClass: string
  phoneCardClass: string
  patternOpacityClass: string
}

const MOMENTS: RitualMoment[] = [
  {
    id: 'manana',
    time: '07:15',
    label: 'Mañana',
    headline: 'Un aroma,',
    headlineItalic: 'un instante para ti.',
    copy: 'Antes de abrir correos o mensajes, preparas tu espacio en calma. Tres respiraciones lentas y una intención sencilla bastan para empezar el día a tu ritmo.',
    aromaNote: 'Cítrico o herbal en difusor',
    duration: '3 minutos',
    gesture: 'Abrir ventana · Inhalar hondo',
    icon: 'amanecer',
    pattern: '/balaria/patrones/estratos.svg',
    isDark: false,
    surfaceClass: 'bg-[#F0E6D8]',
    borderClass: 'border-[#0F2D23]/15',
    inkClass: 'text-[#0F2D23]',
    mutedClass: 'text-[#284036]',
    accentBgClass: 'bg-[#0F2D23]',
    accentInkClass: 'text-[#F6F3EA]',
    phoneBgClass: 'bg-[#F6F3EA]',
    phoneCardClass: 'bg-[#E7D7C6]/55 border-[#0F2D23]/12',
    patternOpacityClass: 'opacity-[0.14]',
  },
  {
    id: 'pausa',
    time: '15:30',
    label: 'Pausa',
    headline: 'Respira',
    headlineItalic: 'a tu ritmo.',
    copy: 'A mitad de la jornada, cuando todo acelera, puedes hacer dos minutos de pausa guiada para volver a tu ritmo.',
    aromaNote: 'Roll-on botánico en muñecas',
    duration: '2 minutos',
    gesture: 'Soltar hombros · Exhalar largo',
    icon: 'respirar',
    pattern: '/balaria/patrones/fluidez.svg',
    isDark: false,
    surfaceClass: 'bg-[#DDE8DE]',
    borderClass: 'border-[#0F2D23]/15',
    inkClass: 'text-[#0F2D23]',
    mutedClass: 'text-[#233C32]',
    accentBgClass: 'bg-[#0F2D23]',
    accentInkClass: 'text-[#F6F3EA]',
    phoneBgClass: 'bg-[#F6F3EA]',
    phoneCardClass: 'bg-[#DDE8DE]/75 border-[#0F2D23]/12',
    patternOpacityClass: 'opacity-[0.26]',
  },
  {
    id: 'noche',
    time: '21:00',
    label: 'Noche',
    headline: 'Dale al día',
    headlineItalic: 'un cierre tranquilo.',
    copy: 'Bajar las luces, elegir un aroma y dejar el teléfono a un lado. Un cierre cálido para marcar el final de la jornada.',
    aromaNote: 'Vela aromática · Lavanda y madera',
    duration: '6 minutos',
    gesture: 'Luz tenue · Guardar tres gratitudes',
    icon: 'sueno',
    pattern: '/balaria/patrones/petalos.svg',
    isDark: true,
    surfaceClass: 'bg-[#0F2D23]',
    borderClass: 'border-[#DDE8DE]/18',
    inkClass: 'text-[#F6F3EA]',
    mutedClass: 'text-[#DDE8DE]',
    accentBgClass: 'bg-[#E7D7C6]',
    accentInkClass: 'text-[#0F2D23]',
    phoneBgClass: 'bg-[#16392D]',
    phoneCardClass: 'bg-[#0B221A]/85 border-[#DDE8DE]/18',
    patternOpacityClass: 'opacity-[0.14]',
  },
]

export function BalariaRitualMoments() {
  const [activeIndex, setActiveIndex] = useState(0)
  const current = MOMENTS[activeIndex]

  return (
    <section
      id="ritual"
      aria-labelledby="ritual-title"
      className={`balaria-grain relative overflow-hidden py-20 transition-colors duration-500 sm:py-28 lg:py-36 ${current.surfaceClass} ${current.inkClass} ${current.isDark ? 'balaria-dark' : ''}`}
    >
      {/* Patrón vivo del brandbook como atmósfera editorial */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-full max-w-2xl overflow-hidden transition-opacity duration-500 ${current.patternOpacityClass}`}
      >
        <Image
          src={current.pattern}
          alt=""
          fill
          loading="lazy"
          sizes="(max-width: 768px) 100vw, 672px"
          className="balaria-ambient-drift object-cover"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
        {/* Encabezado editorial y selector de 3 momentos */}
        <div className="flex flex-col justify-between gap-8 border-b pb-10 lg:flex-row lg:items-end lg:pb-12 border-current/15">
          <div className="max-w-2xl">
            <h2 id="ritual-title" className="app-heading">
              Un ritual en tres momentos <em className="italic">que sigue tu luz.</em>
            </h2>
            <p className={`app-lead mt-5 ${current.mutedClass}`}>
              Sin horarios rígidos ni listas interminables. Balaria acompaña el ritmo natural de tu día con pausas breves que se adaptan a cómo te sientes hoy.
            </p>
          </div>

          {/* Riel selector de momentos (inspirado en NUBARIA "Un día según la luz") */}
          <div
            role="tablist"
            aria-label="Momentos del día en Balaria"
            className="flex flex-wrap items-center gap-2 sm:gap-3"
          >
            {MOMENTS.map((moment, idx) => {
              const selected = idx === activeIndex
              return (
                <button
                  key={moment.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`ritual-panel-${moment.id}`}
                  id={`ritual-tab-${moment.id}`}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); const next = (idx + (event.key === 'ArrowRight' ? 1 : -1) + MOMENTS.length) % MOMENTS.length; setActiveIndex(next); document.getElementById(`ritual-tab-${MOMENTS[next].id}`)?.focus() } }}
                  className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] ${
                    selected
                      ? `${current.accentBgClass} ${current.accentInkClass} border-transparent`
                      : `border-current/25 bg-transparent hover:border-current/55 ${current.inkClass}`
                  }`}
                >
                  <BalariaIcon name={moment.icon} size={16} />
                  <span>{moment.label}</span>
                  <span className="balaria-tabular text-xs opacity-80">{moment.time}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Escenario editorial activo */}
        <div
          id={`ritual-panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`ritual-tab-${current.id}`}
          className="mt-12 grid items-center gap-12 lg:mt-16 lg:grid-cols-[1.08fr_.92fr] lg:gap-16"
        >
          {/* Columna narrativa y cifra editorial de hora */}
          <div>
            <div className="flex items-baseline gap-5">
              <span className="balaria-tabular font-display text-[clamp(4.2rem,9.5vw,7.5rem)] font-normal leading-[0.86] tracking-[-0.04em]">
                {current.time}
              </span>
              <span className={`text-sm font-medium tracking-[0.12em] ${current.mutedClass}`}>
                {current.label}
              </span>
            </div>

            <h3 className="mt-8 font-display text-[clamp(2.1rem,4vw,3.3rem)] font-normal leading-[1.08] tracking-[-0.02em]">
              {current.headline}{' '}
              <em className="italic">{current.headlineItalic}</em>
            </h3>

            <p className={`mt-5 max-w-[52ch] text-base leading-[1.75] sm:text-lg ${current.mutedClass}`}>
              {current.copy}
            </p>
            <a href={`/app?experiencia=${current.id === 'manana' ? 'aromas' : current.id === 'pausa' ? 'respirar' : 'descanso'}#biblioteca`} className={`mt-6 inline-flex min-h-11 items-center rounded-full px-6 py-3 text-sm font-semibold ${current.accentBgClass} ${current.accentInkClass}`}>{current.id === 'manana' ? 'Explorar aromas para tu espacio' : current.id === 'pausa' ? 'Iniciar respiración guiada' : 'Explorar cierre tranquilo'} <span aria-hidden="true" className="ml-3">↗</span></a>

            {/* Ficha sensorial minimalista en filetes */}
            <dl className={`mt-10 grid gap-6 border-t pt-7 sm:grid-cols-3 ${current.borderClass}`}>
              <div>
                <dt className={`text-xs font-medium tracking-[0.08em] ${current.mutedClass}`}>
                  Aroma sugerido
                </dt>
                <dd className="mt-1.5 text-sm font-medium">{current.aromaNote}</dd>
              </div>
              <div>
                <dt className={`text-xs font-medium tracking-[0.08em] ${current.mutedClass}`}>
                  Duración
                </dt>
                <dd className="balaria-tabular mt-1.5 text-sm font-medium">{current.duration}</dd>
              </div>
              <div>
                <dt className={`text-xs font-medium tracking-[0.08em] ${current.mutedClass}`}>
                  Gesto
                </dt>
                <dd className="mt-1.5 text-sm font-medium">{current.gesture}</dd>
              </div>
            </dl>
          </div>

          {/* Pantalla ilustrativa fiel del reproductor de ritual en Balaria */}
          <div className="mx-auto w-full max-w-[360px] lg:ml-auto lg:mr-0">
            <div
              className={`relative overflow-hidden rounded-[36px] border-[6px] p-5 shadow-[0_28px_60px_rgba(15,45,35,0.18)] transition-colors duration-500 ${
                current.isDark
                  ? 'border-[#071A14] bg-[#133529]'
                  : 'border-[#0F2D23] bg-[#F6F3EA]'
              }`}
            >
              {/* Barra de estado realista */}
              <div className="flex items-center justify-between text-[11px] font-medium opacity-85">
                <span className="balaria-tabular">{current.time}</span>
                <span className="h-1.5 w-14 rounded-full bg-current/20" aria-hidden="true" />
                <span>Balaria</span>
              </div>

              {/* Arte biomórfico enmarcado del momento */}
              <div className="relative mt-5 h-36 overflow-hidden rounded-[22px]">
                <Image
                  src={current.pattern}
                  alt=""
                  aria-hidden="true"
                  fill
                  loading="lazy"
                  sizes="320px"
                  className="object-cover"
                />
                <div
                  className={`absolute inset-0 ${
                    current.isDark
                      ? 'bg-gradient-to-t from-[#0F2D23]/90 via-[#0F2D23]/25 to-transparent'
                      : 'bg-gradient-to-t from-[#0F2D23]/70 via-transparent to-transparent'
                  }`}
                />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-[#F6F3EA]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2D23] px-3 py-1 text-xs font-medium text-[#F6F3EA]">
                    <BalariaIcon name={current.icon} size={14} />
                    {current.label} · {current.duration}
                  </span>
                  <a href={`/app?experiencia=${current.id === 'manana' ? 'aromas' : current.id === 'pausa' ? 'respirar' : 'descanso'}#biblioteca`} aria-label={`Abrir guía de ${current.label}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F6F3EA] text-[#0F2D23] shadow-sm">
                    <BalariaIcon name="reproducir" size={14} />
                  </a>
                </div>
              </div>

              {/* Contenido del ritual en la app */}
              <div className="mt-5">
                <p className={`text-xs font-medium ${current.mutedClass}`}>Ritual sugerido para hoy</p>
                <p className="mt-1 font-display text-[1.65rem] leading-[1.12]">
                  {current.headline} <em className="italic">{current.headlineItalic}</em>
                </p>
              </div>

              {/* Tarjeta de acompañamiento */}
              <div className={`mt-4 rounded-2xl border p-4 ${current.phoneCardClass}`}>
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${current.accentBgClass} ${current.accentInkClass}`}
                  >
                    <BalariaIcon name="difusor" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{current.aromaNote}</p>
                    <p className={`truncate text-[11px] ${current.mutedClass}`}>{current.gesture}</p>
                  </div>
                </div>

                {/* Barra de calma */}
                <div className="mt-4 flex items-center gap-2.5" aria-hidden="true">
                  <span className="balaria-tabular text-[10px] opacity-80">0:00</span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-current/15">
                    <div
                      className={`h-full rounded-full transition-transform duration-500 ${current.accentBgClass}`}
                      style={{
                        width: '100%',
                        transform: `scaleX(${activeIndex === 0 ? 0.36 : activeIndex === 1 ? 0.58 : 0.78})`,
                        transformOrigin: 'left center',
                      }}
                    />
                  </div>
                  <span className="balaria-tabular text-[10px] opacity-80">{current.duration}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
