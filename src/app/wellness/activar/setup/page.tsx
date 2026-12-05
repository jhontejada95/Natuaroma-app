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
      <div className="balaria-dark flex min-h-[calc(100svh-8rem)] items-center justify-center bg-[#0F2D23] px-6 text-[#F6F3EA]">
        <div className="w-full max-w-md space-y-4 text-center">
          <p className="text-[#DDE8DE]">Enlace inválido. Por favor vuelve a activar tu código.</p>
          <a href="/wellness/activar" className="text-sm text-[#E7D7C6] underline underline-offset-4">Volver</a>
        </div>
      </div>
    )
  }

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
          <div className="inline-flex items-center gap-2 text-xs tracking-wider text-[#C8D8CA]">
            <span className="h-px w-4 bg-[#DDE8DE]/35" />
            Paso 2 de 2
            <span className="h-px w-4 bg-[#DDE8DE]/35" />
          </div>
          <h1 className="font-display text-4xl font-medium text-[#F6F3EA]">Crea tu contraseña</h1>
          <p className="text-sm text-[#DDE8DE]">
            Con esto podrás entrar a tu espacio cuando quieras.
          </p>
          <p className="font-mono text-xs text-[#E7D7C6]">{email}</p>
        </div>

        {params?.error && (
          <div className="rounded-2xl border border-[#F2B8B5]/40 bg-[#601410]/70 p-4 text-center text-sm text-[#F6F3EA]">
            {params.error}
          </div>
        )}

        <PasswordSetupForm code={code} email={email} action={setupWellnessAccount} />

      </div>
    </div>
  )
}
