'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BalariaIcon, type BalariaIconName } from './BalariaIcon'

type View = 'inicio' | 'biblioteca' | 'habitos' | 'respiracion' | 'perfil' | 'reservas'
const NAV: { id: View; title: string; icon: BalariaIconName }[] = [
  { id: 'inicio', title: 'Inicio', icon: 'inicio' }, { id: 'biblioteca', title: 'Biblioteca', icon: 'diario' },
  { id: 'habitos', title: 'Hábitos', icon: 'habito' }, { id: 'respiracion', title: 'Respiración', icon: 'respirar' },
  { id: 'perfil', title: 'Perfil', icon: 'aroma' }, { id: 'reservas', title: 'Reservas', icon: 'amanecer' },
]
const CONTENT = [
  { title: 'Respira a tu ritmo', type: 'Respiración', time: '2 min', icon: 'respirar' as BalariaIconName, text: 'Una pausa breve con cadencia 4 · 4 · 6.' },
  { title: 'Aromas para tu espacio', type: 'Guía sensorial', time: '4 min', icon: 'difusor' as BalariaIconName, text: 'Ideas para acompañar el ambiente de tu casa.' },
  { title: 'Cierre tranquilo', type: 'Descanso', time: '6 min', icon: 'sueno' as BalariaIconName, text: 'Un momento de calma al terminar el día.' },
  { title: 'Soltar hombros', type: 'Movimiento', time: '5 min', icon: 'movimiento' as BalariaIconName, text: 'Movimientos suaves junto al escritorio.' },
]
const HABITS = ['Respiración consciente', 'Un aroma para mi espacio', 'Pausa sin pantalla', 'Un vaso de agua']
const PHASES = [{ label: 'Inhala', seconds: 4 }, { label: 'Sostén', seconds: 4 }, { label: 'Exhala', seconds: 6 }]

