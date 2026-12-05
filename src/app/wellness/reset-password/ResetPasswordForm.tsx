'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Eye, EyeOff } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'
import { updateWellnessPassword } from './actions'

export function ResetPasswordForm({
  error,
}: {
  error?: string
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  return (
    <div className="balaria-dark flex min-h-[calc(100svh-8rem)] items-center justify-center bg-[#0F2D23] px-6 py-12 text-[#F6F3EA]">
      <div className="w-full max-w-md space-y-8">

        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
            <Image
              src="/balaria/logos/isotipo-negativo.svg"
              alt=""
              aria-hidden="true"
              width={36}
              height={30}
              className="h-8 w-auto"
            />
          </div>
          <h1 className="font-display text-4xl font-medium text-[#F6F3EA]">{APP_NAME}</h1>
          <p className="text-[#DDE8DE]">Crear nueva contraseña</p>
        </div>

        <div className="space-y-5 rounded-3xl border border-[#DDE8DE]/18 bg-[#16382C] p-8">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#F6F3EA]">Nueva contraseña</h2>
            <p className="text-sm text-[#DDE8DE]">Elige una contraseña segura de al menos 8 caracteres.</p>
          </div>

          {error && (
            <div className="rounded-2xl border border-[#F2B8B5]/40 bg-[#601410]/70 p-3 text-center text-sm text-[#F6F3EA]">
              {error}
            </div>
          )}

          <form action={updateWellnessPassword} className="space-y-4">
            <div>
              <label htmlFor="reset-password" className="mb-2 block text-sm font-medium text-[#DDE8DE]">
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  minLength={8}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full rounded-2xl border border-[#DDE8DE]/28 bg-[#0F2D23] px-4 py-3 pr-12 text-[#F6F3EA] placeholder:text-[#A9C2AD] transition-colors focus:border-[#E7D7C6] focus:outline-none focus:ring-2 focus:ring-[#E7D7C6]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#DDE8DE] transition-colors hover:text-[#F6F3EA]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reset-password-confirm" className="mb-2 block text-sm font-medium text-[#DDE8DE]">
                Confirmar contraseña
              </label>
              <div className="relative">
                <input
                  id="reset-password-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  name="password_confirm"
                  required
                  minLength={8}
                  placeholder="Repite la contraseña"
                  className="w-full rounded-2xl border border-[#DDE8DE]/28 bg-[#0F2D23] px-4 py-3 pr-12 text-[#F6F3EA] placeholder:text-[#A9C2AD] transition-colors focus:border-[#E7D7C6] focus:outline-none focus:ring-2 focus:ring-[#E7D7C6]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? 'Ocultar confirmación de contraseña' : 'Mostrar confirmación de contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#DDE8DE] transition-colors hover:text-[#F6F3EA]"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-[#E7D7C6] px-6 py-3 font-semibold text-[#0F2D23] transition-colors hover:bg-[#F6F3EA]"
            >
              Guardar nueva contraseña
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
