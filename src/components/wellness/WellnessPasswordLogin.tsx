'use client'

import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { BalariaIcon } from '@/components/balaria/BalariaIcon'

interface Props {
  next: string
  email?: string
  welcome?: boolean
  src?: string
}

export function WellnessPasswordLogin({ next, email = '', welcome = false, src = '' }: Props) {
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
    const { data: signInData, error: authError } = await supabase.auth.signInWithPassword({ email: emailVal, password })

    if (authError) {
      setError('Correo o contraseña incorrectos.')
      setLoading(false)
      return
    }

    const meta = (signInData.user?.user_metadata || {}) as Record<string, unknown>
    const metaQr = typeof meta.balaria_acceso_src === 'string' && meta.balaria_acceso_src === 'qr'
    const isQr = src === 'qr' || /[?&]src=qr(?:&|$)/.test(next) || metaQr
    const { data: estado, error: rpcError } = await (supabase as unknown as SupabaseClient).rpc('balaria_resolver_acceso', {
      src: isQr ? 'qr' : null,
    })

    if (!rpcError && typeof estado === 'string' && estado !== 'activo') {
      window.location.href = isQr ? '/wellness/acceso?src=qr' : '/wellness/acceso'
      return
    }

    // Hard navigation — garantiza que el servidor lea la nueva sesion desde las cookies
    // Evita race conditions de router.push + router.refresh simultaneos
    // Solo permitir rutas internas para evitar open redirect
    const safePath = next.startsWith('/') && !next.startsWith('//') ? next : '/wellness'
    window.location.href = safePath
  }

  return (
    <div className="bg-[#16382C] rounded-3xl border border-[#DDE8DE]/18 p-8 space-y-5">
      {welcome && (
        <div className="bg-[#E7D7C6]/15 border border-[#E7D7C6]/35 rounded-2xl p-4 text-center space-y-1">
          <p className="text-[#E7D7C6] font-semibold text-sm">Cuenta creada exitosamente</p>
          <p className="text-[#DDE8DE] text-xs">Ingresa con tu correo y la contraseña que acabas de crear.</p>
        </div>
      )}

      <div className="space-y-1">
        <h2 className="text-[#F6F3EA] font-semibold text-base">Ingresa a tu espacio</h2>
        <p className="text-[#DDE8DE] text-sm">
          Usa el correo y la contraseña que configuraste.
        </p>
      </div>

      {error && (
        <div className="bg-[#601410]/70 border border-[#F2B8B5]/40 text-[#F6F3EA] rounded-2xl p-3 text-sm text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="wellness-login-email" className="block text-sm font-medium text-[#DDE8DE] mb-2">
            Correo electrónico
          </label>
          <input
            id="wellness-login-email"
            type="email"
            name="email"
            required
            defaultValue={email}
            placeholder="tu@correo.com"
            className="w-full px-4 py-3 bg-[#0F2D23] border border-[#DDE8DE]/28 rounded-2xl text-[#F6F3EA] placeholder:text-[#A9C2AD] focus:outline-none focus:border-[#E7D7C6] focus:ring-2 focus:ring-[#E7D7C6]/30 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="wellness-login-password" className="block text-sm font-medium text-[#DDE8DE] mb-2">
            Contraseña
          </label>
          <div className="relative">
            <input
              id="wellness-login-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              placeholder="Tu contraseña"
              className="w-full px-4 py-3 pr-12 bg-[#0F2D23] border border-[#DDE8DE]/28 rounded-2xl text-[#F6F3EA] placeholder:text-[#A9C2AD] focus:outline-none focus:border-[#E7D7C6] focus:ring-2 focus:ring-[#E7D7C6]/30 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#DDE8DE] hover:text-[#F6F3EA] transition-colors p-1"
            >
              <BalariaIcon name={showPassword ? 'ojoCerrado' : 'ojo'} size={20} />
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

      <p className="border-t border-[#DDE8DE]/12 pt-4 text-center text-[12px] leading-relaxed text-[#C8D8CA]" style={{ fontFamily: 'var(--font-balaria-body), Inter, sans-serif' }}>
        Balaria · versión alfa 0.1. Esta aplicación está en proceso experimental: puede presentar fallos e irá cambiando con el tiempo.
      </p>
    </div>
  )
}
