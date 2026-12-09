'use client'

import { useRef, useState } from 'react'
import { BalariaIcon } from './BalariaIcon'

export type Experience = {
  id: string
  title: string
  slug: string
  duration: number
  phases: { at: number; text: string }[]
}

const clock = (seconds: number) =>
  `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.floor(Math.max(0, seconds) % 60)).padStart(2, '0')}`

export function BalariaExperiencePlayer({ experience }: { experience: Experience }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(experience.duration)
  const [error, setError] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [complete, setComplete] = useState(false)

  const seekTo = (nextSeconds: number) => {
    const clamped = Math.max(0, Math.min(duration, nextSeconds))
    setElapsed(clamped)
    setComplete(clamped >= duration)
    if (audio.current) {
      audio.current.currentTime = clamped
    }
  }

  const toggle = async () => {
    if (playing) {
      audio.current?.pause()
      setPlaying(false)
      return
    }
    if (complete) {
      setElapsed(0)
      setComplete(false)
      if (audio.current) audio.current.currentTime = 0
    }
    const player = audio.current
    if (!player) return
    try {
      await player.play()
      setError(false)
    } catch {
      setError(true)
      setPlaying(false)
    }
  }

  return (
    <div className="balaria-landing-player balaria-dark relative overflow-hidden rounded-[32px] bg-[#09251B] p-6 text-[#F6F3EA] shadow-[0_24px_60px_rgba(9,37,27,0.22)] sm:p-8">
      <audio
        key={experience.slug}
        ref={audio}
        preload="metadata"
        src={`/audio/${experience.slug}.mp3`}
        onLoadedMetadata={(event) => {
          const seconds = event.currentTarget.duration
          if (Number.isFinite(seconds) && seconds > 0) setDuration(seconds)
        }}
        onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setElapsed(audio.current?.duration || duration)
          setPlaying(false)
          setComplete(true)
        }}
        onError={() => {
          setError(true)
          setPlaying(false)
        }}
      />

      {/* Barra superior estilo reproductor de la app */}
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full border border-[#385747] px-3 py-1.5 text-xs text-[#BFD0C2]">
          Audio guiado
        </span>
        <span className="rounded-full border border-[#385747] px-3 py-1.5 text-xs text-[#F6F3EA]">
          Audífonos
        </span>
      </div>

      {/* Escenario central inmersivo */}
      <div className="mt-6 flex flex-col items-center text-center">
        <h3 className="font-display text-[clamp(1.75rem,3.6vw,2.25rem)] font-normal leading-tight text-[#F6F3EA]">
          {experience.title}
        </h3>

        <div
          className={`balaria-landing-orb is-audio-mode my-10 ${playing ? 'is-playing' : ''}`}
          role="progressbar"
          aria-label={`Progreso de ${experience.title}`}
          aria-valuemin={0}
          aria-valuemax={Math.ceil(duration)}
          aria-valuenow={Math.floor(elapsed)}
          aria-valuetext={`${clock(elapsed)} de ${clock(duration)}`}
        >
          <BalariaIcon name="sonido" size={38} />
          <span className="font-display text-2xl leading-none text-[#F6F3EA]">
            {complete ? 'Gracias' : playing ? 'Escuchando' : elapsed > 0 ? 'En pausa' : 'Listo'}
          </span>
        </div>

        <p className="mt-2 text-xs tracking-[0.04em] text-[#D6E0D1]">
          {error ? 'No se pudo cargar el audio. Inténtalo de nuevo.' : 'Escucha con audífonos, a tu ritmo'}
        </p>
      </div>

      {/* Dock inferior estilo app: barra deslizable + controles */}
      <div className="mt-6 space-y-3">
        <div>
          <input
            type="range"
            min={0}
            max={duration > 0 ? duration : 1}
            step={0.1}
            value={Math.min(duration, elapsed)}
            onChange={(event) => seekTo(Number(event.target.value))}
            aria-label={`Progreso de ${experience.title}`}
            className="balaria-landing-range w-full cursor-pointer"
          />
          <div className="balaria-tabular mt-1 flex items-center justify-between text-xs text-[#C9D9C6]">
            <span>{clock(elapsed)}</span>
            <span>{clock(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => seekTo(elapsed - 15)}
            aria-label="Retroceder 15 segundos"
            className="inline-flex min-h-12 min-w-13 items-center justify-center rounded-full text-xs font-semibold text-[#F6F3EA] transition-colors hover:bg-white/10"
          >
            ↶ 15
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'Pausar audio' : complete ? 'Repetir audio' : 'Reproducir audio'}
            className="inline-flex h-15 w-15 items-center justify-center rounded-full bg-[#E7D7C6] text-[#09251B] shadow-lg transition-transform hover:scale-[1.04] active:scale-[0.97]"
          >
            <BalariaIcon name={playing ? 'pausa' : 'reproducir'} size={26} />
          </button>
          <button
            type="button"
            onClick={() => seekTo(elapsed + 15)}
            aria-label="Adelantar 15 segundos"
            className="inline-flex min-h-12 min-w-13 items-center justify-center rounded-full text-xs font-semibold text-[#F6F3EA] transition-colors hover:bg-white/10"
          >
            15 ↷
          </button>
        </div>
      </div>
    </div>
  )
}
