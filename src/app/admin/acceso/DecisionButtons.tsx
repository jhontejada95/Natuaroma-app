'use client'

import { useFormStatus } from 'react-dom'

function Botones() {
  const { pending, data } = useFormStatus()
  const estado = data?.get('estado')
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="submit"
        name="estado"
        value="activo"
        disabled={pending}
        className="min-h-11 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        {pending && estado === 'activo' ? 'Aprobando…' : 'Aprobar'}
      </button>
      <button
        type="submit"
        name="estado"
        value="rechazado"
        disabled={pending}
        className="min-h-11 rounded-full border border-error/40 bg-error-container/50 px-5 py-2 text-sm font-semibold text-on-error-container transition-colors hover:bg-error-container disabled:cursor-wait disabled:opacity-60"
      >
        {pending && estado === 'rechazado' ? 'Rechazando…' : 'Rechazar'}
      </button>
    </div>
  )
}

export default function DecisionButtons({
  userId,
  action,
}: {
  userId: string
  action: (formData: FormData) => void | Promise<void>
}) {
  return (
    <form action={action}>
      <input type="hidden" name="user_id" value={userId} />
      <Botones />
    </form>
  )
}
