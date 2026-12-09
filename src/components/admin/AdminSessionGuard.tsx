'use client'

import { useEffect, useRef, useState } from 'react'

const IDLE_LIMIT_MS = 3 * 60 * 60 * 1000 // 3 horas sin actividad
const WARNING_MS = 5 * 60 * 1000 // aviso 5 minutos antes
const STORAGE_KEY = 'admin-last-activity'

/**
 * Cierra la sesión del administrador tras 3 horas sin actividad.
 * Usa la hora real (no un temporizador largo) para que también funcione si el equipo se suspende.
 * La actividad se comparte entre pestañas para que una pestaña abierta no cierre a la otra.
 */
export function AdminSessionGuard() {
  const [restante, setRestante] = useState<number | null>(null)
  const cerrando = useRef(false)

  useEffect(() => {
    const marcar = () => {
      try { localStorage.setItem(STORAGE_KEY, String(Date.now())) } catch { /* sin storage */ }
    }
    const leer = () => {
      try { return Number(localStorage.getItem(STORAGE_KEY)) || Date.now() } catch { return Date.now() }
    }
    marcar()
    let ultimoMarcado = Date.now()
    const alActividad = () => {
      const ahora = Date.now()
      if (ahora - ultimoMarcado > 5000) { ultimoMarcado = ahora; marcar() }
    }
    const eventos = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    eventos.forEach((e) => window.addEventListener(e, alActividad, { passive: true }))

    const cerrarSesion = async () => {
      if (cerrando.current) return
      cerrando.current = true
      try { await fetch('/auth/signout', { method: 'POST', redirect: 'manual' }) } catch { /* ignorar */ }
      window.location.href = '/admin/login?expirada=1'
    }

    const revisar = () => {
      const inactivo = Date.now() - leer()
      if (inactivo >= IDLE_LIMIT_MS) void cerrarSesion()
      else if (IDLE_LIMIT_MS - inactivo <= WARNING_MS) setRestante(Math.ceil((IDLE_LIMIT_MS - inactivo) / 60000))
      else setRestante(null)
    }
    const timer = window.setInterval(revisar, 30000)
    document.addEventListener('visibilitychange', revisar)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', revisar)
      eventos.forEach((e) => window.removeEventListener(e, alActividad))
    }
  }, [])

  if (restante === null) return null
  return (
    <div role="alert" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-outline-variant bg-surface p-4 shadow-lg">
      <p className="text-sm font-semibold text-primary">Tu sesión se cerrará por inactividad</p>
      <p className="mt-1 text-xs text-on-surface-variant">
        Quedan unos {restante} min. Guarda tus cambios; haz clic en cualquier parte para mantener la sesión.
      </p>
    </div>
  )
}