export function BalariaDemo() {
  const [view, setView] = useState<View>('inicio')
  const [habits, setHabits] = useState<boolean[]>([true, false, false, true])
  const [playing, setPlaying] = useState(false)
  const [phase, setPhase] = useState(0)
  const [remaining, setRemaining] = useState(4)
  const [reservation, setReservation] = useState<string | null>(null)
  const [selectedContent, setSelectedContent] = useState<number | null>(null)
  useEffect(() => {
    if (!playing || view !== 'respiracion') return
    const timer = window.setInterval(() => setRemaining((current) => {
      if (current > 1) return current - 1
      setPhase((previous) => { const next = (previous + 1) % PHASES.length; setRemaining(PHASES[next].seconds); return next })
      return current
    }), 1000)
    return () => window.clearInterval(timer)
  }, [playing, view])
  const navigate = (next: View) => { setPlaying(false); setView(next); setSelectedContent(null) }
  const done = habits.filter(Boolean).length
  return <div className="balaria-demo min-h-[85vh] bg-[#F6F3EA] text-[#0F2D23]">
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-8 sm:px-8 lg:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F2D23]/15 pb-6">
        <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#42604D]">Explora Balaria</p><h1 className="font-display text-4xl sm:text-5xl">Tu espacio por dentro.</h1></div>
        <Link href="/app" className="rounded-full border border-[#0F2D23]/25 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[#DDE8DE]">Volver a la presentación ↗</Link>
      </div>
      <p className="mt-4 text-xs text-[#42604D]">Modo demo · contenido y reservas de muestra · los cambios solo duran mientras esta página esté abierta.</p>
      <p className="mt-3 text-xs text-[#42604D] lg:hidden">Desliza el menú para ver las seis secciones →</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-12">
        <nav aria-label="Secciones del modo demo" className="balaria-demo-nav flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:flex-col lg:overflow-visible">
          {NAV.map(({ id, title, icon }) => <button key={id} type="button" onClick={() => navigate(id)} aria-current={view === id ? 'page' : undefined} className={`flex min-h-12 shrink-0 items-center gap-3 rounded-2xl px-4 text-left text-sm font-medium transition-[background-color,color,transform] ${view === id ? 'bg-[#0F2D23] text-[#F6F3EA]' : 'text-[#284036] hover:bg-[#DDE8DE] hover:translate-x-1'}`}><BalariaIcon name={icon} size={19} />{title}</button>)}
        </nav>
        <main className="min-w-0" aria-live="polite">
          {view === 'inicio' && <><p className="text-sm text-[#42604D]">Hoy es un buen día para volver a ti.</p><h2 className="balaria-demo-title">Qué bueno tenerte aquí.</h2><p className="balaria-demo-copy">Un momento a la vez, sin prisa ni presión.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="balaria-demo-stat"><strong>{done}/{HABITS.length}</strong><span>hábitos de hoy</span></div><div className="balaria-demo-stat"><strong>4</strong><span>guías para explorar</span></div><div className="balaria-demo-stat"><strong>2 min</strong><span>para tu próxima pausa</span></div></div>
            <div className="mt-8 grid gap-4 md:grid-cols-[1.3fr_1fr]"><button onClick={() => navigate('respiracion')} className="balaria-demo-feature text-left"><span className="text-xs uppercase tracking-[.15em] text-[#DDE8DE]">Pausa sugerida</span><span className="mt-8 block font-display text-4xl">Respira a tu ritmo.</span><span className="mt-4 block text-sm">Abrir guía de 2 minutos →</span></button><button onClick={() => navigate('habitos')} className="balaria-demo-card text-left"><BalariaIcon name="habito" size={26} /><span className="mt-8 block font-display text-3xl">Tus hábitos de hoy</span><span className="mt-3 block text-sm">Marca un momento de cuidado →</span></button></div></>}
          {view === 'biblioteca' && <><h2 className="balaria-demo-title">Biblioteca viva.</h2><p className="balaria-demo-copy">Elige una cápsula para conocerla. La guía de respiración se puede probar aquí mismo.</p><div className="mt-8 grid gap-4 sm:grid-cols-2">{CONTENT.map((item, index) => <button key={item.title} onClick={() => setSelectedContent(index)} className="balaria-demo-card text-left"><BalariaIcon name={item.icon} size={25} /><span className="mt-6 block text-xs uppercase tracking-[.13em] text-[#42604D]">{item.type} · {item.time}</span><span className="mt-2 block font-display text-3xl">{item.title}</span><span className="mt-3 block text-sm leading-6">{item.text}</span></button>)}</div>{selectedContent !== null && <div className="mt-5 rounded-3xl bg-[#DDE8DE] p-6"><p className="text-xs uppercase tracking-[.13em]">Cápsula seleccionada</p><h3 className="mt-2 font-display text-3xl">{CONTENT[selectedContent].title}</h3><p className="mt-2 text-sm">{CONTENT[selectedContent].text}</p>{selectedContent === 0 && <button className="mt-4 rounded-full bg-[#0F2D23] px-5 py-3 text-sm text-white" onClick={() => navigate('respiracion')}>Comenzar pausa →</button>}</div>}</>}
          {view === 'habitos' && <><h2 className="balaria-demo-title">Cada momento cuenta.</h2><p className="balaria-demo-copy">{done} de {HABITS.length} hábitos marcados hoy. Prueba cómo responde tu día.</p><div className="mt-8 space-y-3">{HABITS.map((habit, index) => <button key={habit} type="button" aria-pressed={habits[index]} onClick={() => setHabits(previous => previous.map((value, i) => i === index ? !value : value))} className="balaria-demo-habit"><span className={`flex h-9 w-9 items-center justify-center rounded-full ${habits[index] ? 'bg-[#0F2D23] text-white' : 'bg-[#DDE8DE]'}`}><BalariaIcon name={habits[index] ? 'confirmar' : 'habito'} size={16} /></span><span>{habit}</span><small className="ml-auto">{habits[index] ? 'Listo' : 'Marcar'}</small></button>)}</div><p className="mt-5 text-sm text-[#42604D]">Si no completas alguno, mañana puedes volver a empezar.</p></>}
          {view === 'respiracion' && <><h2 className="balaria-demo-title">Respira a tu ritmo.</h2><p className="balaria-demo-copy">Inhala 4 segundos, sostén 4 y exhala 6. Puedes detenerte cuando quieras.</p><div className="balaria-demo-breath mt-8"><div className={`balaria-demo-orb ${playing ? 'is-playing' : ''}`}><span>{playing ? PHASES[phase].label : 'Tu pausa'}<small>{playing ? `${remaining} segundos` : '4 · 4 · 6'}</small></span></div><button onClick={() => { setPlaying(!playing); setPhase(0); setRemaining(4) }} className="mt-9 rounded-full bg-[#0F2D23] px-8 py-3.5 text-sm font-medium text-white transition-transform hover:scale-105">{playing ? 'Pausar ejercicio' : 'Comenzar ejercicio'}</button></div></>}
          {view === 'perfil' && <><h2 className="balaria-demo-title">Tu espacio personal.</h2><p className="balaria-demo-copy">Así se organiza tu experiencia. Los datos de esta pantalla son inventados para la demostración.</p><div className="balaria-demo-card mt-8"><div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DDE8DE] font-display text-3xl">B</div><div><h3 className="font-display text-3xl">Visitante Balaria</h3><p className="text-sm text-[#42604D]">Miembro de muestra</p></div></div><dl className="mt-8 grid gap-5 border-t border-[#0F2D23]/15 pt-7 sm:grid-cols-2"><div><dt className="text-xs text-[#42604D]">Mi enfoque</dt><dd className="mt-1">Pausas cotidianas</dd></div><div><dt className="text-xs text-[#42604D]">Contenido favorito</dt><dd className="mt-1">Respiración guiada</dd></div></dl></div></>}
          {view === 'reservas' && <><h2 className="balaria-demo-title">Un espacio para reservar.</h2><p className="balaria-demo-copy">Explora cómo se vería una reserva para NUBARIA. Esta pantalla no crea citas reales.</p><div className="mt-8 grid gap-4 sm:grid-cols-2">{['Ritual de pausa · martes 10:00', 'Experiencia sensorial · jueves 15:30'].map(option => <button key={option} onClick={() => setReservation(option)} className={`balaria-demo-card text-left ${reservation === option ? 'ring-2 ring-[#0F2D23]' : ''}`}><BalariaIcon name="amanecer" size={26} /><span className="mt-6 block font-display text-2xl">{option}</span><span className="mt-4 block text-sm">{reservation === option ? 'Seleccionada ✓' : 'Ver disponibilidad de muestra →'}</span></button>)}</div>{reservation && <p role="status" className="mt-6 rounded-2xl bg-[#DDE8DE] p-5 text-sm">Seleccionaste {reservation}. En esta demo no se envía ninguna solicitud.</p>}</>}
        </main>
      </div>
    </div>
  </div>
}
