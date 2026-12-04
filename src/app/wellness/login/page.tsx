import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { APP_NAME } from '@/lib/brand'
import { WellnessPasswordLogin } from '@/components/wellness/WellnessPasswordLogin'

export default async function WellnessLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; email?: string; welcome?: string; message?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect(params?.next ?? '/wellness')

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
          <p className="text-[#DDE8DE]">Tu pausa empieza aquí.</p>
        </div>

        {params?.error && (
          <div className="bg-error/20 text-[#F6F3EA] border border-error/30 rounded-2xl p-4 text-sm text-center">
            {params.error}
          </div>
        )}

        {params?.message && (
          <div className="bg-[#E7D7C6]/15 text-[#F6F3EA] border border-[#E7D7C6]/30 rounded-2xl p-4 text-sm text-center">
            {params.message}
          </div>
        )}

        <WellnessPasswordLogin
          next={params?.next ?? '/wellness'}
          email={params?.email ?? ''}
          welcome={params?.welcome === '1'}
        />

        <div className="text-center space-y-2">
          <p className="text-[#DDE8DE]/75 text-sm">¿Aún no has activado tu acceso?</p>
          <a href="/wellness/activar" className="text-[#E7D7C6] text-sm font-medium hover:underline">
            Activar con mi código &rarr;
          </a>
          <br />
          <a href="/wellness/forgot-password" className="text-[#DDE8DE]/70 text-xs hover:text-[#F6F3EA] transition-colors">
            Olvidé mi contraseña
          </a>
          <br />
          <a href="/app" className="text-[#DDE8DE]/70 text-xs hover:text-[#F6F3EA] transition-colors">
            Conocer {APP_NAME}
          </a>
        </div>
      </div>
    </div>
  )
}
