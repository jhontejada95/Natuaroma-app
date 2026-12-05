import { createAdminClient } from '@/lib/supabase/admin'
import { BookOpen, Play, Sparkles, Leaf, Clock } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'

const TYPE_CONFIG: Record<string, { label: string; icon: LucideIcon; color: string }> = {
  meditation: { label: 'Meditaciones', icon: Play, color: 'bg-[#DDE8DE] text-[#0F2D23]' },
  guide: { label: 'Guías', icon: BookOpen, color: 'bg-[#E7D7C6] text-[#0F2D23]' },
  habit: { label: 'Hábitos', icon: Sparkles, color: 'bg-[#EFE8DC] text-[#0F2D23]' },
  video: { label: 'Videos', icon: Play, color: 'bg-[#DDE8DE] text-[#0F2D23]' },
  recipe: { label: 'Recetas', icon: Leaf, color: 'bg-[#E7D7C6] text-[#0F2D23]' },
}

export default async function BibliotecaPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>
}) {
  const params = await searchParams
  const supabase = createAdminClient()
  const db = supabase

  let query = db
    .from('wellness_content')
    .select('id, type, title, slug, description, duration_minutes, category, thumbnail_url')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })

  if (params?.tipo) query = query.eq('type', params.tipo)

  const { data: content } = await query

  // Conteo por tipo
  const { data: allContent } = await db
    .from('wellness_content')
    .select('type')
    .eq('is_published', true)

  const counts: Record<string, number> = {}
  ;(allContent ?? []).forEach((c) => {
    counts[c.type] = (counts[c.type] ?? 0) + 1
  })

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      <div>
        <h1 className="text-4xl font-display font-medium text-[#0F2D23]">Biblioteca</h1>
        <p className="text-[#2E473D] mt-1">Respiración, aromas y rituales para acompañarte a tu ritmo.</p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/wellness/biblioteca"
          className={'px-4 py-2 rounded-full text-sm font-medium border transition-colors ' +
            (!params?.tipo
              ? 'bg-[#0F2D23] text-[#F6F3EA] border-[#0F2D23]'
              : 'border-[#CBD8CC] text-[#284036] hover:border-[#0F2D23] hover:text-[#0F2D23]')}
        >
          Todo ({(allContent ?? []).length})
        </Link>
        {Object.entries(TYPE_CONFIG).map(([type, { label, icon: Icon }]) => (
          counts[type] ? (
            <a
              key={type}
              href={'/wellness/biblioteca?tipo=' + type}
              className={'px-4 py-2 rounded-full text-sm font-medium border transition-colors flex items-center gap-1.5 ' +
                (params?.tipo === type
                  ? 'bg-[#0F2D23] text-[#F6F3EA] border-[#0F2D23]'
                  : 'border-[#CBD8CC] text-[#284036] hover:border-[#0F2D23] hover:text-[#0F2D23]')}
            >
              <Icon size={13} aria-hidden="true" />
              {label} ({counts[type]})
            </a>
          ) : null
        ))}
      </div>

      {/* Grid de contenido */}
      {(!content || content.length === 0) ? (
        <div className="text-center py-24 text-[#284036] space-y-3">
          <BookOpen size={48} className="mx-auto text-[#0F2D23]/45" aria-hidden="true" />
          <p className="text-lg font-medium text-[#0F2D23]">Contenido llegando pronto</p>
          <p className="text-sm">Estamos preparando guías y meditaciones para ti</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {content.map((item) => {
            const cfg = TYPE_CONFIG[item.type] ?? { label: item.type, icon: BookOpen, color: 'bg-[#EFE8DC] text-[#0F2D23]' }
            const Icon = cfg.icon
            return (
              <a
                key={item.id}
                href={'/wellness/biblioteca/' + item.slug}
                className="group bg-white/85 rounded-2xl border border-[#CBD8CC] overflow-hidden hover:border-[#0F2D23]/35 transition-colors duration-200 flex flex-col"
              >
                {/* Thumbnail o placeholder */}
                <div className={'h-36 flex items-center justify-center ' + cfg.color}>
                  <Icon size={40} className="opacity-55" aria-hidden="true" />
                </div>

                <div className="p-5 flex flex-col flex-1 gap-3">
                  <div className="flex items-center justify-between">
                    <span className={'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ' + cfg.color}>
                      <Icon size={11} aria-hidden="true" />
                      {cfg.label}
                    </span>
                    {item.duration_minutes && (
                      <span className="balaria-tabular flex items-center gap-1 text-xs text-[#284036]">
                        <Clock size={11} aria-hidden="true" />
                        {item.duration_minutes} min
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#0F2D23] group-hover:text-[#1B4235] transition-colors leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-[#284036] mt-1.5 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                  {item.category && (
                    <p className="text-xs text-[#284036] mt-auto tracking-wide">{item.category}</p>
                  )}
                </div>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
