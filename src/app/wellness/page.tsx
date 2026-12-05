import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { BookOpen, Sparkles, Flame, Play, CheckCircle, ArrowRight, Leaf } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { WellnessPWABanner } from '@/components/wellness/WellnessPWABanner'

export default async function WellnessDashboardPage() {
  // createClient para leer la sesion del usuario (requiere cookies)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // createAdminClient para queries de DB (bypasea RLS)
  const db = createAdminClient()

  // Obtener acceso
  await db
    .from('wellness_access')
    .select('id, activated_at, expires_at')
    .eq('user_id', user!.id)
    .not('activated_at', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Contenido destacado
  const { data: featured } = await db
    .from('wellness_content')
    .select('id, type, title, slug, description, duration_minutes, category')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .limit(6)

  // Habitos de hoy
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const { data: todayHabits } = await db
    .from('user_habits')
    .select('id, habit_name, streak_count')
    .eq('user_id', user!.id)
    .gte('completed_at', today.toISOString())

  const todayHabitNames = new Set((todayHabits ?? []).map((h) => h.habit_name))

  // Racha total
  const { data: allHabits } = await db
    .from('user_habits')
    .select('completed_at')
    .eq('user_id', user!.id)
    .order('completed_at', { ascending: false })
    .limit(30)

  const diasActivos = new Set(
    (allHabits ?? []).map((h) => new Date(h.completed_at).toDateString())
  ).size

  const typeIcons: Record<string, LucideIcon> = {
    meditation: Play,
    guide: BookOpen,
    habit: Sparkles,
    video: Play,
    recipe: Leaf,
  }

  const typeLabels: Record<string, string> = {
    meditation: 'Meditación',
    guide: 'Guía',
    habit: 'Hábito',
    video: 'Video',
    recipe: 'Receta',
  }

  const DAILY_HABITS = ['Respiracion consciente', 'Aromaterapia manana', 'Hidratacion', 'Momento de calma']

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-12">
      <WellnessPWABanner />
      {/* Saludo */}
      <div className="space-y-2">
        <h1 className="text-4xl font-display font-medium text-[#0F2D23]">Qué bueno tenerte aquí.</h1>
        <p className="text-[#284036]">Tu pausa empieza aquí. Cada pequeño momento cuenta.</p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Días activo', value: diasActivos, icon: Flame, color: 'text-[#8F5336]' },
          { label: 'Hábitos hoy', value: todayHabits?.length ?? 0, icon: CheckCircle, color: 'text-[#0F2D23]' },
          { label: 'Contenido', value: featured?.length ?? 0, icon: BookOpen, color: 'text-[#0F2D23]' },
          { label: 'Racha', value: diasActivos + ' días', icon: Sparkles, color: 'text-[#284036]' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white/85 rounded-3xl border border-[#CBD8CC] p-5 space-y-2">
            <Icon size={20} className={color} aria-hidden="true" />
            <p className="balaria-tabular text-2xl font-display font-medium text-[#0F2D23]">{value}</p>
            <p className="text-xs text-[#284036] tracking-wide">{label}</p>
          </div>
        ))}
      </div>

      {/* Hábitos de hoy */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-medium text-[#0F2D23]">Hábitos de hoy</h2>
          <a href="/wellness/habitos" className="text-sm text-[#0F2D23] font-medium hover:underline underline-offset-4 flex items-center gap-1">
            Ver todos <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DAILY_HABITS.map((habit) => {
            const done = todayHabitNames.has(habit)
            return (
              <div
                key={habit}
                className={'flex items-center gap-4 p-4 rounded-2xl border transition-colors ' +
                  (done
                    ? 'bg-[#DDE8DE] border-[#0F2D23]/20'
                    : 'bg-white/85 border-[#CBD8CC]')}
              >
                <div className={'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ' +
                  (done ? 'bg-[#0F2D23] text-[#F6F3EA]' : 'bg-[#EFE8DC] text-[#284036]')}>
                  <CheckCircle size={18} aria-hidden="true" />
                </div>
                <span className={'font-medium text-sm ' + (done ? 'text-[#0F2D23]' : 'text-[#284036]')}>
                  {habit}
                </span>
                {done && <span className="ml-auto text-xs text-[#0F2D23] font-semibold">Listo</span>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Contenido recomendado */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-medium text-[#0F2D23]">Biblioteca</h2>
          <Link href="/wellness/biblioteca" className="text-sm text-[#0F2D23] font-medium hover:underline underline-offset-4 flex items-center gap-1">
            Ver todo <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(featured ?? []).map((item) => {
            const Icon = typeIcons[item.type] ?? BookOpen
            return (
              <a
                key={item.id}
                href={'/wellness/biblioteca/' + item.slug}
                className="group bg-white/85 rounded-2xl border border-[#CBD8CC] p-5 space-y-3 hover:border-[#0F2D23]/35 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 bg-[#DDE8DE] rounded-xl flex items-center justify-center">
                    <Icon size={18} className="text-[#0F2D23]" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-[#0F2D23] tracking-wide bg-[#EFE8DC] px-2.5 py-1 rounded-full">
                    {typeLabels[item.type] ?? item.type}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-[#0F2D23] group-hover:text-[#1B4235] transition-colors leading-snug">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-[#284036] mt-1 line-clamp-2">{item.description}</p>
                  )}
                </div>
                {item.duration_minutes && (
                  <p className="balaria-tabular text-xs text-[#284036] font-medium">{item.duration_minutes} min</p>
                )}
              </a>
            )
          })}
        </div>

        {(!featured || featured.length === 0) && (
          <div className="text-center py-16 text-[#284036] space-y-2">
            <BookOpen size={40} className="mx-auto text-[#0F2D23]/55" aria-hidden="true" />
            <p>El contenido llegará pronto</p>
          </div>
        )}
      </div>
    </div>
  )
}
