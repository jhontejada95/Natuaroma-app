import Image from 'next/image'
import { APP_NAME } from '@/lib/brand'
import { sendWellnessPasswordReset } from './actions'

export default async function WellnessForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>
}) {
  const params = await searchParams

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
          <p className="text-[#DDE8DE]">Recuperar contraseña</p>
        </div>

        <div className="space-y-5 rounded-3xl border border-[#DDE8DE]/18 bg-[#16382C] p-8">
          {params?.sent ? (
            <div className="space-y-5">
              <div className="space-y-2 rounded-2xl border border-[#E7D7C6]/35 bg-[#E7D7C6]/15 p-5 text-center">
                <p className="text-sm font-semibold text-[#E7D7C6]">Revisa tu correo</p>
                <p className="text-sm text-[#DDE8DE]">
                  Si el correo tiene una cuenta activa en {APP_NAME}, recibirás un enlace
                  para restablecer tu contraseña en los próximos minutos.
                </p>
              </div>
              <a
                href="/wellness/login"
                className="block text-center text-sm text-[#E7D7C6] hover:underline underline-offset-4"
              >
                &larr; Volver al ingreso
              </a>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#F6F3EA]">Olvidé mi contraseña</h2>
                <p className="text-sm text-[#DDE8DE]">
                  Ingresa tu correo y te enviaremos un enlace para crear una nueva contraseña.
                </p>
              </div>

              {params?.error && (
                <div className="rounded-2xl border border-[#F2B8B5]/40 bg-[#601410]/70 p-3 text-center text-sm text-[#F6F3EA]">
                  {params.error}
                </div>
              )}

              <form action={sendWellnessPasswordReset} className="space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="mb-2 block text-sm font-medium text-[#DDE8DE]">
                    Correo electrónico
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    name="email"
                    required
                    placeholder="tu@correo.com"
                    className="w-full rounded-2xl border border-[#DDE8DE]/28 bg-[#0F2D23] px-4 py-3 text-[#F6F3EA] placeholder:text-[#A9C2AD] transition-colors focus:border-[#E7D7C6] focus:outline-none focus:ring-2 focus:ring-[#E7D7C6]/30"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-2xl bg-[#E7D7C6] px-6 py-3 font-semibold text-[#0F2D23] transition-colors hover:bg-[#F6F3EA]"
                >
                  Enviar enlace de recuperación
                </button>
              </form>

              <div className="text-center">
                <a href="/wellness/login" className="text-sm text-[#DDE8DE] transition-colors hover:text-[#F6F3EA] hover:underline underline-offset-4">
                  &larr; Volver al ingreso
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
