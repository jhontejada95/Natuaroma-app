'use client'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

const SIGNUP_GUARD_KEY = 'balaria_signup_guard_v1'
const WINDOW_MS = 10 * 60 * 1000
const MAX_ATTEMPTS_IN_WINDOW = 3
const SHORT_COOLDOWN_MS = 30 * 1000
const EXTENDED_COOLDOWN_MS = 120 * 1000

interface SignupGuardState {
  attempts: number[]
  blockedUntil: number
}

function readSignupGuard(): SignupGuardState {
  try {
    const raw = window.localStorage.getItem(SIGNUP_GUARD_KEY)
    if (!raw) return { attempts: [], blockedUntil: 0 }
    const parsed = JSON.parse(raw) as Partial<SignupGuardState>
    const now = Date.now()
    const attempts = Array.isArray(parsed.attempts)
      ? parsed.attempts.filter((ts): ts is number => typeof ts === 'number' && now - ts < WINDOW_MS)
      : []
    const blockedUntil = typeof parsed.blockedUntil === 'number' && parsed.blockedUntil > now ? parsed.blockedUntil : 0
    return { attempts, blockedUntil }
  } catch {
    return { attempts: [], blockedUntil: 0 }
  }
}

function writeSignupGuard(state: SignupGuardState): void {
  try {
    window.localStorage.setItem(SIGNUP_GUARD_KEY, JSON.stringify(state))
  } catch {
    // Sin acceso a localStorage (navegación privada estricta)
  }
}

