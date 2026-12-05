'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { APP_NAME } from '@/lib/brand'

function PasswordInput({ id, name, placeholder }: { id: string; name: string; placeholder: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        name={name}
        required
        minLength={8}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-[#DDE8DE]/28 bg-[#0F2D23] px-4 py-3 pr-12 text-[#F6F3EA] placeholder:text-[#A9C2AD] transition-colors focus:border-[#E7D7C6] focus:outline-none focus:ring-2 focus:ring-[#E7D7C6]/30"
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#DDE8DE] transition-colors hover:text-[#F6F3EA]"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
}

export function PasswordSetupForm({
  code,
  email,
  action,
}: {
  code: string
  email: string
  action: (formData: FormData) => Promise<void>
}) {
  const [loading, setLoading] = useState(false)

  return (
    <form
      action={action}
      onSubmit={() => setLoading(true)}
      className="space-y-6 rounded-3xl border border-[#DDE8DE]/18 bg-[#16382C] p-8"
    >
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="email" value={email} />

      <div className="space-y-4">
        <div>
          <label htmlFor="setup-password" className="mb-2 block text-sm font-medium text-[#DDE8DE]">
            Nueva contraseña
          </label>
          <PasswordInput id="setup-password" name="password" placeholder="Mínimo 8 caracteres" />
        </div>
        <div>
          <label htmlFor="setup-password-confirm" className="mb-2 block text-sm font-medium text-[#DDE8DE]">
            Confirmar contraseña
          </label>
          <PasswordInput id="setup-password-confirm" name="password_confirm" placeholder="Repite tu contraseña" />
        </div>
      </div>

      <div className="rounded-2xl border border-[#DDE8DE]/15 bg-[#0F2D23]/65 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="marketing_consent"
            value="true"
            className="mt-1 h-4 w-4 cursor-pointer rounded accent-[#E7D7C6]"
          />
          <span className="text-sm leading-relaxed text-[#DDE8DE]">
            Acepto recibir novedades, invitaciones y rituales de {APP_NAME}.
            Puedes cancelar en cualquier momento.
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-[#E7D7C6] px-6 py-3 font-semibold text-[#0F2D23] transition-colors hover:bg-[#F6F3EA] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Creando tu cuenta...' : `Guardar y entrar a ${APP_NAME}`}
      </button>
    </form>
  )
}
