import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { resolveServerBalariaAcceso } from '@/lib/balariaAcceso'
import { signOutWellness } from '@/app/wellness/actions'

export default async function WellnessAccesoPage({
  searchParams,
}: {
  searchParams: Promise<{ src?: string }>
}) {
  const params = await searchParams
  const isQr = params?.src === 'qr'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const meta = (user.user_metadata || {}) as Record<string, unknown>
    const metaQr = typeof meta.balaria_acceso_src === 'string' && meta.balaria_acceso_src === 'qr'
    const { estado, schemaMissing } = await resolveServerBalariaAcceso(
      supabase as unknown as SupabaseClient,
      user.id,
      isQr || metaQr ? 'qr' : null,
      true
    )

    if (schemaMissing || estado === 'activo') {
      redirect('/wellness')
    }

    const isRejected = estado === 'rechazado'

    return (
      <div className="balaria-dark flex min-h-[calc(100svh-8rem)] items-center justify-center bg-[#0F2D23] px-6 py-12 text-[#F6F3EA]">
        <div className="w-full max-w-lg space-y-6">
          <div className="space-y-4 text-center">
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
            <p className="inline-flex items-center justify-center rounded-full border border-[#E7D7C6]/35 bg-[#E7D7C6]/12 px-4 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#E7D7C6]">
              {isRejected ? 'Acceso no habilitado' : 'Solicitud en revisión'}
            </p>
            <h1 className="font-display text-4xl font-medium text-[#F6F3EA]">
              {isRejected ? 'No pudimos confirmar tu compra' : 'Tu acceso está en revisión'}
            </h1>
            <p className="text-sm leading-relaxed text-[#DDE8DE]">
              {isRejected
                ? 'En este momento tu cuenta no cuenta con una compra confirmada en Natuaroma. Si realizas un pedido con este mismo correo, tu acceso se activará automáticamente.'
                : 'Balaria es un espacio reservado para quienes compran en Natuaroma. Aún no encontramos un pedido pagado asociado a tu correo, así que nuestro equipo revisará tu solicitud muy pronto.'}
            </p>
            {user.email && (
              <p className="text-xs text-[#A9C2AD]">
                Cuenta actual: <span className="font-medium text-[#F6F3EA]">{user.email}</span>
              </p>
            )}
          </div>

          <section className="space-y-4 rounded-3xl border border-[#DDE8DE]/18 bg-[#16382C] p-6">
            <div className="space-y-1 text-center">
              <h2 className="font-display text-2xl font-medium text-[#F6F3EA]">
                Descubre todo nuestro ecosistema
              </h2>
              <p className="text-xs leading-relaxed text-[#C8D8CA]">
                Mientras revisamos tu solicitud, conoce nuestras marcas y experiencias.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <Link
                href="/tienda"
                className="wellness-acceso-primary inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-[#E7D7C6]/70 bg-[#1F4A3A] px-5 py-3 text-sm font-semibold !text-[#F6F3EA] transition-colors hover:bg-[#295E4B]"
              >
                Explorar tienda Natuaroma
              </Link>
              <Link
                href="/app"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-[#E7D7C6]/45 bg-[#0F2D23]/60 px-5 py-3 text-sm font-semibold text-[#F6F3EA] transition-colors hover:bg-[#1E4738]"
              >
                Conocer la app Balaria
              </Link>
              <a
                href="https://nubaria.natuaroma.shop"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-[#DDE8DE]/28 bg-white/5 px-5 py-3 text-sm font-semibold text-[#F6F3EA] transition-colors hover:bg-white/10"
              >
                Descubrir Nubaria
              </a>
            </div>
          </section>

          <form action={signOutWellness}>
            <button
              type="submit"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-[#F2B8B5]/40 bg-[#601410]/45 px-5 py-3 text-sm font-semibold text-[#F6F3EA] transition-colors hover:bg-[#601410]/70"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    )
  }

  if (isQr) {
    redirect('/wellness/registro?src=qr')
  }

  return (
    <div className="balaria-dark flex min-h-[calc(100svh-8rem)] items-center justify-center bg-[#0F2D23] px-6 py-12 text-[#F6F3EA]">
      <div className="w-full max-w-lg space-y-6">
        <div className="space-y-4 text-center">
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
          <p className="inline-flex items-center justify-center rounded-full border border-[#E7D7C6]/35 bg-[#E7D7C6]/12 px-4 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#E7D7C6]">
            {isQr ? 'Acceso desde punto de venta' : 'Acceso exclusivo para compradores'}
          </p>
          <h1 className="font-display text-4xl font-medium text-[#F6F3EA]">
            {isQr ? 'Bienvenido a Balaria' : 'Tu espacio de bienestar Natuaroma'}
          </h1>
          <p className="text-sm leading-relaxed text-[#DDE8DE]">
            {isQr
              ? 'Por tu compra en Natuaroma tienes acceso a nuestra app. Crea tu cuenta o inicia sesión para activar tu espacio de inmediato.'
              : 'Ingresa con el correo de tu compra en Natuaroma o regístrate desde el QR de nuestros puntos de venta físicos.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-3xl border border-[#DDE8DE]/18 bg-[#16382C] p-6">
          <Link
            href={isQr ? '/wellness/registro?src=qr' : '/wellness/registro'}
            className="wellness-acceso-primary inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-[#E7D7C6]/70 bg-[#1F4A3A] px-5 py-3 text-sm font-semibold !text-[#F6F3EA] transition-colors hover:bg-[#295E4B]"
          >
            Crear mi cuenta
          </Link>
          <Link
            href={isQr ? '/wellness/login?src=qr' : '/wellness/login'}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-[#E7D7C6]/45 bg-[#0F2D23]/60 px-5 py-3 text-sm font-semibold text-[#F6F3EA] transition-colors hover:bg-[#1E4738]"
          >
            Ya tengo cuenta
          </Link>
        </div>

        <section className="space-y-3 rounded-3xl border border-[#DDE8DE]/14 bg-white/5 p-6">
          <h2 className="text-center font-display text-2xl font-medium text-[#F6F3EA]">
            Descubre todo nuestro ecosistema
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <Link
              href="/tienda"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-[#DDE8DE]/25 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F6F3EA] transition-colors hover:bg-white/10"
            >
              Natuaroma
            </Link>
            <Link
              href="/app"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-[#DDE8DE]/25 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F6F3EA] transition-colors hover:bg-white/10"
            >
              App Balaria
            </Link>
            <a
              href="https://nubaria.natuaroma.shop"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-[#DDE8DE]/25 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F6F3EA] transition-colors hover:bg-white/10"
            >
              Nubaria
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
