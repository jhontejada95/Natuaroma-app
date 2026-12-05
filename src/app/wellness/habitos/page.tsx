import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { Flame, CheckCircle, Plus } from 'lucide-react'
import { BalariaIcon, type BalariaIconName } from '@/components/balaria/BalariaIcon'
import { toggleHabit } from './actions'

const HABITS: Array<{ name: string; desc: string; icon: BalariaIconName }> = [
  { name: 'Respiracion consciente', desc: 'Respira a tu ritmo durante 5 minutos', icon: 'respirar' },
  { name: 'Aromaterapia manana', desc: 'Un aroma, un instante para ti al despertar', icon: 'difusor' },
  { name: 'Hidratacion', desc: 'Agua a lo largo del día', icon: 'agua' },
  { name: 'Momento de calma', desc: 'Dale al día una pausa sin pantallas', icon: 'ritual' },
  { name: 'Gratitud', desc: 'Anota 3 pequeños momentos que valoras hoy', icon: 'gratitud' },
  { name: 'Movimiento', desc: '20 min de movimiento suave a tu ritmo', icon: 'movimiento' },
]

export default async function HabitosPage() {
  // createClient para sesion, adminClient para DB
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const db = createAdminClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { data: todayHabits } = await db
    .from('user_habits')
    .select('id, habit_name, completed_at, streak_count')
    .eq('user_id', user!.id)
    .gte('completed_at', today.toISOString())

  const todaySet = new Set((todayHabits ?? []).map((h) => h.habit_name))

  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)

  const { data: weekHabits } = await db
    .from('user_habits')
    .select('completed_at, habit_name')
    .eq('user_id', user!.id)
    .gte('completed_at', sevenDaysAgo.toISOString())

  const activeDays = new Set(
    (weekHabits ?? []).map((h) => new Date(h.completed_at).toDateString())
  )

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sevenDaysAgo)
    d.setDate(d.getDate() + i)
    return d
  })

  const completedToday = todaySet.size
  const totalHabits = HABITS.length

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-10">
      <div className="space-y-1">
        <h1 className="text-4xl font-display font-medium text-[#0F2D23]">Hábitos diarios</h1>
        <p className="text-[#2E473D]">Cada pequeño momento cuenta.</p>
      </div>

      {/* Progreso de hoy */}
      <div className="balaria-dark bg-[#0F2D23] rounded-3xl p-6 text-[#F6F3EA] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[#DDE8DE] text-sm tracking-wide">Hoy elegiste cuidarte</p>
            <p className="balaria-tabular text-4xl font-display font-medium mt-1">{completedToday}/{totalHabits}</p>
          </div>
          <div className="w-16 h-16">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(246,243,234,0.18)" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="#E7D7C6" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={`${(completedToday / totalHabits) * 100} 100`}
              />
            </svg>
          </div>
        </div>
        <div className="flex gap-2">
          {weekDays.map((day) => {
            const isActive = activeDays.has(day.toDateString())
            const isToday = day.toDateString() === new Date().toDateString()
            return (
              <div key={day.toISOString()} className="flex-1 text-center">
                <p className="text-xs text-[#C8D8CA] mb-1.5">
                  {day.toLocaleDateString('es-CO', { weekday: 'narrow' })}
                </p>
                <div className={'w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs font-semibold ' +
                  (isToday
                    ? 'bg-[#E7D7C6] text-[#0F2D23]'
                    : isActive
                    ? 'bg-[#7EA681]/35 text-[#F6F3EA]'
                    : 'bg-white/10 text-[#C8D8CA]')}>
                  {isActive ? <Flame size={14} aria-hidden="true" /> : day.getDate()}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Lista de hábitos */}
      <div className="space-y-3">
        <h2 className="font-semibold text-[#0F2D23] text-lg">Lista de hoy</h2>
        {HABITS.map((habit) => {
          const done = todaySet.has(habit.name)
          const toggleAction = toggleHabit.bind(null, habit.name, !done)
          return (
            <form key={habit.name} action={toggleAction}>
              <button
                type="submit"
                className={'w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-colors ' +
                  (done
                    ? 'bg-[#DDE8DE] border-[#0F2D23]/20'
                    : 'bg-white/85 border-[#CBD8CC] hover:border-[#0F2D23]/35')}
              >
                <div className={'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ' +
                  (done ? 'bg-[#0F2D23] text-[#F6F3EA]' : 'bg-[#DDE8DE] text-[#0F2D23]')}>
                  {done ? <CheckCircle size={20} aria-hidden="true" /> : <BalariaIcon name={habit.icon} size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[#0F2D23]">
                    {habit.name}
                  </p>
                  <p className="text-xs text-[#284036] mt-0.5 truncate">{habit.desc}</p>
                </div>
                {!done && <Plus size={18} className="text-[#284036] flex-shrink-0" aria-hidden="true" />}
                {done && <span className="text-xs font-semibold text-[#0F2D23] flex-shrink-0">Listo</span>}
              </button>
            </form>
          )
        })}
      </div>
    </div>
  )
}
