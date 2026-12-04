'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff } from 'lucide-react'

interface Props {
  next: string
  email?: string
  welcome?: boolean
}

export function WellnessPasswordLogin({ next, email = '', welcome = false }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (loading) return  // guard extra contra doble envio
    setLoading(true)
    setError('')

    const form = e.currentTarget
    const emailVal = (form.elements.namedItem('email') as HTMLInputElement).value.trim().toLowerCase()
    const password = (form.elements.namedItem('password') as HTMLInputElement).value

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email: emailVal, password })

    if (authError) {
      setError('Correo o contrasena incorrectos.')
      setLoading(false)
      return
    }

    // Hard navigation — garantiza que el servidor lea la nueva sesion desde las cookies
    // Evita race conditions de router.push + router.refresh simultaneos
    // Solo permitir rutas internas para evitar open redirect
    const safePath = next.startsWith('/') && !next.startsWith('//') ? next : '/wellness'
    window.location.href = safePath
  }

  return (
    <div className="bg-white/5 rounded-2xl border border-white/10 p-8 space-y-5">
      {welcome && (
        <div className="bg-accent/15 border border-accent/30 rounded-xl p-4 text-center space-y-1">
          <p className="text-accent font-semibold text-sm">Cuenta creada exitosamente</p>
          <p className="text-surface/60 text-xs">Ingresa con tu correo y la contrasena que acabas de crear.</p>
        </div>
      )}

      <div className="space-y-1">
        <h2 className="text-[#F6F3EA] font-semibold text-base">Ingresa a tu espacio</h2>
        <p className="text-[#DDE8DE]/80 text-sm">
          Usa el correo y la contraseña que configuraste.
        </p>
      </div>

      {error && (
        <div className="bg-error/20 border border-error/30 text-surface rounded-xl p-3 text-sm text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#DDE8DE] mb-2">
            Correo electrónico
          </label>
          <input
            type="email"
            name="email"
            required
            defaultValue={email}
            placeholder="tu@correo.com"
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-[#F6F3EA] placeholder:text-[#DDE8DE]/40 focus:outline-none focus:border-[#E7D7C6] focus:ring-2 focus:ring-[#E7D7C6]/25 transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#DDE8DE] mb-2">
            Contraseña
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              placeholder="Tu contraseña"
              className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-2xl text-[#F6F3EA] placeholder:text-[#DDE8DE]/40 focus:outline-none focus:border-[#E7D7C6] focus:ring-2 focus:ring-[#E7D7C6]/25 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#DDE8DE]/55 hover:text-[#F6F3EA] transition-colors p-1"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#E7D7C6] text-[#0F2D23] font-semibold py-3 px-6 rounded-2xl hover:bg-[#F6F3EA] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      <div className="text-center pt-1">
        <p className="text-[#DDE8DE]/65 text-xs">
          ¿Olvidaste tu contraseña?{' '}
          <a href="/wellness/activar" className="text-[#E7D7C6] hover:underline">
            Reactiva tu código
          </a>
        </p>
      </div>
    </div>
  )
}