export default function WellnessSignupPage() {
  const params = useSearchParams()
  const product = params.get('producto') || ''
  const isQr = params.get('src') === 'qr' || Boolean(product)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [cooldownSeconds, setCooldownSeconds] = useState(0)

  useEffect(() => {
    const sync = () => {
      const { blockedUntil } = readSignupGuard()
      const left = Math.max(0, Math.ceil((blockedUntil - Date.now()) / 1000))
      setCooldownSeconds(left)
    }
    sync()
    const timer = window.setInterval(sync, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!submitted) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [submitted])

  function applyCooldown(durationMs: number) {
    const current = readSignupGuard()
    const now = Date.now()
    const attempts = [...current.attempts.filter((ts) => now - ts < WINDOW_MS), now]
    const extraMs = attempts.length >= MAX_ATTEMPTS_IN_WINDOW ? Math.max(durationMs, EXTENDED_COOLDOWN_MS) : durationMs
    const blockedUntil = now + extraMs
    writeSignupGuard({ attempts, blockedUntil })
    setCooldownSeconds(Math.ceil(extraMs / 1000))
  }

  async function signup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return

    const current = readSignupGuard()
    const remaining = Math.max(0, Math.ceil((current.blockedUntil - Date.now()) / 1000))
    if (remaining > 0) {
      setCooldownSeconds(remaining)
      setMessage(`Por seguridad, espera ${remaining} segundos antes de volver a intentarlo.`)
      return
    }

    setBusy(true)
    setMessage('')
    setSubmitted(false)
    const data = new FormData(e.currentTarget)
    const firstName = String(data.get('first_name') || '').trim().slice(0, 60)
    const lastName = String(data.get('last_name') || '').trim().slice(0, 60)
    const email = String(data.get('email') || '').trim().toLowerCase()
    const password = String(data.get('password') || '')

    if (!firstName || !lastName) {
      setMessage('Ingresa tu nombre y apellido para crear tu cuenta.')
      setBusy(false)
      return
    }

    const fullName = `${firstName} ${lastName}`.trim()
    const next = product
      ? '/wellness/producto/' + encodeURIComponent(product) + '?src=qr'
      : '/wellness/bienvenida'
    const confirmRedirectPath = product
      ? '/wellness/login?src=qr&next=' + encodeURIComponent('/wellness/producto/' + product + '?src=qr')
      : isQr
        ? '/wellness/login?src=qr'
        : '/wellness/login'
    const supabase = createClient()
    const { data: result, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          full_name: fullName,
          balaria_onboarded: false,
          balaria_acceso_src: isQr ? 'qr' : '',
        },
        emailRedirectTo: location.origin + confirmRedirectPath,
      },
    })

    if (error) {
      const isRateLimited = error.status === 429 || /rate limit|too many/i.test(error.message || '')
      applyCooldown(isRateLimited ? EXTENDED_COOLDOWN_MS : SHORT_COOLDOWN_MS)
      setMessage(
        isRateLimited
          ? 'Has hecho varios intentos seguidos. Espera un momento antes de volver a intentarlo.'
          : 'No pudimos crear la cuenta. Revisa tus datos e intenta nuevamente en unos segundos.'
      )
      setBusy(false)
      return
    }

    applyCooldown(SHORT_COOLDOWN_MS)

    if (result.session) {
      const { data: estado, error: rpcError } = await (supabase as unknown as SupabaseClient).rpc('balaria_resolver_acceso', {
        src: isQr ? 'qr' : null,
      })
      if (!rpcError && typeof estado === 'string' && estado !== 'activo') {
        location.assign(isQr ? '/wellness/acceso?src=qr' : '/wellness/acceso')
        return
      }
      location.assign(next)
      return
    }

    setSubmitted(true)
    setMessage(
      isQr
        ? 'Revisa tu correo para confirmar tu cuenta. Al ingresar en Balaria tu acceso quedará activo.'
        : 'Revisa tu correo para confirmar tu cuenta. Al ingresar en Balaria verificaremos tu compra en Natuaroma o dejaremos tu solicitud en revisión.'
    )
    setBusy(false)
  }

  const loginHref = product
    ? '/wellness/login?next=' + encodeURIComponent('/wellness/producto/' + product + '?src=qr') + '&src=qr'
    : isQr
      ? '/wellness/login?src=qr'
      : '/wellness/login'

  const submitLabel = busy
    ? 'Creando cuenta…'
    : cooldownSeconds > 0
      ? `Espera ${cooldownSeconds} s para intentar de nuevo`
      : 'Crear mi cuenta'

  return (
    <div className="wellness-page">
      <div className="wellness-title">
        <p className="wellness-eyebrow">
          {isQr ? 'Acceso desde punto de venta' : 'Acceso exclusivo para compradores'}
        </p>
        <h1>Crea tu espacio Balaria</h1>
        <p>
          {isQr
            ? 'Por tu compra en Natuaroma tienes acceso a nuestra app. Crea tu cuenta y confirma tu correo para activar tu ingreso.'
            : 'Usa el mismo correo con el que compraste en Natuaroma para activar tu cuenta al confirmar tu correo. Si todavía no tienes un pedido con ese correo, tu solicitud quedará en revisión.'}
        </p>
      </div>
      <form className="wellness-form wellness-card" onSubmit={signup}>
        <label>Nombre<input name="first_name" type="text" required maxLength={60} autoComplete="given-name" placeholder="Tu nombre" /></label>
        <label>Apellido<input name="last_name" type="text" required maxLength={60} autoComplete="family-name" placeholder="Tu apellido" /></label>
        <label>Correo electrónico<input name="email" type="email" required autoComplete="email" placeholder="tu@correo.com" /></label>
        <label>Contraseña<input name="password" type="password" minLength={8} required autoComplete="new-password" placeholder="Mínimo 8 caracteres" /></label>
        <label className="wellness-consent">
          <input type="checkbox" required />
          <span>
            Autorizo el tratamiento de mis datos personales según la{' '}
            <Link href="/wellness/privacidad" className="underline underline-offset-4">política de privacidad (Ley 1581)</Link>.
          </span>
        </label>
        <button type="submit" className="wellness-button" disabled={busy || cooldownSeconds > 0}>
          {submitLabel}
        </button>
        <p className="wellness-access-wait-note">
          {cooldownSeconds > 0
            ? `Por seguridad limitamos los intentos seguidos. Podrás volver a enviar en ${cooldownSeconds} segundos.`
            : 'El enlace de confirmación llegará a tu correo y te llevará al inicio de sesión de Balaria.'}
        </p>
      </form>
      {message && !submitted && (
        <p role="alert" className="wellness-delete-message">{message}</p>
      )}
      {submitted && typeof document !== 'undefined' && createPortal(
        <div
          className="wellness-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signup-success-title"
        >
          <div className="wellness-modal-card wellness-signup-modal">
            <div className="wellness-check-badge" aria-hidden="true">
              <svg viewBox="0 0 52 52" width="52" height="52" fill="none">
                <circle className="wellness-check-circle" cx="26" cy="26" r="23" stroke="currentColor" strokeWidth="2.4" />
                <path className="wellness-check-mark" d="M16 27l7 7 14-15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 id="signup-success-title">Revisa tu correo</h2>
            <p>{message}</p>
            <div className="wellness-modal-actions">
              <Link className="wellness-button" href={loginHref}>Regresar al login</Link>
            </div>
          </div>
        </div>,
        document.querySelector('.wellness-root') ?? document.body
      )}
      <Link className="wellness-button wellness-button-secondary" href={loginHref}>Ya tengo cuenta</Link>
    </div>
  )
}
