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
          <h1 className="text-4xl font-display font-medium text-[#F6F3EA]">{APP_NAME}</h1>
          <p className="text-[#DDE8DE]">Recuperar contraseña</p>
        </div>

        <div className="bg-white/5 rounded-3xl border border-white/15 p-8 space-y-5">
          {params?.sent ? (
            <div className="space-y-5">
              <div className="bg-[#E7D7C6]/15 border border-[#E7D7C6]/30 rounded-2xl p-5 text-center space-y-2">
                <p className="text-[#E7D7C6] font-semibold text-sm">Revisa tu correo</p>
                <p className="text-[#DDE8DE] text-sm">
                  Si el correo tiene una cuenta activa en {APP_NAME}, recibirás un enlace
                  para restablecer tu contraseña en los próximos minutos.
                </p>
              </div>
              <a
                href="/wellness/login"
                className="block text-center text-[#E7D7C6] text-sm hover:underline"
              >
                &larr; Volver al ingreso
              </a>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h2 className="text-[#F6F3EA] font-semibold text-base">Olvidé mi contraseña</h2>
                <p className="text-[#DDE8DE]/80 text-sm">
                  Ingresa tu correo y te enviaremos un enlace para crear una nueva contraseña.
                </p>
              </div>

              {params?.error && (
                <div className="bg-error/20 border border-error/30 text-[#F6F3EA] rounded-2xl p-3 text-sm text-center">
                  {params.error}
                </div>
              )}

              <form action={sendWellnessPasswordReset} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#DDE8DE] mb-2">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="tu@correo.com"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-[#F6F3EA] placeholder:text-[#DDE8DE]/40 focus:outline-none focus:border-[#E7D7C6] focus:ring-2 focus:ring-[#E7D7C6]/25 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#E7D7C6] text-[#0F2D23] font-semibold py-3 px-6 rounded-2xl hover:bg-[#F6F3EA] transition-colors"
                >
                  Enviar enlace de recuperación
                </button>
              </form>

              <div className="text-center">
                <a href="/wellness/login" className="text-[#DDE8DE]/75 text-sm hover:text-[#F6F3EA] transition-colors">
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
