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
          <p className="text-[#DDE8DE]">Tu pausa empieza aquí.</p>
        </div>

        {params?.error && (
          <div className="rounded-2xl border border-[#F2B8B5]/40 bg-[#601410]/70 p-4 text-center text-sm text-[#F6F3EA]">
            {params.error}
          </div>
        )}

        {params?.message && (
          <div className="rounded-2xl border border-[#E7D7C6]/35 bg-[#E7D7C6]/15 p-4 text-center text-sm text-[#F6F3EA]">
            {params.message}
          </div>
        )}

        <WellnessPasswordLogin
          next={params?.next ?? '/wellness'}
          email={params?.email ?? ''}
          welcome={params?.welcome === '1'}
        />

        <div className="space-y-2.5 text-center">
          <p className="text-sm text-[#DDE8DE]">¿Aún no has activado tu acceso?</p>
          <a href="/wellness/activar" className="inline-block text-sm font-medium text-[#E7D7C6] hover:underline underline-offset-4">
            Activar con mi código &rarr;
          </a>
          <div className="flex items-center justify-center gap-5 pt-2 text-xs text-[#C8D8CA]">
            <a href="/wellness/forgot-password" className="transition-colors hover:text-[#F6F3EA] hover:underline underline-offset-4">
              Olvidé mi contraseña
            </a>
            <span aria-hidden="true">·</span>
            <a href="/app" className="transition-colors hover:text-[#F6F3EA] hover:underline underline-offset-4">
              Conocer {APP_NAME}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
