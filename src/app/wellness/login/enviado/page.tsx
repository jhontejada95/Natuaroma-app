import { Mail } from 'lucide-react'

export default async function WellnessLoginEnviadoPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>
}) {
  const params = await searchParams
  const email = params?.email ?? 'tu correo'

  return (
    <div className="balaria-dark flex min-h-[calc(100svh-8rem)] items-center justify-center bg-[#0F2D23] px-6 py-12 text-[#F6F3EA]">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="space-y-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/10">
            <Mail size={40} className="text-[#E7D7C6]" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-medium text-[#F6F3EA]">
            Revisa tu correo
          </h1>
          <p className="leading-relaxed text-[#DDE8DE]">
            Enviamos un enlace de acceso a{' '}
            <span className="font-medium text-[#E7D7C6]">{email}</span>.
            <br />
            Ábrelo para entrar a tu espacio personal.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-[#DDE8DE]/18 bg-[#16382C] p-6 text-sm text-[#DDE8DE]">
          <p>El enlace expira en 1 hora.</p>
          <p>Si no lo ves, revisa tu carpeta de correo no deseado.</p>
        </div>

        <a
          href="/wellness/login"
          className="inline-block text-sm font-medium text-[#E7D7C6] hover:underline underline-offset-4"
        >
          &larr; Volver al ingreso
        </a>
      </div>
    </div>
  )
}
