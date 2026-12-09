'use client'
import Link from 'next/link'
import { useState } from 'react'
import { sendNubaria } from '@/app/wellness/actions'

export function NubariaForms() {
  const [message, setMessage] = useState('')
  const [ideas, setIdeas] = useState<string[]>([])
  async function submit(e: React.FormEvent<HTMLFormElement>, kind: 'idea' | 'aliado') {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    const ok = await sendNubaria(kind, {
      idea: [...ideas, String(fields.get('idea') || '')].filter(Boolean).join(' · '),
      name: String(fields.get('name') || ''),
      email: String(fields.get('email') || ''),
      proposal: String(fields.get('proposal') || ''),
    })
    setMessage(ok ? 'Gracias. Recibimos tu mensaje.' : 'Aún no podemos guardar tu mensaje. Intenta de nuevo cuando la app esté conectada.')
    if (ok) e.currentTarget.reset()
  }
  return <><section className="wellness-card"><h2>Imagínalo con nosotros</h2><p>¿Qué experiencia te gustaría vivir cuando Nubaria abra sus puertas?</p><div className="wellness-idea-chips">{['Aromaterapia', 'Baños y agua', 'Cocina botánica', 'Descanso en bosque', 'Talleres'].map(value => <button type="button" key={value} aria-pressed={ideas.includes(value)} onClick={() => setIdeas(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value])}>{value}</button>)}</div><form className="wellness-form" onSubmit={e => void submit(e, 'idea')}><label>Tu idea<textarea name="idea" required minLength={10} rows={4} placeholder="¿Qué te gustaría encontrar allí?" /></label><label className="wellness-consent"><input type="checkbox" required /> <span>Autorizo el tratamiento de mis datos según la <Link href="/wellness/privacidad" className="underline underline-offset-4">política de privacidad</Link>.</span></label><button className="wellness-button">Enviar idea</button></form></section><section className="wellness-card"><h2>Sé aliado de Nubaria</h2><p>Si tienes un proyecto, oficio o experiencia que pueda sumar a esta idea, conversemos.</p><form className="wellness-form" onSubmit={e => void submit(e, 'aliado')}><label>Nombre<input name="name" required /></label><label>Correo<input name="email" required type="email" /></label><label>Cuéntanos cómo te gustaría participar<textarea name="proposal" required minLength={10} rows={3} /></label><label className="wellness-consent"><input type="checkbox" required /> <span>Autorizo el tratamiento de mis datos según la <Link href="/wellness/privacidad" className="underline underline-offset-4">política de privacidad</Link>.</span></label><button className="wellness-button">Enviar propuesta</button></form></section>{message && <p role="status">{message}</p>}</>
}
