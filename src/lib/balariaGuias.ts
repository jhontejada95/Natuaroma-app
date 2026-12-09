import rawGuias from '@/lib/balariaContent/guias-por-estado.json'

export type BalariaMoodKey = 'sereno' | 'energia' | 'cargado' | 'cansado'
export type BalariaDayMoment = 'manana' | 'tarde' | 'noche'

export interface BalariaGuiaActividad {
  id: string
  slug: string
  estado: BalariaMoodKey
  momento: BalariaDayMoment
  titulo: string
  minutos: number
  duracionTexto: string
  pasos: string[]
  producto_slug?: string
  aroma_apoyo?: string
  fuentes: string[]
}

export const MOOD_OPTIONS: ReadonlyArray<{ key: BalariaMoodKey; label: string }> = [
  { key: 'sereno', label: 'Sereno' },
  { key: 'energia', label: 'Con energía' },
  { key: 'cargado', label: 'Cargado' },
  { key: 'cansado', label: 'Cansado' },
]

export const MOOD_LABELS: Record<BalariaMoodKey, string> = {
  sereno: 'Sereno',
  energia: 'Con energía',
  cargado: 'Cargado',
  cansado: 'Cansado',
}

export const MOMENT_LABELS: Record<BalariaDayMoment, string> = {
  manana: 'Mañana',
  tarde: 'Tarde',
  noche: 'Noche',
}

export function getDayMoment(hour: number | null): BalariaDayMoment {
  if (hour === null) return 'manana'
  if (hour < 12) return 'manana'
  if (hour < 18) return 'tarde'
  return 'noche'
}

export function moodLabelToKey(label: string): BalariaMoodKey | null {
  const normalized = label.trim().toLowerCase()
  if (normalized === 'sereno') return 'sereno'
  if (
    normalized === 'con energía' ||
    normalized === 'con energia' ||
    normalized === 'con_energia' ||
    normalized === 'energia'
  ) {
    return 'energia'
  }
  if (normalized === 'cargado') return 'cargado'
  if (normalized === 'cansado') return 'cansado'
  return null
}

function normalizeMoment(value: string): BalariaDayMoment {
  if (value === 'tarde') return 'tarde'
  if (value === 'noche') return 'noche'
  return 'manana'
}

export const BALARIA_GUIAS_LIST: ReadonlyArray<BalariaGuiaActividad> = rawGuias.guias.map((item) => {
  const estado = moodLabelToKey(item.estado) || 'sereno'
  const momento = normalizeMoment(item.momento)
  return {
    id: item.slug,
    slug: item.slug,
    estado,
    momento,
    titulo: item.titulo,
    minutos: item.minutos,
    duracionTexto: `${item.minutos} min de lectura`,
    pasos: item.pasos,
    producto_slug: item.producto_slug || undefined,
    aroma_apoyo: item.aroma_apoyo || undefined,
    fuentes: item.fuentes,
  }
})

export const BALARIA_GUIAS: Record<BalariaMoodKey, Record<BalariaDayMoment, BalariaGuiaActividad[]>> = {
  sereno: {
    manana: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'sereno' && g.momento === 'manana'),
    tarde: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'sereno' && g.momento === 'tarde'),
    noche: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'sereno' && g.momento === 'noche'),
  },
  energia: {
    manana: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'energia' && g.momento === 'manana'),
    tarde: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'energia' && g.momento === 'tarde'),
    noche: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'energia' && g.momento === 'noche'),
  },
  cargado: {
    manana: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'cargado' && g.momento === 'manana'),
    tarde: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'cargado' && g.momento === 'tarde'),
    noche: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'cargado' && g.momento === 'noche'),
  },
  cansado: {
    manana: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'cansado' && g.momento === 'manana'),
    tarde: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'cansado' && g.momento === 'tarde'),
    noche: BALARIA_GUIAS_LIST.filter((g) => g.estado === 'cansado' && g.momento === 'noche'),
  },
}

export function getGuiasParaEstado(mood: BalariaMoodKey, moment: BalariaDayMoment): BalariaGuiaActividad[] {
  return BALARIA_GUIAS[mood][moment]
}

export function getGuiaParaEstado(
  mood: BalariaMoodKey,
  moment: BalariaDayMoment,
  variant = 0
): BalariaGuiaActividad {
  const list = BALARIA_GUIAS[mood][moment]
  return list[variant % list.length] || list[0]
}

export function getGuiaById(idOrSlug: string): BalariaGuiaActividad | undefined {
  return BALARIA_GUIAS_LIST.find((g) => g.id === idOrSlug || g.slug === idOrSlug)
}

export function getGuiaImage(slug: string): string {
  return `/balaria/guias/${slug}.webp`
}

export function getBogotaDateParts(now = new Date()): {
  year: number
  month: number
  day: number
  hour: number
  minute: number
} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const rawHour = get('hour')
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: get('minute'),
  }
}

export function getBogotaDayKey(now = new Date()): string {
  const p = getBogotaDateParts(now)
  if (p.hour === 0 && p.minute < 1) {
    const prev = getBogotaDateParts(new Date(now.getTime() - 60_000))
    return `${prev.year}-${String(prev.month).padStart(2, '0')}-${String(prev.day).padStart(2, '0')}`
  }
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

export function getBogotaHour(now = new Date()): number {
  return getBogotaDateParts(now).hour
}

export function getGuiasPorEstado(mood: BalariaMoodKey | 'todas' = 'todas'): ReadonlyArray<BalariaGuiaActividad> {
  if (mood === 'todas') return BALARIA_GUIAS_LIST
  return BALARIA_GUIAS_LIST.filter((g) => g.estado === mood)
}
