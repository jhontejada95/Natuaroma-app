'use client'

import { useEffect, useRef, useState } from 'react'
import { BalariaIcon } from './BalariaIcon'

const FALLBACK_DURATION = 120
const BREATHING_GUIDE_LINES = [
  'Inhala despacio por la nariz durante 4 segundos.',
  'Sostén el aire con suavidad durante 4 segundos.',
  'Exhala largo y sin apuro durante 6 segundos.',
  'Repite el ritmo mientras el audio te acompaña, sin forzar el cuerpo.',
]

function formatTime(seconds: number) {
  const value = Math.max(0, Math.floor(seconds))
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
}

export function BalariaGuidedBreathing() {
  const audio = useRef<HTMLAudioElement>(null)
  const timer = useRef<number | null>(null)
  const lastTick = useRef(0)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(FALLBACK_DURATION)
  const [playing, setPlaying] = useState(false)
  const [fallback, setFallback] = useState(false)
  const [complete, setComplete] = useState(false)
  const [showScript, setShowScript] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => () => { if (timer.current !== null) window.clearInterval(timer.current) }, [])

  useEffect(() => {
    if (!playing || !fallback) return
    lastTick.current = performance.now()
    timer.current = window.setInterval(() => {
      const now = performance.now()
      const delta = (now - lastTick.current) / 1000
      lastTick.current = now
      setTime((current) => {
        const next = Math.min(duration, current + delta)
        if (next >= duration) {
          setPlaying(false)
          setComplete(true)
        }
        return next
      })
    }, 100)
    return () => {
      if (timer.current !== null) window.clearInterval(timer.current)
      timer.current = null
    }
  }, [playing, fallback, duration])

  const seekTo = (nextSeconds: number) => {
    const clamped = Math.max(0, Math.min(duration, nextSeconds))
    setTime(clamped)
    setComplete(clamped >= duration)
    if (audio.current && !fallback) {
      audio.current.currentTime = clamped
    }
  }

  const start = () => {
    if (playing) {
      audio.current?.pause()
      setPlaying(false)
      return
    }
    const nextTime = complete ? 0 : time
    if (complete) {
      setTime(0)
      setComplete(false)
      if (audio.current) audio.current.currentTime = 0
    }
    if (fallback) {
      setPlaying(true)
      return
    }
    const player = audio.current
    if (!player) return
    player
      .play()
      .then(() => {
        setPlaying(true)
        setMessage('')
      })
      .catch(() => {
        if (player.error) {
          setFallback(true)
          setPlaying(true)
          setTime(nextTime)
          setMessage('Audio no disponible. La guía continúa en silencio.')
        } else {
          setMessage('Toca de nuevo para iniciar el audio.')
        }
      })
  }

  const elapsed = Math.min(time, duration)
  const cycleMod = elapsed % 14
  const phaseIndex = cycleMod < 4 ? 0 : cycleMod < 8 ? 1 : 2
  const phaseLabel = ['Inhala', 'Sostén', 'Exhala'][phaseIndex]
  const phaseCountdown = Math.ceil((phaseIndex === 0 ? 4 : phaseIndex === 1 ? 8 : 14) - cycleMod)

  return (
    <div className="balaria-landing-player balaria-dark relative overflow-hidden rounded-[32px] bg-[#09251B] p-6 text-[#F6F3EA] shadow-[0_24px_60px_rgba(9,37,27,0.22)] sm:p-8">
      <audio
        ref={audio}
        preload="metadata"
        src="/audio/respiracion-guiada.mp3"
        onLoadedMetadata={(event) => {
          const length = event.currentTarget.duration
          if (Number.isFinite(length) && length > 0) setDuration(length)
        }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onEnded={() => {
          setTime(duration)
          setPlaying(false)
          setComplete(true)
        }}
        onError={() => {
          setFallback(true)
          setMessage('Audio no disponible. Puedes seguir la guía en silencio.')
        }}
      />

      {/* Barra superior estilo reproductor de la app */}
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full border border-[#385747] px-3 py-1.5 text-xs text-[#BFD0C2]">
          Respiración 4 · 4 · 6
        </span>
        <button
          type="button"
          onClick={() => setShowScript((prev) => !prev)}
          aria-expanded={showScript}
          className={`inline-flex min-h-9 items-center justify-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            showScript
              ? 'border-[#E7D7C6] bg-[#E7D7C6] text-[#09251B]'
              : 'border-[#385747] bg-transparent text-[#F6F3EA] hover:border-[#7EA681]'
          }`}
        >
          {showScript ? 'Cerrar guion' : 'Guion'}
        </button>
      </div>

      {/* Guion desplegable */}
      {showScript && (
        <aside
          role="region"
          aria-label="Guion de respiración"
          className="mt-4 rounded-[20px] border border-[#385747] bg-[#122E24] p-4 text-left text-xs leading-relaxed text-[#DDE8DE]"
        >
          <div className="mb-2 flex items-center justify-between">
            <strong className="text-[#F6F3EA]">Guion para seguir a tu ritmo</strong>
            <button
              type="button"
              onClick={() => setShowScript(false)}
              aria-label="Ocultar guion"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#385747] text-base text-[#F6F3EA]"
            >
              ×
            </button>
          </div>
          <ul className="list-disc space-y-1.5 pl-4">
            {BREATHING_GUIDE_LINES.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </aside>
      )}

      {/* Escenario central inmersivo */}
      <div className="mt-6 flex flex-col items-center text-center">
        <h3 className="font-display text-[clamp(1.75rem,3.6vw,2.25rem)] font-normal leading-tight text-[#F6F3EA]">
          Vuelve a tu respiración
        </h3>

        <div
          className={`balaria-landing-orb my-10 ${playing ? `is-playing phase-${phaseIndex}` : ''}`}
          role="progressbar"
          aria-label="Progreso de la respiración guiada"
          aria-valuemin={0}
          aria-valuemax={Math.ceil(duration)}
          aria-valuenow={Math.floor(elapsed)}
          aria-valuetext={`${formatTime(elapsed)} de ${formatTime(duration)}`}
        >
          <span className="font-display text-[1.85rem] leading-none text-[#F6F3EA]">
            {complete ? 'Gracias' : playing ? phaseLabel : elapsed > 0 ? 'En pausa' : 'Respira'}
          </span>
          <strong className="balaria-tabular text-lg font-medium text-[#C9D9C6]">
            {playing ? phaseCountdown : formatTime(duration - elapsed)}
          </strong>
        </div>

        <p className="mt-2 text-xs tracking-[0.04em] text-[#D6E0D1]">
          Inhala 4s · Sostén 4s · Exhala 6s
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
            aria-label="Progreso de audio"
            className="balaria-landing-range w-full cursor-pointer"
          />
          <div className="balaria-tabular mt-1 flex items-center justify-between text-xs text-[#C9D9C6]">
            <span>{formatTime(elapsed)}</span>
            <span>{formatTime(duration)}</span>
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
            onClick={start}
            aria-label={
              playing
                ? 'Pausar respiración guiada'
                : complete
                ? 'Repetir respiración guiada'
                : elapsed > 0
                ? 'Reanudar respiración guiada'
                : 'Iniciar respiración guiada'
            }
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

      {message && (
        <p role="status" className="mt-3 text-center text-xs text-[#DDE8DE]">
          {message}
        </p>
      )}
    </div>
  )
}
