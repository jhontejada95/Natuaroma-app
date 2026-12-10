import { createClient } from '@/lib/supabase/server'
import { KeyRound } from 'lucide-react'
import { changeAdminPassword } from './actions'

const inputClass = 'w-full rounded-lg border border-outline-variant bg-surface-dim px-4 py-2.5 focus:border-primary focus:outline-none'

export default async function CuentaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="mx-auto max-w-xl space-y-6 p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><KeyRound size={20} /></span>
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Mi cuenta</h1>
          <p className="text-sm text-foreground/60">Sesión iniciada como <strong className="text-primary">{user?.email ?? 'administrador'}</strong></p>
        </div>
      </div>

      {params.ok && (
        <p role="status" className="rounded-lg border border-primary/30 bg-primary/10 p-4 text-sm font-medium text-primary">
          Contraseña actualizada. Úsala la próxima vez que entres al panel.
        </p>
      )}
      {params.error && (
        <p role="alert" className="rounded-lg bg-error-container p-4 text-sm font-medium text-on-error-container">{params.error}</p>
      )}

      <form action={changeAdminPassword} className="space-y-4 rounded-xl border border-outline-variant bg-surface p-6">
        <h2 className="font-display text-xl font-semibold text-primary">Cambiar contraseña</h2>
        <div>
          <label htmlFor="current_password" className="mb-1 block text-sm font-medium">Contraseña actual</label>
          <input id="current_password" name="current_password" type="password" required autoComplete="current-password" className={inputClass} />
        </div>
        <div>
          <label htmlFor="new_password" className="mb-1 block text-sm font-medium">Nueva contraseña</label>
          <input id="new_password" name="new_password" type="password" required minLength={10} autoComplete="new-password" className={inputClass} />
          <p className="mt-1 text-xs text-foreground/60">Mínimo 10 caracteres, con letras y números. No uses datos personales ni secuencias como «1234».</p>
        </div>
        <div>
          <label htmlFor="confirm_password" className="mb-1 block text-sm font-medium">Repite la nueva contraseña</label>
          <input id="confirm_password" name="confirm_password" type="password" required minLength={10} autoComplete="new-password" className={inputClass} />
        </div>
        <button type="submit" className="rounded-lg bg-primary px-6 py-2.5 font-semibold text-surface transition-colors hover:bg-primary-container">
          Guardar contraseña
        </button>
        <p className="text-xs text-foreground/60">
          Si no recuerdas la actual, cierra sesión y usa «Olvidé mi contraseña» en la pantalla de entrada.
        </p>
      </form>
    </div>
  )
}
