import Image from 'next/image'
import { setupWellnessAccount } from './actions'
import { PasswordSetupForm } from '@/components/wellness/PasswordSetupForm'

export default async function WellnessSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; code?: string; email?: string }>
}) {
  const params = await searchParams
  const code = params?.code ?? ''
  const email = params?.email ?? ''

  if (!code || !email) {
    return (
      <div className="balaria-dark min-h-screen bg-[#0F2D23] text-[#F6F3EA] flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-4">
          <p className="text-[#DDE8DE]">Enlace inválido. Por favor vuelve a activar tu código.</p>
          <a href="/wellness/activar" className="text-[#E7D7C6] underline text-sm">Volver</a>
        </div>
      </div>
    )
  }

  return (
    <div className="balaria-dark min-h-screen bg-[#0F2D23] text-[#F6F3EA] flex items-center justify-center px-6 py-12">
      <div className="max-w-md w-full space-y-8">

        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto">
            <Image
              src="/balaria/logos/isotipo-negativo.svg"
              alt=""
              aria-hidden="true"
              width={36}
              height={30}
              className="h-8 w-auto"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-[#DDE8DE]/75 text-xs tracking-wider">
            <span className="w-4 h-px bg-[#DDE8DE]/30" />
            Paso 2 de 2
            <span className="w-4 h-px bg-[#DDE8DE]/30" />
          </div>
          <h1 className="text-4xl font-display font-medium text-[#F6F3EA]">Crea tu contraseña</h1>
          <p className="text-[#DDE8DE] text-sm">
            Con esto podrás entrar a tu espacio cuando quieras.
          </p>
          <p className="text-[#E7D7C6] text-xs font-mono">{email}</p>
        </div>

        {params?.error && (
          <div className="bg-error/20 border border-error/30 text-[#F6F3EA] rounded-2xl p-4 text-sm text-center">
            {params.error}
          </div>
        )}

        <PasswordSetupForm code={code} email={email} action={setupWellnessAccount} />

      </div>
    </div>
  )
}
