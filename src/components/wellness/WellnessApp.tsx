'use client'

import Link from 'next/link'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { BalariaIcon, type BalariaIconName } from '@/components/balaria/BalariaIcon'
import { balariaFontClasses } from '@/lib/balaria-fonts'
import { saveUserProduct, removeUserProduct, saveCheckin, signOutWellness, deleteWellnessAccount, getDailyRecords30Days, upsertDailyRecord, recordBalariaEvent, requestBalariaData } from '@/app/wellness/actions'
import { NubariaForms } from './NubariaForms'
import { WellnessBag } from './WellnessBag'
import type { WellnessNews } from '@/lib/wellnessProducts'
import ritualContent from '@/lib/balariaContent/productos-rituales.json'
import editorialContent from '@/lib/balariaContent/novedades.json'
import appText from '@/lib/balariaContent/textos-app.json'
import { BALARIA_GUIAS_LIST, getBogotaDayKey, getBogotaHour, getDayMoment, getGuiaById, getGuiaImage, getGuiaParaEstado, getGuiasParaEstado, getGuiasPorEstado, MOMENT_LABELS, MOOD_LABELS, MOOD_OPTIONS, moodLabelToKey, type BalariaMoodKey } from '@/lib/balariaGuias'
import { createClient } from '@/lib/supabase/client'
import { createContext, useContext, useRef } from 'react'
import type { MemberBenefit } from '@/lib/memberBenefit'
import type { WellnessCatalogItem } from '@/lib/wellnessCatalog'
import { useCartStore } from '@/lib/store/cartStore'
import { CheckoutView } from '@/app/checkout/page'
import { getProductImage, PRODUCT_PLACEHOLDER } from '@/lib/productImages'

const nav: { href: string; label: string; icon: BalariaIconName }[] = [
  { href: '/wellness', label: 'Hoy', icon: 'inicio' },
  { href: '/wellness/productos', label: 'Mis productos', icon: 'aroma' },
  { href: '/wellness/experiencias', label: 'Experiencias', icon: 'respirar' },
  { href: '/wellness/novedades', label: 'Novedades', icon: 'flor' },
  { href: '/wellness/bolsa', label: 'Mi bolsa', icon: 'bolsa' },
  { href: '/wellness/yo', label: 'Yo', icon: 'perfil' },
]

const BIENVENIDA_CARDS: ReadonlyArray<{
  key: string
  label: string
  href: string
  demoScreen: string
  icon: BalariaIconName
  description: string
}> = [
  {
    key: 'hoy',
    label: 'Hoy',
    href: '/wellness',
    demoScreen: 'hoy',
    icon: 'inicio',
    description: 'Tu punto de partida diario: estado del momento, novedades y pausa.',
  },
  {
    key: 'mis-productos',
    label: 'Mis productos',
    href: '/wellness/productos',
    demoScreen: 'productos',
    icon: 'aroma',
    description: 'Tu botica personal con guías de uso seguro y rituales por producto.',
  },
  {
    key: 'experiencias',
    label: 'Experiencias',
    href: '/wellness/experiencias',
    demoScreen: 'experiencias',
    icon: 'respirar',
    description: 'Respiración guiada y audios breves para pausar a tu ritmo.',
  },
  {
    key: 'novedades',
    label: 'Novedades',
    href: '/wellness/novedades',
    demoScreen: 'novedades',
    icon: 'flor',
    description: 'Recetas, ideas para el hogar, lanzamientos e historias de Salento.',
  },
  {
    key: 'mi-bolsa',
    label: 'Mi bolsa',
    href: '/wellness/bolsa',
    demoScreen: 'bolsa',
    icon: 'bolsa',
    description: 'Repón tus productos Natuaroma desde la app.',
  },
  {
    key: 'yo',
    label: 'Yo',
    href: '/wellness/yo',
    demoScreen: 'yo',
    icon: 'perfil',
    description: 'Tu constancia semanal, diario breve, preferencias y privacidad.',
  },
]
const productImages: Record<string,string> = {
  'aceite-esencial-eucalipto':'aceite-eucalipto', 'aceite-esencial-lavanda':'aceite-lavanda',
  'aceite-esencial-naranja':'aceite-naranja', 'aceite-esencial-romero':'aceite-romero',
  'aceite-oregano':'aceite-oregano', 'ambientador-siete-yerbas':'ambientador-siete-yerbas',
  'aromatica-limoncillo':'aromatica-limoncillo', 'brillador-multiusos':'brillador',
}
const SLUG_ALIASES: Record<string, string> = {
  'aceite-eucalipto': 'aceite-esencial-eucalipto',
  'aceite-lavanda': 'aceite-esencial-lavanda',
  'aceite-naranja': 'aceite-esencial-naranja',
  'aceite-romero': 'aceite-esencial-romero',
  'brillador': 'brillador-multiusos',
}
function normalizeProductSlug(slug: string): string {
  return SLUG_ALIASES[slug] || slug
}
export const products = ritualContent.productos.map(p => ({
  slug: p.slug, name: p.nombre, image: '/products/' + productImages[p.slug] + '.webp',
  category: p.categoria, presentation: p.presentacion,
  type: p.categoria + ' · ' + p.presentacion, note: p.frase_gancho,
  precautions: p.precauciones, uses: p.usos_cotidianos, rituals: p.rituales,
  combinations: p.combinaciones || [],
  linkedNews: p.recetas_e_ideas_enlazadas || [],
}))
function resolveCatalogImage(item: WellnessCatalogItem): string {
  const local = getProductImage(item.image_url ? [item.image_url] : null, `${item.slug} ${item.name}`)
  if (local !== PRODUCT_PLACEHOLDER) return local
  const byProduct = products.find(p => p.slug === normalizeProductSlug(item.slug))
  if (byProduct) return byProduct.image
  if (item.image_url && (item.image_url.startsWith('https://') || item.image_url.startsWith('/'))) return item.image_url
  return PRODUCT_PLACEHOLDER
}
function getCatalogPresentation(item: WellnessCatalogItem): string {
  const bySlug = products.find(p => p.slug === normalizeProductSlug(item.slug))
  if (bySlug) return bySlug.presentation
  const normalizedName = item.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const byName = products.find(p => {
    const prodName = p.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    return normalizedName.includes(prodName) || prodName.includes(normalizedName)
  })
  return byName?.presentation || ''
}
const BenefitContext = createContext<MemberBenefit>({ enabled: false, percent: 0 })
type Member = {
  id: string
  email: string
  createdAt: string
  firstName?: string
  lastName?: string
  fullName?: string
  onboarded?: boolean
}
const MemberContext = createContext<Member | null>(null)
const tracks = [
  { slug: 'aromas-espacio', title: 'Aromas para tu espacio', src: '/audio/aromas-espacio.mp3', duration: '1:18' },
  { slug: 'soltar-hombros', title: 'Soltar hombros y cuello', src: '/audio/soltar-hombros.mp3', duration: '1:30' },
  { slug: 'cierre-tranquilo', title: 'Cierre tranquilo', src: '/audio/cierre-tranquilo.mp3', duration: '1:23' },
]
const BREATHING_GUIDE_LINES = [
  'Inhala despacio por la nariz durante 4 segundos.',
  'Sostén el aire con suavidad durante 4 segundos.',
  'Exhala largo y sin apuro durante 6 segundos.',
  'Repite el ritmo mientras el audio te acompaña, sin forzar el cuerpo.',
]

type EditorialBlock =
  | { tipo: 'texto'; contenido: string }
  | { tipo: 'subtitulo'; contenido: string }
  | { tipo: 'lista'; ordenada: boolean; items: string[] }
  | { tipo: 'cita'; contenido: string; etiqueta?: string }
  | { tipo: 'imagen'; src: string; alt: string; caption?: string; contained?: boolean; href?: string }
  | { tipo: 'enlace_interno'; texto: string; href: string; detalle?: string; image?: string }
  | { tipo: 'enlace_externo'; texto: string; url: string; detalle?: string }

type EditorialEntry = (typeof editorialContent.novedades)[number] & {
  imagen?: string | null
  bloques?: EditorialBlock[]
}

function getEditorialMedia(item: EditorialEntry) {
  const bannerImage = typeof item.imagen === 'string' && item.imagen.trim() ? item.imagen.trim() : null
  const linkedProducts = (item.productos_enlazados || [])
    .map(slug => products.find(p => p.slug === normalizeProductSlug(slug)))
    .filter((p): p is typeof products[number] => Boolean(p))
  return {
    bannerImage,
    productImage: linkedProducts[0]?.image || products[0]?.image || '/products/aceite-lavanda.webp',
    linkedProducts,
  }
}

function buildEditorialBlocks(entry?: EditorialEntry, dbNews?: WellnessNews): EditorialBlock[] {
  if (entry?.bloques && Array.isArray(entry.bloques) && entry.bloques.length > 0) {
    return entry.bloques
  }
  const rawBody = (entry?.cuerpo || dbNews?.body || '').replace(/\r\n?/g, '\n')
  const chunks = rawBody.split(/\n{2,}/).map(part => part.trim()).filter(Boolean)
  const blocks: EditorialBlock[] = []
  const media = entry ? getEditorialMedia(entry) : null
  let insertedSecondaryImage = false

  chunks.forEach((chunk, index) => {
    const lines = chunk.split('\n').map(l => l.trim()).filter(Boolean)
    const firstLine = lines[0] || ''
    const restLines = lines.slice(1)
    const isListOnly = lines.length >= 1 && lines.every(l => /^(\d+\.|-)\s+/.test(l))
    const hasHeadingAndList = lines.length > 1 && restLines.every(l => /^(\d+\.|-)\s+/.test(l))

    if (/^(Cuidado del producto|Consejo de conservación|Uso seguro|Precauciones|Recordatorio de uso seguro|Idea adicional)/i.test(chunk)) {
      const colonIdx = chunk.indexOf(':')
      if (colonIdx > 0 && colonIdx < 48) {
        blocks.push({
          tipo: 'cita',
          etiqueta: chunk.slice(0, colonIdx).trim(),
          contenido: chunk.slice(colonIdx + 1).trim(),
        })
      } else {
        blocks.push({ tipo: 'cita', contenido: chunk })
      }
      return
    }

    if (hasHeadingAndList) {
      blocks.push({ tipo: 'subtitulo', contenido: firstLine.replace(/:$/, '') })
      const ordenada = /^\d+\./.test(restLines[0] || '')
      blocks.push({
        tipo: 'lista',
        ordenada,
        items: restLines.map(l => l.replace(/^(\d+\.|-)\s+/, '').trim()),
      })
    } else if (isListOnly) {
      const ordenada = /^\d+\./.test(firstLine)
      blocks.push({
        tipo: 'lista',
        ordenada,
        items: lines.map(l => l.replace(/^(\d+\.|-)\s+/, '').trim()),
      })
    } else if (index === 0 && chunks.length >= 3) {
      blocks.push({ tipo: 'cita', contenido: chunk })
    } else {
      const urlMatch = chunk.match(/https:\/\/[^\s)]+/)
      blocks.push({ tipo: 'texto', contenido: chunk })
      if (urlMatch) {
        blocks.push({
          tipo: 'enlace_externo',
          texto: 'Abrir recurso relacionado',
          url: urlMatch[0],
          detalle: urlMatch[0].replace(/^https:\/\//, ''),
        })
      }
    }

    if (!insertedSecondaryImage && index === 1 && media && media.linkedProducts.length > 1) {
      const secondProd = media.linkedProducts[1]
      blocks.push({
        tipo: 'imagen',
        src: secondProd.image,
        alt: secondProd.name,
        caption: `${secondProd.name} · ${secondProd.presentation} — ${secondProd.note}`,
        contained: true,
        href: '/wellness/producto/' + secondProd.slug,
      })
      insertedSecondaryImage = true
    }
  })

  if (rawBody.toLowerCase().includes('cierre tranquilo')) {
    blocks.push({
      tipo: 'enlace_interno',
      texto: 'Escuchar audio: Cierre tranquilo',
      detalle: 'Audio guiado · Experiencia con audífonos en Balaria',
      href: '/wellness/experiencias/audio/cierre-tranquilo?from=novedades',
    })
  }

  if (media?.linkedProducts.length) {
    media.linkedProducts.forEach(prod => {
      blocks.push({
        tipo: 'enlace_interno',
        texto: prod.name,
        detalle: `${prod.type} · Ver usos y rituales`,
        href: '/wellness/producto/' + prod.slug,
        image: prod.image,
      })
    })
  }

  return blocks
}
const EMPTY_OWNED: string[] = []
type DailyRecord = { date: string; mood?: string; rest?: string; journal?: string; habit?: boolean; points?: number }
type LocalProfile = {
  name: string
  firstName: string
  lastName: string
  preferences: string[]
  onboarded: boolean
  records: DailyRecord[]
  points: number
  allowPersonalization?: boolean
  allowMarketingEmails?: boolean
}
const emptyProfile = (): LocalProfile => ({
  name: '',
  firstName: '',
  lastName: '',
  preferences: [],
  onboarded: false,
  records: [],
  points: 0,
  allowPersonalization: true,
  allowMarketingEmails: false,
})
const formatUtcIso = (date: Date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
const parseIsoUtc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1))
}
const today = () => getBogotaDayKey()

interface VoiceAnalyserNodeSet {
  ctx: AudioContext
  analyser: AnalyserNode
  data: Uint8Array<ArrayBuffer>
}
const audioAnalyserMap = new WeakMap<HTMLAudioElement, VoiceAnalyserNodeSet>()

function getOrCreateAudioAnalyser(el: HTMLAudioElement): VoiceAnalyserNodeSet | null {
  const existing = audioAnalyserMap.get(el)
  if (existing) return existing
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    const ctx = new AudioCtx()
    const source = ctx.createMediaElementSource(el)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.82
    source.connect(analyser)
    analyser.connect(ctx.destination)
    const data = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
    const bundle: VoiceAnalyserNodeSet = { ctx, analyser, data }
    audioAnalyserMap.set(el, bundle)
    return bundle
  } catch {
    return null
  }
}
function splitFullName(full: string): { firstName: string; lastName: string } {
  const parts = full.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return { firstName: '', lastName: '' }
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') }
}
function getInitials(firstName: string, lastName: string, fallbackName = ''): string {
  const first = firstName.trim()
  const last = lastName.trim()
  if (first && last) return (Array.from(first)[0] + Array.from(last)[0]).toUpperCase()
  const parts = fallbackName.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (Array.from(parts[0])[0] + Array.from(parts[parts.length - 1])[0]).toUpperCase()
  if (first) return Array.from(first)[0].toUpperCase()
  if (parts.length === 1) return Array.from(parts[0])[0].toUpperCase()
  return ''
}
const WEEK_LABELS: ReadonlyArray<{ short: string; full: string }> = [
  { short: 'L', full: 'Lunes' },
  { short: 'M', full: 'Martes' },
  { short: 'M', full: 'Miércoles' },
  { short: 'J', full: 'Jueves' },
  { short: 'V', full: 'Viernes' },
  { short: 'S', full: 'Sábado' },
  { short: 'D', full: 'Domingo' },
]
function getCurrentWeekDots(records: DailyRecord[]) {
  const completedDates = new Set(
    records
      .filter(record => record.mood || record.rest || record.journal || record.habit)
      .map(record => record.date)
  )
  const todayIso = today()
  const nowUtc = parseIsoUtc(todayIso)
  const dayOfWeek = (nowUtc.getUTCDay() + 6) % 7 // 0 = Monday ... 6 = Sunday
  const monday = new Date(Date.UTC(nowUtc.getUTCFullYear(), nowUtc.getUTCMonth(), nowUtc.getUTCDate() - dayOfWeek))
  return WEEK_LABELS.map((meta, offset) => {
    const d = new Date(Date.UTC(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate() + offset))
    const iso = formatUtcIso(d)
    return {
      iso,
      short: meta.short,
      full: meta.full,
      done: completedDates.has(iso),
      isToday: iso === todayIso,
    }
  })
}
function streakOf(records: DailyRecord[]) {
  const days = new Set(records.filter(record => record.mood || record.rest || record.journal || record.habit).map(record => record.date))
  const todayIso = today()
  const date = parseIsoUtc(todayIso)
  if (!days.has(todayIso)) date.setUTCDate(date.getUTCDate() - 1)
  let streak = 0
  while (days.has(formatUtcIso(date))) { streak++; date.setUTCDate(date.getUTCDate() - 1) }
  return streak
}
const ONBOARDING_SEEN_PREFIX = 'balaria-bienvenida-vista-'
function hasSeenOnboardingLocal(id: string): boolean {
  try {
    if (localStorage.getItem(ONBOARDING_SEEN_PREFIX + id) === '1') return true
    const raw = JSON.parse(localStorage.getItem('balaria-profile-' + id) || '{}') as Partial<LocalProfile>
    return Boolean(raw.onboarded)
  } catch {
    return false
  }
}
function persistOnboardingSeenLocal(id: string): void {
  try {
    localStorage.setItem(ONBOARDING_SEEN_PREFIX + id, '1')
    const raw = JSON.parse(localStorage.getItem('balaria-profile-' + id) || '{}') as Partial<LocalProfile>
    localStorage.setItem('balaria-profile-' + id, JSON.stringify({ ...emptyProfile(), ...raw, onboarded: true }))
  } catch {
    // Sin acceso a localStorage (navegación privada estricta)
  }
}
function readProfile(id: string, member: Member | null): LocalProfile {
  let raw: Partial<LocalProfile> = {}
  try { raw = JSON.parse(localStorage.getItem('balaria-profile-' + id) || '{}') } catch { raw = {} }
  const merged = { ...emptyProfile(), ...raw }
  const fromLegacy = splitFullName(merged.name || member?.fullName || '')
  const firstName = (merged.firstName || member?.firstName || fromLegacy.firstName || '').trim()
  const lastName = (merged.lastName || member?.lastName || fromLegacy.lastName || '').trim()
  const name = [firstName, lastName].filter(Boolean).join(' ') || merged.name.trim()
  const onboarded = Boolean(merged.onboarded || member?.onboarded || hasSeenOnboardingLocal(id))
  return { ...merged, firstName, lastName, name, onboarded }
}
function Icon({ name, size = 22 }: { name: BalariaIconName; size?: number }) { return <BalariaIcon name={name} size={size} /> }
function BalariaBrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={'wellness-brand-wordmark ' + className}>
      <img src="/balaria/logos/horizontal-principal.svg" alt="Balaria" className="wellness-logo-light" />
      <img src="/balaria/logos/horizontal-negativo.svg" alt="Balaria" className="wellness-logo-dark" />
    </span>
  )
}

const emptySubscribe = () => () => {}
function subscribeTheme(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener('balaria-theme-change', callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener('balaria-theme-change', callback)
  }
}
function getStoredTheme() {
  try { return localStorage.getItem('balaria-theme') || 'automatico' } catch { return 'automatico' }
}
function setThemeTransitionAttr(active: boolean) {
  if (active) document.documentElement.setAttribute('data-balaria-theme-transition', 'true')
  else document.documentElement.removeAttribute('data-balaria-theme-transition')
}

export function WellnessShell({ children, publicPage, benefit, member }: { children: React.ReactNode; publicPage: boolean; benefit: MemberBenefit; member: Member | null }) {
  const pathname = usePathname()
  const search = useSearchParams()
  const theme = useSyncExternalStore(subscribeTheme, getStoredTheme, () => 'automatico')
  const [playing, setPlaying] = useState('')
  const [cartToast, setCartToast] = useState('')
  const [cartPulse, setCartPulse] = useState(false)
  const toastTimerRef = useRef<number | null>(null)
  const pulseTimerRef = useRef<number | null>(null)
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false)
  const cartCount = useCartStore(s => s.items.reduce((sum, item) => sum + item.quantity, 0))
  const previousPath = useRef(pathname)
  const [direction, setDirection] = useState<'tab-forward'|'tab-back'|'push'|'pop'>('tab-forward')
  useEffect(() => { const prev = previousPath.current; if (prev !== pathname) { if (!nav.some(item => item.href === pathname)) setDirection(pathname.length < prev.length ? 'pop' : 'push'); previousPath.current = pathname } }, [pathname])
  useEffect(() => { const update = (e: Event) => setPlaying((e as CustomEvent<string>).detail); window.addEventListener('balaria-playing', update); return () => window.removeEventListener('balaria-playing', update) }, [])
  useEffect(() => {
    const onCartAdded = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail || 'Producto'
      setCartToast(detail)
      setCartPulse(true)
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current)
      toastTimerRef.current = window.setTimeout(() => setCartToast(''), 2800)
      pulseTimerRef.current = window.setTimeout(() => setCartPulse(false), 520)
    }
    window.addEventListener('natuaroma:cart-added', onCartAdded)
    return () => {
      window.removeEventListener('natuaroma:cart-added', onCartAdded)
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current)
    }
  }, [])
  const selected = theme === 'automatico' ? 'auto' : theme
  const isDemo = pathname === '/wellness/demo'
  const demoScreen = search.get('screen') || 'hoy'
  const active = isDemo
    ? (['producto', 'registrar', 'catalogo'].includes(demoScreen)
      ? '/wellness/productos'
      : ['bolsa', 'compra'].includes(demoScreen)
        ? '/wellness/bolsa'
        : demoScreen === 'nubaria' || demoScreen === 'receta'
          ? '/wellness/novedades'
          : demoScreen === 'guia'
            ? '/wellness/experiencias'
            : demoScreen === 'privacidad' || demoScreen === 'solicitar-datos'
              ? '/wellness/yo'
              : nav.find(item => item.href.endsWith(demoScreen))?.href || '/wellness')
    : (pathname.startsWith('/wellness/producto/') || ['/wellness/registrar', '/wellness/catalogo'].includes(pathname)
      ? '/wellness/productos'
      : ['/wellness/bolsa', '/wellness/compra'].includes(pathname)
        ? '/wellness/bolsa'
        : pathname === '/wellness/nubaria'
          ? '/wellness/novedades'
          : pathname.startsWith('/wellness/privacidad') || pathname.startsWith('/wellness/yo/privacidad')
            ? '/wellness/yo'
            : nav.findLast(item => pathname === item.href || (item.href !== '/wellness' && pathname.startsWith(item.href + '/')))?.href || '/wellness')
  const immersive = pathname.includes('/experiencias/respiracion') || pathname.includes('/experiencias/audio') || (isDemo && ['respiracion', 'audio'].includes(demoScreen))
  const navAvailable = !publicPage || isDemo
  const showNav = navAvailable && !immersive
  const navHref = (href: string) => isDemo ? '/wellness/demo?screen=' + (href === '/wellness' ? 'hoy' : href.split('/').pop()) : href
  const showCatalogShortcut = showNav && (
    isDemo
      ? ['hoy', 'productos', 'bolsa'].includes(demoScreen)
      : ['/wellness', '/wellness/productos', '/wellness/bolsa'].includes(pathname)
  )
  const bagHref = navHref('/wellness/bolsa')
  const showFloatingBag = showNav && mounted && cartCount > 0 && (
    pathname === '/wellness/catalogo' ||
    pathname.startsWith('/wellness/producto/') ||
    (isDemo && ['catalogo', 'producto'].includes(demoScreen))
  )
  const selectTab = (href: string) => {
    if (member && !isDemo && pathname.startsWith('/wellness/bienvenida')) {
      persistOnboardingSeenLocal(member.id)
      void createClient().auth.updateUser({ data: { balaria_onboarded: true } }).catch(() => {})
    }
    setDirection(nav.findIndex(item => item.href === href) >= nav.findIndex(item => item.href === active) ? 'tab-forward' : 'tab-back')
  }
  useEffect(() => {
    const root = document.querySelector('.wellness-root')
    if (root) root.setAttribute('data-theme', selected)
  }, [selected])
  const homeHref = isDemo ? '/wellness/demo?screen=hoy' : '/wellness'
  return <MemberContext.Provider value={member}><BenefitContext.Provider value={benefit}><div className={'wellness-root ' + balariaFontClasses} data-theme={selected} data-immersive={immersive || undefined} data-auth={pathname.startsWith('/wellness/login') || pathname.startsWith('/wellness/activar') || pathname.startsWith('/wellness/acceso') ? 'true' : undefined}>
    <header className="wellness-header">
      <Link href={homeHref} onClick={() => selectTab('/wellness')} aria-label="Balaria, ir a Hoy" className="wellness-brand">
        <BalariaBrandMark />
      </Link>
      {showCatalogShortcut && (
        <Link href={navHref('/wellness/catalogo')} className="wellness-header-catalog">
          <Icon name="tienda" size={16} />
          <span>Catálogo</span>
        </Link>
      )}
    </header>
    {showNav && <aside className="wellness-rail">
      <Link href={homeHref} onClick={() => selectTab('/wellness')} aria-label="Balaria, ir a Hoy" className="wellness-rail-brand">
        <BalariaBrandMark />
      </Link>
      <nav aria-label="Navegación principal">
        {nav.map(item => (
          <Link key={item.href} href={navHref(item.href)} onClick={() => selectTab(item.href)} aria-current={active === item.href ? 'page' : undefined}>
            <span className="wellness-rail-icon">
              <Icon name={item.icon} size={20} />
              {mounted && item.href === '/wellness/bolsa' && cartCount > 0 && <em className={'wellness-nav-badge' + (cartPulse ? ' is-pulsing' : '')} aria-label={`${cartCount} en tu bolsa`}>{cartCount}</em>}
            </span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>}
    <main key={pathname + search.toString()} data-direction={direction} className={showNav ? 'wellness-main with-nav' : 'wellness-main'}>{children}</main>
    {cartToast && !immersive && (
      <div className="wellness-cart-toast" role="status" aria-live="polite">
        <span className="wellness-cart-toast-icon" aria-hidden="true"><Icon name="confirmar" size={16} /></span>
        <span className="wellness-cart-toast-text"><strong>Agregado a tu bolsa</strong><small>{cartToast}</small></span>
        <Link href={bagHref} className="wellness-cart-toast-link">Ver bolsa →</Link>
      </div>
    )}
    {showFloatingBag && !cartToast && (
      <Link href={bagHref} className="wellness-floating-bag" aria-label={`Ver mi bolsa, ${cartCount} productos`}>
        <Icon name="bolsa" size={18} />
        <span>Ver mi bolsa</span>
        <em>{cartCount}</em>
      </Link>
    )}
    {playing && !immersive && <div className="wellness-mini"><span>{playing}</span><button onClick={() => { document.querySelector<HTMLAudioElement>('#wellness-audio')?.pause(); setPlaying('') }} aria-label="Pausar audio"><Icon name="pausa" /></button></div>}
    <audio id="wellness-audio" preload="metadata" onEnded={() => setPlaying('')} />
    {navAvailable && <nav className="wellness-bottom" aria-label="Navegación principal" aria-hidden={immersive} inert={immersive}>
      {nav.map(item => (
        <Link key={item.href} href={navHref(item.href)} onClick={() => selectTab(item.href)} aria-current={active === item.href ? 'page' : undefined}>
          <span className="wellness-nav-icon">
            <Icon name={item.icon} size={19} />
            {mounted && item.href === '/wellness/bolsa' && cartCount > 0 && <em className={'wellness-nav-badge' + (cartPulse ? ' is-pulsing' : '')} aria-label={`${cartCount} en tu bolsa`}>{cartCount}</em>}
          </span>
          <span className="wellness-nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>}
  </div></BenefitContext.Provider></MemberContext.Provider>
}

function Title({ eyebrow, children, intro, action }: { eyebrow?: string; children: React.ReactNode; intro?: string; action?: React.ReactNode }) {
  return (
    <div className="wellness-title">
      <div className="wellness-title-row">
        <div className="wellness-title-main">
          {eyebrow && <p className="wellness-eyebrow">{eyebrow}</p>}
          <h1>{children}</h1>
        </div>
        {action && <div className="wellness-title-action">{action}</div>}
      </div>
      {intro && <p>{intro}</p>}
    </div>
  )
}
function Card({ children, tone = '' }: { children: React.ReactNode; tone?: string }) { return <section className={'wellness-card ' + tone}>{children}</section> }
function ProductCard({ product }: { product: typeof products[number] }) {
  return (
    <Link className="wellness-product" href={'/wellness/producto/' + product.slug}>
      <div className="wellness-product-photo">
        <div className="wellness-product-photo-inner">
          <img src={product.image} alt={product.name} />
        </div>
      </div>
      <div>
        <small>{product.type}</small>
        <h3>{product.name}</h3>
        <span>Conocer producto →</span>
      </div>
    </Link>
  )
}
function TrackCard({ track }: { track: typeof tracks[number] }) { return <Link className="wellness-row" href={'/wellness/experiencias/audio/' + track.slug + '?from=experiencias'}><span className="wellness-row-icon"><Icon name="sonido" /></span><span><strong>{track.title}</strong><small>{track.duration} · Audio guiado</small></span><span aria-hidden="true">→</span></Link> }

function NubariaCard() {
  return (
    <Link className="wellness-nubaria" href="/wellness/nubaria">
      <span className="wellness-nubaria-media" aria-hidden="true" />
      <small>Nueva área</small>
      <h2>Nubaria</h2>
      <span className="wellness-nubaria-cta">
        Un lugar que imaginamos <span className="wellness-nowrap">contigo →</span>
      </span>
    </Link>
  )
}

interface CarouselItem {
  slug: string
  eyebrow: string
  title: string
  cta: string
  bannerImage?: string | null
  productImage?: string | null
}

function NewsCarousel({ news }: { news: WellnessNews[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeSlide, setActiveSlide] = useState(0)

  const seen = new Set<string>()
  const slides: CarouselItem[] = []
  if (news.length > 0) {
    for (const item of news) {
      if (seen.has(item.slug)) continue
      seen.add(item.slug)
      const img = item.image_url?.trim() || null
      slides.push({
        slug: item.slug,
        eyebrow: 'Novedades',
        title: item.title,
        cta: 'Leer novedad',
        bannerImage: img,
        productImage: img ? null : products[0]?.image || '/products/aceite-lavanda.webp',
      })
    }
  } else {
    for (const item of editorialContent.novedades) {
      if (seen.has(item.slug)) continue
      seen.add(item.slug)
      const linkedSlug = item.productos_enlazados?.[0]
      const linkedProduct = linkedSlug ? products.find(p => p.slug === linkedSlug) : undefined
      slides.push({
        slug: item.slug,
        eyebrow: item.categoria,
        title: item.titulo,
        cta: item.cta_texto || 'Leer más',
        bannerImage: null,
        productImage: linkedProduct?.image || '/products/aceite-lavanda.webp',
      })
    }
  }

  if (!slides.length) return null

  const scrollToSlide = (index: number) => {
    const el = trackRef.current
    if (!el) return
    const clamped = Math.max(0, Math.min(slides.length - 1, index))
    const child = el.children[clamped] as HTMLElement | undefined
    if (child) {
      el.scrollTo({ left: child.offsetLeft, behavior: 'smooth' })
      setActiveSlide(clamped)
    }
  }

  const handleScroll = () => {
    const el = trackRef.current
    if (!el || !el.clientWidth) return
    const idx = Math.round(el.scrollLeft / (el.clientWidth * 0.88))
    setActiveSlide(Math.max(0, Math.min(slides.length - 1, idx)))
  }

  return (
    <div className="wellness-news-carousel-wrap">
      <div
        ref={trackRef}
        className="wellness-news-carousel"
        onScroll={handleScroll}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Novedades de Balaria"
      >
        {slides.map(slide => (
          <Link key={slide.slug} href={'/wellness/novedades/' + slide.slug} className={'wellness-news-slide ' + (slide.bannerImage ? 'has-banner' : 'has-product')}>
            {slide.bannerImage && (
              <span
                className="wellness-news-media"
                aria-hidden="true"
                style={{ backgroundImage: `url(${slide.bannerImage})` }}
              />
            )}
            <div className="wellness-news-copy">
              <small>{slide.eyebrow}</small>
              <h3>{slide.title}</h3>
              <span className="wellness-nubaria-cta">
                <span className="wellness-nowrap">{slide.cta} →</span>
              </span>
            </div>
            {!slide.bannerImage && slide.productImage && (
              <div className="wellness-news-product-frame" aria-hidden="true">
                <img src={slide.productImage} alt="" />
              </div>
            )}
          </Link>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="wellness-carousel-controls">
          <div className="wellness-carousel-dots" aria-hidden="true">
            {slides.map((slide, idx) => (
              <button
                key={slide.slug}
                type="button"
                tabIndex={-1}
                className={idx === activeSlide ? 'active' : ''}
                onClick={() => scrollToSlide(idx)}
                aria-label={`Ir a novedad ${idx + 1}`}
              />
            ))}
          </div>
          <div className="wellness-carousel-arrows">
            <button type="button" onClick={() => scrollToSlide(activeSlide - 1)} disabled={activeSlide === 0} aria-label="Novedad anterior">←</button>
            <button type="button" onClick={() => scrollToSlide(activeSlide + 1)} disabled={activeSlide === slides.length - 1} aria-label="Siguiente novedad">→</button>
          </div>
        </div>
      )}
    </div>
  )
}

export function WellnessScreen({
  screen,
  slug,
  demo = false,
  initialOwned = EMPTY_OWNED,
  authenticated = false,
  news = [],
  catalog = [],
  bienvenidaPreviews,
}: {
  screen: string
  slug?: string
  demo?: boolean
  initialOwned?: string[]
  authenticated?: boolean
  news?: WellnessNews[]
  catalog?: WellnessCatalogItem[]
  bienvenidaPreviews?: Record<string, string>
}) {
  const benefit = useContext(BenefitContext)
  const member = useContext(MemberContext)
  const addToCart = useCartStore(s => s.addItem)
  const cartCount = useCartStore(s => s.items.reduce((sum, item) => sum + item.quantity, 0))
  const params = useSearchParams()
  const router = useRouter()
  const [owned, setOwned] = useState<string[]>([])
  const [mood, setMood] = useState('')
  const [changingMood, setChangingMood] = useState(false)
  const [dayKey, setDayKey] = useState(() => today())
  const [step, setStep] = useState(0)
  const [acquiredAt, setAcquiredAt] = useState('')
  const [showPurchaseModule, setShowPurchaseModule] = useState(params.get('registrar') === '1')
  const [purchaseNotice, setPurchaseNotice] = useState('')
  const [justAddedId, setJustAddedId] = useState('')
  const [theme, setTheme] = useState('automatico')
  const [profile, setProfile] = useState<LocalProfile>(emptyProfile)
  const [journalDraft, setJournalDraft] = useState('')
  const [rest, setRest] = useState('')
  const [editingProfile, setEditingProfile] = useState(false)
  const [experienceFilter, setExperienceFilter] = useState<'todas' | 'respiracion' | 'audios' | 'guias'>('todas')
  const [guideStateFilter, setGuideStateFilter] = useState<'todas' | BalariaMoodKey>('todas')
  const [showScript, setShowScript] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)
  const [seekTime, setSeekTime] = useState(0)
  const pendingSeekRef = useRef<number | null>(null)
  const orbRef = useRef<HTMLDivElement | null>(null)
  const openedGuideEventRef = useRef('')
  const startedExperienceRef = useRef('')
  const [profileFirstName, setProfileFirstName] = useState('')
  const [profileLastName, setProfileLastName] = useState('')
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0)
  const [deleteConfirmed, setDeleteConfirmed] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteMessage, setDeleteMessage] = useState('')
  const [dataRequestEmail, setDataRequestEmail] = useState(member?.email || '')
  const [dataRequestBusy, setDataRequestBusy] = useState(false)
  const [dataRequestStatus, setDataRequestStatus] = useState<{ ok: boolean; message: string } | null>(null)
  const profileKey = member?.id || 'demo'
  const updateProfile = (patch: Partial<LocalProfile>) => setProfile(current => {
    const next = { ...current, ...patch }
    if (member) localStorage.setItem('balaria-profile-' + profileKey, JSON.stringify(next))
    return next
  })
  const updateRecord = (patch: Partial<DailyRecord>) => {
    const todayIso = today()
    let dayPointsForDb = 5
    setProfile(current => {
      const records = [...current.records]
      const index = records.findIndex(record => record.date === todayIso)
      const before = index >= 0 ? records[index] : { date: todayIso }
      const beforeHadActivity = Boolean(before.mood || before.habit || before.rest || before.journal)
      const nextRecord: DailyRecord = { ...before, ...patch }
      const nextHasActivity = Boolean(nextRecord.mood || nextRecord.habit || nextRecord.rest || nextRecord.journal)
      const dayPoints = Math.max(before.points ?? (beforeHadActivity ? 5 : 0), nextHasActivity ? 5 : 0)
      dayPointsForDb = dayPoints
      nextRecord.points = dayPoints
      if (index >= 0) records[index] = nextRecord
      else records.unshift(nextRecord)
      const nextPoints = !beforeHadActivity && nextHasActivity ? current.points + 5 : current.points
      const next = { ...current, records, points: nextPoints }
      if (member) localStorage.setItem('balaria-profile-' + profileKey, JSON.stringify(next))
      return next
    })
    if (member && !demo) {
      void upsertDailyRecord({
        recorded_on: todayIso,
        mood: patch.mood !== undefined ? (patch.mood || null) : undefined,
        rest: patch.rest !== undefined ? (patch.rest || null) : undefined,
        journal: patch.journal !== undefined ? (patch.journal.trim().slice(0, 1000) || null) : undefined,
        habit_completed: patch.habit !== undefined ? Boolean(patch.habit) : undefined,
        points_awarded: dayPointsForDb,
      }).catch(() => {})
    }
  }
  const updateRecordRef = useRef(updateRecord)
  useEffect(() => { updateRecordRef.current = updateRecord })
  const chooseTheme = (id: string, trigger: HTMLElement) => {
    const apply = () => {
      setTheme(id)
      localStorage.setItem('balaria-theme', id)
      document.documentElement.setAttribute('data-balaria-theme', id)
      document.querySelector('.wellness-root')?.setAttribute('data-theme', id === 'automatico' ? 'auto' : id)
      window.dispatchEvent(new Event('balaria-theme-change'))
    }
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return }
    const rect = trigger.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    setThemeTransitionAttr(true)
    const transition = document.startViewTransition(apply)
    void transition.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {})
    void transition.finished.finally(() => { setThemeTransitionAttr(false) })
  }
  const [loaded, setLoaded] = useState(false)
  const hour = useSyncExternalStore(emptySubscribe, () => getBogotaHour(), () => null)
  const timeGreeting = hour === null ? appText.saludos_por_momento.manana : hour < 5 ? appText.saludos_por_momento.madrugada : hour < 12 ? appText.saludos_por_momento.manana : hour < 18 ? appText.saludos_por_momento.tarde : appText.saludos_por_momento.noche
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  useEffect(() => {
    const syncDay = () => {
      const current = today()
      setDayKey(prev => (prev === current ? prev : current))
    }
    const interval = window.setInterval(syncDay, 30_000)
    document.addEventListener('visibilitychange', syncDay)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', syncDay)
    }
  }, [])
  useEffect(() => {
    let activeEffect = true
    queueMicrotask(() => {
      if (!activeEffect) return
      const saved = readProfile(profileKey, member)
      setProfile(saved)
      setProfileFirstName(saved.firstName)
      setProfileLastName(saved.lastName)
      const record = saved.records.find(item => item.date === dayKey)
      setMood(record?.mood || ''); setRest(record?.rest || ''); setJournalDraft(record?.journal || '')
      setChangingMood(false)
      let localOwned: string[] = []
      try { localOwned = JSON.parse(localStorage.getItem('balaria-owned-' + profileKey) || '[]') } catch { /* clean fallback */ }
      setOwned([...new Set([...initialOwned, ...localOwned].map(normalizeProductSlug))])
      setTheme(getStoredTheme())
      setLoaded(true)
    })
    return () => { activeEffect = false }
  }, [dayKey, initialOwned, member, profileKey])
  useEffect(() => {
    if (!member || demo || !['hoy', 'yo', 'respiracion', 'audio'].includes(screen)) return
    let activeSync = true
    void getDailyRecords30Days().then(result => {
      if (!activeSync || !result.ok) return
      const dbRecords: DailyRecord[] = result.records.map(row => ({
        date: row.recorded_on,
        mood: row.mood || undefined,
        rest: row.rest || undefined,
        journal: row.journal || undefined,
        habit: Boolean(row.habit_completed),
        points: typeof row.points_awarded === 'number' ? row.points_awarded : 0,
      }))
      const dbPoints = dbRecords.reduce(
        (sum, rec) => sum + (typeof rec.points === 'number' ? rec.points : (rec.mood || rec.rest || rec.journal || rec.habit ? 5 : 0)),
        0
      )
      setProfile(current => {
        const next = { ...current, records: dbRecords, points: dbPoints }
        try { localStorage.setItem('balaria-profile-' + profileKey, JSON.stringify(next)) } catch { /* ignore storage errors */ }
        return next
      })
      const todayRec = dbRecords.find(item => item.date === dayKey)
      setMood(todayRec?.mood || '')
      setRest(todayRec?.rest || '')
      setJournalDraft(todayRec?.journal || '')
    }).catch(() => {})
    return () => { activeSync = false }
  }, [dayKey, demo, member, profileKey, screen])
  useEffect(() => {
    if (!loaded || demo || screen !== 'hoy') return
    const alreadyOnboarded = Boolean(profile.onboarded || member?.onboarded || hasSeenOnboardingLocal(profileKey))
    if (!alreadyOnboarded) { router.replace('/wellness/bienvenida'); return }
    const previous = Number(localStorage.getItem('balaria-last-visit-' + profileKey) || 0)
    localStorage.setItem('balaria-last-visit-' + profileKey, String(Date.now()))
    if (owned.length && previous && Date.now() - previous > 14 * 86400000) router.replace('/wellness/recompra')
  }, [loaded, demo, screen, owned.length, router, profile.onboarded, profileKey, member])
  const chooseMood = (value: string) => {
    setMood(value)
    setChangingMood(false)
    if (member && !demo) {
      updateRecord({ mood: value })
      void saveCheckin(({ Sereno: 'sereno', 'Con energía': 'energia', Cargado: 'cargado', Cansado: 'cansado' } as Record<string,string>)[value])
    } else if (demo) {
      updateRecord({ mood: value })
    }
  }
  const markOnboardingSeen = (preferences?: string[]) => {
    if (member && !demo) {
      persistOnboardingSeenLocal(profileKey)
      updateProfile({ onboarded: true, ...(preferences ? { preferences } : {}) })
      void createClient().auth.updateUser({
        data: {
          balaria_onboarded: true,
          ...(preferences ? { balaria_preferences: preferences } : {}),
        },
      }).catch(() => {})
    }
  }
  const completeOnboarding = () => {
    markOnboardingSeen(profile.preferences)
    router.replace(demo ? '/wellness/demo?screen=hoy' : '/wellness')
  }
  const saveProfileEdits = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const firstName = profileFirstName.trim().slice(0, 60)
    const lastName = profileLastName.trim().slice(0, 60)
    const fullName = [firstName, lastName].filter(Boolean).join(' ')
    updateProfile({ firstName, lastName, name: fullName })
    if (member && !demo) {
      void createClient().auth.updateUser({ data: { first_name: firstName, last_name: lastName, full_name: fullName } }).catch(() => {})
    }
    setEditingProfile(false)
  }
  const handleDeleteAccount = async () => {
    if (deleteBusy || !deleteConfirmed) return
    setDeleteBusy(true)
    setDeleteMessage('')
    const result = await deleteWellnessAccount()
    if (result.ok) {
      try {
        localStorage.removeItem('balaria-profile-' + profileKey)
        localStorage.removeItem('balaria-owned-' + profileKey)
        localStorage.removeItem('balaria-last-visit-' + profileKey)
      } catch { /* ignore storage errors */ }
      window.location.href = '/wellness/login?message=' + encodeURIComponent(result.message)
      return
    }
    setDeleteMessage(result.message)
    setDeleteBusy(false)
  }
  const handleRequestDataSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (dataRequestBusy) return
    setDataRequestBusy(true)
    setDataRequestStatus(null)
    if (demo) {
      setDataRequestStatus({
        ok: true,
        message: 'Recibimos tu solicitud; te la enviaremos en las próximas 48 horas.',
      })
      setDataRequestBusy(false)
      return
    }
    if (!member) {
      setDataRequestStatus({
        ok: false,
        message: 'Inicia sesión para solicitar una copia de tus datos.',
      })
      setDataRequestBusy(false)
      return
    }
    const result = await requestBalariaData(dataRequestEmail)
    setDataRequestStatus({ ok: result.ok, message: result.message })
    setDataRequestBusy(false)
  }
  useEffect(() => {
    if (deleteStep === 0 && !showScript) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (showScript) setShowScript(false)
      if (deleteStep > 0 && !deleteBusy) {
        setDeleteStep(0)
        setDeleteConfirmed(false)
        setDeleteMessage('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [deleteBusy, deleteStep, showScript])
  const add = (id: string) => {
    const normalized = normalizeProductSlug(id)
    const next = [...new Set([...owned, normalized])]
    setOwned(next)
    if (member) {
      localStorage.setItem('balaria-owned-' + profileKey, JSON.stringify(next))
      void saveUserProduct(normalized, params.get('src') === 'qr' ? 'qr' : 'manual', acquiredAt || undefined)
      if (!demo) void recordBalariaEvent('producto_registrado', normalized)
    }
    const matched = products.find(p => p.slug === normalized)
    if (matched) setPurchaseNotice(`${matched.name} agregado a Mis productos.`)
  }
  const remove = async (id: string) => {
    const normalized = normalizeProductSlug(id)
    if (!member) {
      setOwned(current => current.filter(item => item !== normalized))
      return
    }
    if (!await removeUserProduct(normalized)) return
    const next = owned.filter(item => item !== normalized)
    setOwned(next)
    localStorage.setItem('balaria-owned-' + profileKey, JSON.stringify(next))
  }
  const product = products.find(p => p.slug === normalizeProductSlug(slug || '') || Boolean(slug && slug.includes(p.slug.split('-').at(-1) || ''))) || products[1]
  const track = tracks.find(t => t.slug === slug) || tracks[0]
  const player = screen === 'respiracion' || screen === 'audio'
  const experienceRef = screen === 'respiracion' ? 'respiracion' : track.slug
  const detailGuide = screen === 'guia' && slug ? getGuiaById(slug) : undefined
  const src = screen === 'respiracion' ? '/audio/respiracion-guiada.mp3' : track.src
  useEffect(() => {
    if (screen !== 'guia' || !detailGuide || !member || demo) return
    if (openedGuideEventRef.current === detailGuide.id) return
    openedGuideEventRef.current = detailGuide.id
    void recordBalariaEvent('guia_abierta', detailGuide.id)
  }, [demo, detailGuide, member, screen])
  useEffect(() => {
    if (!player) return
    const el = document.querySelector<HTMLAudioElement>('#wellness-audio')
    if (!el) return
    let activePlayer = true
    el.loop = false
    const isSameSrc = Boolean(el.currentSrc && el.currentSrc.endsWith(src)) || Boolean(el.getAttribute('src') === src)
    if (!isSameSrc) {
      el.pause()
      el.src = src
      el.load()
      pendingSeekRef.current = null
      startedExperienceRef.current = ''
      queueMicrotask(() => {
        if (!activePlayer) return
        setTime(0)
        setSeekTime(0)
        setDuration(0)
        setPlaying(false)
        setShowScript(false)
      })
    } else if (Number.isFinite(el.duration) && el.duration > 0) {
      queueMicrotask(() => {
        if (!activePlayer) return
        setDuration(el.duration)
        setTime(el.currentTime)
        setPlaying(!el.paused)
      })
    }
    const syncMetadata = () => {
      if (!activePlayer) return
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration)
        if (pendingSeekRef.current !== null) {
          const target = Math.max(0, Math.min(el.duration, pendingSeekRef.current))
          el.currentTime = target
          setTime(target)
          pendingSeekRef.current = null
        }
      }
    }
    const syncTime = () => {
      if (!activePlayer) return
      setTime(el.currentTime || 0)
      if (Number.isFinite(el.duration) && el.duration > 0) setDuration(el.duration)
      setPlaying(!el.paused)
    }
    const onEnded = () => {
      if (!activePlayer) return
      setPlaying(false)
      startedExperienceRef.current = ''
      if (Number.isFinite(el.duration) && el.duration > 0) setTime(el.duration)
      window.dispatchEvent(new CustomEvent('balaria-playing', { detail: '' }))
      if (member && !demo) {
        void recordBalariaEvent('experiencia_completada', experienceRef)
        updateRecordRef.current({ habit: true })
      }
    }
    el.addEventListener('loadedmetadata', syncMetadata)
    el.addEventListener('durationchange', syncMetadata)
    el.addEventListener('timeupdate', syncTime)
    el.addEventListener('seeked', syncTime)
    el.addEventListener('play', syncTime)
    el.addEventListener('pause', syncTime)
    el.addEventListener('ended', onEnded)
    return () => {
      activePlayer = false
      el.removeEventListener('loadedmetadata', syncMetadata)
      el.removeEventListener('durationchange', syncMetadata)
      el.removeEventListener('timeupdate', syncTime)
      el.removeEventListener('seeked', syncTime)
      el.removeEventListener('play', syncTime)
      el.removeEventListener('pause', syncTime)
      el.removeEventListener('ended', onEnded)
    }
  }, [demo, experienceRef, member, player, src])
  const seekTo = (nextSeconds: number) => {
    const el = document.querySelector<HTMLAudioElement>('#wellness-audio')
    const maxSec = el && Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration
    const clamped = Math.max(0, maxSec > 0 ? Math.min(maxSec, nextSeconds) : nextSeconds)
    setTime(clamped)
    setSeekTime(clamped)
    if (!el) return
    if (el.readyState >= 1 && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = clamped
      pendingSeekRef.current = null
    } else {
      pendingSeekRef.current = clamped
    }
  }
  const toggleAudio = async () => {
    const el = document.querySelector<HTMLAudioElement>('#wellness-audio')
    if (!el) return
    if (el.paused) {
      el.loop = false
      if (Number.isFinite(el.duration) && el.duration > 0 && el.currentTime >= el.duration - 0.25) {
        el.currentTime = 0
        setTime(0)
      } else if (pendingSeekRef.current !== null && el.readyState >= 1) {
        el.currentTime = pendingSeekRef.current
        pendingSeekRef.current = null
      }
      try {
        const analyserBundle = getOrCreateAudioAnalyser(el)
        if (analyserBundle && analyserBundle.ctx.state === 'suspended') {
          void analyserBundle.ctx.resume().catch(() => {})
        }
        await el.play()
        setPlaying(true)
        window.dispatchEvent(new CustomEvent('balaria-playing', { detail: screen === 'respiracion' ? 'Respiración 4 · 4 · 6' : track.title }))
        if (member && !demo && startedExperienceRef.current !== experienceRef) {
          startedExperienceRef.current = experienceRef
          void recordBalariaEvent('experiencia_iniciada', experienceRef)
        }
      } catch {
        setPlaying(false)
      }
    } else {
      el.pause()
      setPlaying(false)
      window.dispatchEvent(new CustomEvent('balaria-playing', { detail: '' }))
    }
  }
  useEffect(() => {
    const orbEl = orbRef.current
    if (!player || !orbEl) return
    if (!playing) {
      orbEl.style.setProperty('--voice-level', '0')
      return
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      orbEl.style.setProperty('--voice-level', '0.15')
      return
    }
    const audioEl = document.querySelector<HTMLAudioElement>('#wellness-audio')
    const bundle = audioEl ? getOrCreateAudioAnalyser(audioEl) : null
    if (bundle && bundle.ctx.state === 'suspended') {
      void bundle.ctx.resume().catch(() => {})
    }
    let rafId = 0
    let smoothed = 0
    let silentFrames = 0
    const startTs = performance.now()
    const tick = (now: number) => {
      let target = 0
      let gotSignal = false
      if (bundle && bundle.ctx.state === 'running') {
        try {
          bundle.analyser.getByteTimeDomainData(bundle.data)
          let sumSq = 0
          for (let i = 0; i < bundle.data.length; i++) {
            const norm = (bundle.data[i] - 128) / 128
            sumSq += norm * norm
          }
          const rms = Math.sqrt(sumSq / bundle.data.length)
          if (rms > 0.002) {
            gotSignal = true
            silentFrames = 0
            target = Math.min(1, rms * 5.2)
          } else {
            silentFrames++
          }
        } catch {
          silentFrames = 60
        }
      } else {
        silentFrames = 60
      }
      if (!gotSignal && silentFrames > 18) {
        // Fallback suave cuando el navegador restringe Web Audio o en pausas largas de la locución
        const elapsed = (now - startTs) * 0.001
        target = 0.16 + 0.14 * (0.5 + 0.5 * Math.sin(elapsed * 1.35))
      }
      smoothed += (target - smoothed) * 0.18
      orbEl.style.setProperty('--voice-level', smoothed.toFixed(4))
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      orbEl.style.setProperty('--voice-level', '0')
    }
  }, [player, playing])
  const format = (n: number) => {
    if (!Number.isFinite(n) || n < 0) return '0:00'
    return `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`
  }
  const displayTime = isSeeking ? seekTime : time
  const playerFrom = params.get('from')
  const playerBackHref = playerFrom === 'hoy'
    ? (demo ? '/wellness/demo?screen=hoy' : '/wellness')
    : playerFrom === 'yo'
      ? (demo ? '/wellness/demo?screen=yo' : '/wellness/yo')
      : playerFrom === 'novedades'
        ? (demo ? '/wellness/demo?screen=novedades' : '/wellness/novedades')
        : (demo ? '/wellness/demo?screen=experiencias' : '/wellness/experiencias')
  const playerBackLabel = playerFrom === 'hoy' ? 'Hoy' : playerFrom === 'yo' ? 'Yo' : playerFrom === 'novedades' ? 'Novedades' : 'Experiencias'
  const handleAddCatalogItem = (item: WellnessCatalogItem) => {
    const image = resolveCatalogImage(item)
    addToCart({ id: item.id, name: item.name, price: item.price, image_url: image })
    if (member && !demo) void recordBalariaEvent('agregado_a_bolsa', normalizeProductSlug(item.slug))
    setJustAddedId(item.id)
    window.setTimeout(() => setJustAddedId(current => current === item.id ? '' : current), 1200)
  }
  const firstName = profile.firstName || profile.name.trim().split(/\s+/)[0] || ''
  const greetingText = firstName
    ? timeGreeting.con_nombre.replace('{nombre}', firstName).replace(/\.$/, '')
    : timeGreeting.sin_nombre.replace(/\.$/, '')
  const dayMoment = getDayMoment(hour)
  const selectedMoodKey = moodLabelToKey(mood)
  const activeGuide = selectedMoodKey ? getGuiaParaEstado(selectedMoodKey, dayMoment, 0) : null
  const activeGuideProduct = activeGuide?.producto_slug
    ? products.find(p => p.slug === normalizeProductSlug(activeGuide.producto_slug!))
    : undefined
  const desktopCatalogButton = (
    <Link className="wellness-desktop-catalog" href="/wellness/catalogo">
      <Icon name="tienda" size={16} />
      <span>Catálogo</span>
    </Link>
  )
  const displayFullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.name || 'Tu espacio'
  const avatarInitials = getInitials(profile.firstName, profile.lastName, profile.name)
  const weekDots = getCurrentWeekDots(profile.records)
  const weekCount = weekDots.filter(day => day.done).length
  const weekSummary = weekCount === 0
    ? appText.constancia_suave.sin_registros_aun
    : weekCount === 1
      ? appText.constancia_suave.un_dia_semana
      : weekCount === 7
        ? appText.constancia_suave.semana_completa
        : appText.constancia_suave.varios_dias_semana.replace('{dias}', String(weekCount))
  const isTourOnly = params.get('modo') === 'recorrido' || demo || !member || profile.onboarded
  const showInterestsStep = !isTourOnly && step === 0
  const ownedProducts = products.filter(p => owned.includes(p.slug))
  const unownedProducts = products.filter(p => !owned.includes(p.slug))
  const recommendedCombinations = ownedProducts.flatMap(prod =>
    prod.combinations.map(combo => ({
      sourceProduct: prod,
      targetSlug: normalizeProductSlug(combo.producto_slug),
      targetName: combo.producto_nombre,
      title: combo.titulo,
      moment: combo.momento,
      description: combo.descripcion,
      hasTarget: owned.includes(normalizeProductSlug(combo.producto_slug)),
    }))
  ).slice(0, 4)
  const canonicalNewsBySlug = (() => {
    const map = new Map<string, string>()
    for (const item of editorialContent.novedades) {
      map.set(item.slug, item.titulo)
    }
    for (const item of news) {
      map.set(item.slug, item.title)
    }
    return map
  })()
  const recommendedNews = (() => {
    const seenSlugs = new Set<string>()
    const list: Array<{ slug: string; title: string; productName: string }> = []
    for (const prod of ownedProducts) {
      for (const item of prod.linkedNews) {
        const canonicalTitle = canonicalNewsBySlug.get(item.novedad_slug)
        if (!canonicalTitle || seenSlugs.has(item.novedad_slug)) continue
        seenSlugs.add(item.novedad_slug)
        list.push({ slug: item.novedad_slug, title: canonicalTitle, productName: prod.name })
      }
    }
    return list.slice(0, 4)
  })()
  const activeCatalogProduct = catalog.find(item => normalizeProductSlug(item.slug) === product.slug && item.price > 0 && item.stock > 0)
  const widePage = ['productos', 'catalogo', 'bolsa', 'novedades'].includes(screen)
  const checkoutPage = screen === 'compra'
  const pageClass = [
    'wellness-page',
    player ? 'wellness-player-page' : '',
    widePage ? 'wellness-wide-page' : '',
    checkoutPage ? 'wellness-checkout-page' : '',
  ].filter(Boolean).join(' ')
  return <div className={pageClass} onClickCapture={e => {
    if (!demo) return
    const link = (e.target as HTMLElement).closest('a')
    const href = link?.getAttribute('href') || ''
    if (!href.startsWith('/wellness/') || href.startsWith('/wellness/demo') || href.startsWith('/wellness/login') || href.startsWith('/wellness/activar') || href.startsWith('/wellness/registro') || href.startsWith('/wellness/acceso')) return
    e.preventDefault()
    const [pathPart, queryPart] = href.split('?')
    const parts = pathPart.split('/').filter(Boolean)
    const route = parts[1]
    const fromParam = queryPart ? new URLSearchParams(queryPart).get('from') : null
    const registrarParam = queryPart ? new URLSearchParams(queryPart).get('registrar') : null
    const extra = (fromParam ? '&from=' + encodeURIComponent(fromParam) : '') + (registrarParam ? '&registrar=' + encodeURIComponent(registrarParam) : '')
    const next = route === 'producto' ? 'producto&slug=' + (parts[2] || 'aceite-esencial-lavanda') : route === 'experiencias' && parts[2] === 'guia' ? 'guia&slug=' + (parts[3] || '') : route === 'experiencias' && parts[2] === 'audio' ? 'audio&slug=' + (parts[3] || 'aromas-espacio') : route === 'experiencias' && parts[2] === 'respiracion' ? 'respiracion' : route === 'novedades' && parts[2] ? 'receta&slug=' + parts[2] : ((route === 'privacidad' && parts[2] === 'solicitar') || (route === 'yo' && parts[2] === 'privacidad' && parts[3] === 'solicitar')) ? 'solicitar-datos' : (route === 'privacidad' || (route === 'yo' && parts[2] === 'privacidad')) ? 'privacidad' : route
    router.push('/wellness/demo?screen=' + next + extra)
  }}>
    {screen === 'hoy' && <>
      <Title intro={timeGreeting.subtitulo} action={desktopCatalogButton}>{greetingText}</Title>
      {(!mood || changingMood) ? (
        <section className="wellness-mood-section">
          <div className="wellness-section-head">
            <h2>¿Cómo te sientes hoy?</h2>
            {mood && changingMood && (
              <button type="button" className="wellness-mood-change-btn" onClick={() => setChangingMood(false)}>
                Cancelar
              </button>
            )}
          </div>
          <div className="wellness-moods">{MOOD_OPTIONS.map((option, i) => <button key={option.key} type="button" className={mood === option.label ? 'selected' : ''} onClick={() => chooseMood(option.label)}><span className={'wellness-mood mood-' + i} />{option.label}</button>)}</div>
        </section>
      ) : activeGuide && (
        <section className="wellness-card wellness-mood-reco-card" aria-live="polite">
          <div className="wellness-mood-reco-head">
            <p className="wellness-eyebrow">Con base en cómo te sientes, te recomendamos…</p>
            <button type="button" className="wellness-mood-change-btn" onClick={() => setChangingMood(true)}>
              Cambiar
            </button>
          </div>
          <Link className="wellness-mood-reco-link" href={'/wellness/experiencias/guia/' + activeGuide.slug + '?from=hoy'}>
            <div className="wellness-mood-reco-thumb">
              <img src={getGuiaImage(activeGuide.slug)} alt="" />
            </div>
            <div className="wellness-mood-reco-copy">
              <span className="wellness-mood-reco-meta">{mood} · {activeGuide.minutos} min</span>
              <h3>{activeGuide.titulo}</h3>
              {activeGuideProduct && <small>Aroma de apoyo: {activeGuideProduct.name}</small>}
            </div>
          </Link>
        </section>
      )}
      <div className="wellness-section-head"><h2>Novedades</h2><Link href="/wellness/novedades">Ver todas</Link></div>
      <NewsCarousel news={news} />
      <Card tone="wellness-hero wellness-hero-compact">
        <p className="wellness-eyebrow">Respiración guiada · 4 · 4 · 6</p>
        <h2>Vuelve a tu centro</h2>
        <span>Una pausa guiada para respirar con calma.</span>
        <Link className="wellness-button" href="/wellness/experiencias/respiracion?from=hoy">Iniciar respiración <Icon name="reproducir" size={17} /></Link>
      </Card>
      <div className="wellness-section-head"><h2>Desde tu botica</h2><Link href="/wellness/productos">Ver productos</Link></div>
      <div className="wellness-product-grid">{products.slice(0, 2).map(p => <ProductCard key={p.slug} product={p} />)}</div>
      <Link className="wellness-physical-notice" href="/wellness/yo?registrar=1#registrar-compra">
        <span className="wellness-row-icon" aria-hidden="true"><Icon name="aroma" size={19} /></span>
        <span>
          <strong>¿Compraste en un punto físico?</strong>
          <small>Registra tus productos para recomendaciones personalizadas</small>
        </span>
        <span aria-hidden="true">→</span>
      </Link>
      <NubariaCard />
    </>}
    {screen === 'recompra' && <><Title eyebrow="De vuelta en Balaria" intro="Hay nuevas formas de acompañar tus momentos.">Qué bueno verte de nuevo.</Title><Card tone="wellness-hero"><p>Para tu botica</p><h2>Un aroma para volver</h2><p>Conoce lo nuevo y revisa lo que ya tienes en casa.</p><Link className="wellness-button" href="/wellness/productos">Ir a Mis productos</Link></Card><h2>Una combinación para probar</h2><Card>Lavanda y una pausa de respiración: dos gestos para acompañar el cierre del día.</Card><h2>Cuando quieras reponer</h2><ProductCard product={products[1]} /></>}
    {screen === 'bienvenida' && <>
      <Title intro="Tu botica, tus pausas y tus ideas en un mismo lugar.">Este espacio es tuyo.</Title>
      {showInterestsStep ? (
        <form className="wellness-form wellness-card" onSubmit={event => { event.preventDefault(); markOnboardingSeen(profile.preferences); setStep(1) }}>
          <h2>Cuéntanos qué te interesa</h2>
          <p>Elige los temas que más resuenan contigo hoy. Puedes ajustarlos cuando quieras en Yo.</p>
          <div className="wellness-preferences">
            {['Aromas', 'Pausas', 'Recetas', 'Hogar'].map(pref => (
              <label key={pref}>
                <input
                  type="checkbox"
                  checked={profile.preferences.includes(pref)}
                  onChange={() => updateProfile({ preferences: profile.preferences.includes(pref) ? profile.preferences.filter(item => item !== pref) : [...profile.preferences, pref] })}
                />
                {pref}
              </label>
            ))}
          </div>
          <div className="wellness-actions-row">
            <button type="submit" className="wellness-button">Continuar</button>
            <button type="button" className="wellness-button wellness-button-secondary" onClick={() => { markOnboardingSeen(profile.preferences); setStep(1) }}>Omitir por ahora</button>
          </div>
        </form>
      ) : (
        <>
          <div className="wellness-demo-grid wellness-preview-grid">
            {BIENVENIDA_CARDS.map(card => {
              const previewSrc = bienvenidaPreviews?.[card.key]
              return (
                <Link
                  key={card.key}
                  href={demo ? '/wellness/demo?screen=' + card.demoScreen : card.href}
                  onClick={() => { if (!demo && member) markOnboardingSeen(profile.preferences) }}
                  className="wellness-preview"
                >
                  {previewSrc ? (
                    <img src={previewSrc} alt="" />
                  ) : (
                    <div className="wellness-preview-placeholder" aria-hidden="true">
                      <Icon name={card.icon} size={26} />
                      <span>{card.label}</span>
                    </div>
                  )}
                  <strong>{card.label}</strong>
                  <p>{card.description}</p>
                </Link>
              )
            })}
          </div>
          <div className="wellness-actions-row">
            {!demo && member && !profile.onboarded ? (
              <button type="button" className="wellness-button" onClick={completeOnboarding}>Entrar a Hoy</button>
            ) : (
              <Link className="wellness-button" href={demo ? '/wellness/demo?screen=hoy' : '/wellness'}>
                {demo ? 'Explorar Hoy' : 'Volver a Hoy'}
              </Link>
            )}
            {(demo || !member) && <Link className="wellness-button wellness-button-secondary" href="/wellness/login">Ingresar a mi cuenta</Link>}
          </div>
        </>
      )}
    </>}
    {screen === 'productos' && <>
      <Title eyebrow="Tu botica personal" intro={ownedProducts.length ? 'Tu inventario de Natuaroma con combinaciones e ideas pensadas para lo que ya tienes.' : 'Tus compras online con este correo aparecerán aquí cuando estén pagadas.'} action={desktopCatalogButton}>Mis productos</Title>
      {ownedProducts.length > 0 ? (
        <>
          <div className="wellness-section-head">
            <h2>Tu inventario ({ownedProducts.length})</h2>
            <Link href="/wellness/yo?registrar=1#registrar-compra">Registrar compra física</Link>
          </div>
          <div className="wellness-product-grid">
            {ownedProducts.map(p => (
              <div className="wellness-owned-product" key={p.slug}>
                <ProductCard product={p} />
                <button type="button" className="wellness-text-button" onClick={() => void remove(p.slug)} aria-label={'Quitar ' + p.name + ' de Mis productos'}>Quitar de Mis productos</button>
              </div>
            ))}
          </div>
          {recommendedCombinations.length > 0 && (
            <>
              <div className="wellness-section-head"><h2>Recomendaciones para tu botica</h2></div>
              <div className="wellness-reco-grid">
                {recommendedCombinations.map((rec, idx) => (
                  <Link
                    key={`${rec.sourceProduct.slug}-${rec.targetSlug}-${idx}`}
                    href={'/wellness/producto/' + rec.targetSlug}
                    className="wellness-card wellness-reco-card"
                  >
                    <p className="wellness-eyebrow">{rec.moment} · Con {rec.sourceProduct.name}</p>
                    <h3>{rec.title}</h3>
                    <p>{rec.description}</p>
                    <span className="wellness-reco-cta">
                      {rec.hasTarget ? `Ya tienes ${rec.targetName} · Ver ficha →` : `Combina con ${rec.targetName} →`}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}
          {recommendedNews.length > 0 && (
            <>
              <div className="wellness-section-head"><h2>Ideas según lo que tienes</h2><Link href="/wellness/novedades">Ver novedades</Link></div>
              <div className="wellness-list">
                {recommendedNews.map(item => (
                  <Link key={item.slug} className="wellness-row" href={'/wellness/novedades/' + item.slug}>
                    <span className="wellness-row-icon"><Icon name="flor" size={18} /></span>
                    <span><strong>{item.title}</strong><small>Relacionado con {item.productName}</small></span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <Card tone="wellness-empty">
          <Icon name="hoja" size={42} />
          <h2>{appText.estados_vacios.mis_productos_en_casa.titulo}</h2>
          <p>{appText.estados_vacios.mis_productos_en_casa.descripcion}</p>
          <div className="wellness-actions-row">
            <Link className="wellness-button" href="/wellness/catalogo">Explorar catálogo</Link>
            <Link className="wellness-button wellness-button-secondary" href="/wellness/yo?registrar=1#registrar-compra">Registrar compra física</Link>
          </div>
        </Card>
      )}
      <div className="wellness-section-head">
        <h2>{ownedProducts.length ? 'Completa tu botica' : 'Explora la botica'}</h2>
        <Link href="/wellness/catalogo">Ir al catálogo</Link>
      </div>
      <div className="wellness-product-grid">{(unownedProducts.length ? unownedProducts : products).map(p => <ProductCard key={p.slug} product={p} />)}</div>
    </>}
    {screen === 'producto' && <>
      <Link className="wellness-back" href="/wellness/productos">← Mis productos</Link>
      <div className="wellness-product-feature">
        <div className="wellness-product-feature-inner">
          <img src={product.image} alt={product.name} />
        </div>
      </div>
      <Title eyebrow={product.type} intro={product.note}>{product.name}</Title>
      {params.get('src') === 'qr' && !authenticated && (
        <Link className="wellness-button" href={'/wellness/registro?producto=' + product.slug + '&src=qr'}>Crear mi cuenta con este producto</Link>
      )}
      {activeCatalogProduct && (
        <button
          type="button"
          className="wellness-button"
          onClick={() => handleAddCatalogItem(activeCatalogProduct)}
        >
          {justAddedId === activeCatalogProduct.id
            ? 'Agregado a tu bolsa ✓'
            : `Agregar a la bolsa · ${new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(activeCatalogProduct.price)}`}
        </button>
      )}
      <div className="wellness-ficha-actions" role="group" aria-label="Acciones del producto">
        <button
          type="button"
          className={'wellness-ficha-action' + (owned.includes(product.slug) ? ' is-done' : '')}
          onClick={() => add(product.slug)}
        >
          <span className="wellness-ficha-action-icon" aria-hidden="true">
            <Icon name={owned.includes(product.slug) ? 'confirmar' : 'aroma'} size={20} />
          </span>
          <strong>{owned.includes(product.slug) ? 'En mis productos' : 'Añadir a mis productos'}</strong>
          <small>{owned.includes(product.slug) ? 'Guardado en tu botica' : 'Guardar en tu inventario'}</small>
        </button>
        <Link className="wellness-ficha-action" href="/wellness/catalogo">
          <span className="wellness-ficha-action-icon" aria-hidden="true">
            <Icon name="explorar" size={20} />
          </span>
          <strong>Comprar desde el catálogo</strong>
          <small>{activeCatalogProduct ? new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(activeCatalogProduct.price) : 'Ver catálogo completo'}</small>
        </Link>
        <Link className="wellness-ficha-action" href="/wellness/bolsa">
          <span className="wellness-ficha-action-icon" aria-hidden="true">
            <Icon name="bolsa" size={20} />
          </span>
          <strong>Ver bolsa</strong>
          <small>{cartCount > 0 ? `${cartCount} ${cartCount === 1 ? 'producto' : 'productos'}` : 'Revisar tu pedido'}</small>
        </Link>
      </div>
      <Card>
        <h2>Cómo usarlo</h2>
        {product.uses.map(use => <div key={use.titulo}><h3>{use.titulo}</h3><ol>{use.pasos.map(step => <li key={step}>{step}</li>)}</ol></div>)}
        <p>{product.precautions}</p>
      </Card>
      <Card>
        <h2>Rituales con este producto</h2>
        {product.rituals.map(ritual => <div key={ritual.slug}><h3>{ritual.titulo}</h3><p>{ritual.resumen}</p><ol>{ritual.pasos.map(step => <li key={step}>{step}</li>)}</ol></div>)}
      </Card>
    </>}
    {screen === 'catalogo' && <>
      <Title eyebrow="Tienda en Balaria" intro="Productos Natuaroma para acompañar tus rutinas cotidianas.">Catálogo</Title>
      {catalog.length ? (
        <div className="wellness-catalog-grid">
          {catalog.map(item => {
            const resolvedImg = resolveCatalogImage(item)
            const presentation = getCatalogPresentation(item)
            const isAdded = justAddedId === item.id
            const formattedPrice = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(item.price)
            return (
              <article className="wellness-catalog-card" key={item.id}>
                <div className="wellness-catalog-photo">
                  <div className="wellness-product-photo-inner">
                    <img
                      src={resolvedImg}
                      alt={item.name}
                      onError={event => {
                        if (!event.currentTarget.src.endsWith(PRODUCT_PLACEHOLDER)) {
                          event.currentTarget.src = PRODUCT_PLACEHOLDER
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="wellness-catalog-body">
                  <div className="wellness-catalog-meta">
                    <h3>{item.name}</h3>
                    {presentation && <span className="wellness-catalog-presentation">{presentation}</span>}
                    <p className="wellness-catalog-price">{formattedPrice}</p>
                  </div>
                  <button
                    type="button"
                    className={'wellness-button wellness-catalog-add' + (isAdded ? ' is-added' : '')}
                    disabled={item.stock < 1 || item.price <= 0}
                    onClick={() => handleAddCatalogItem(item)}
                  >
                    {item.stock < 1 ? 'Agotado' : isAdded ? 'Agregado ✓' : 'Agregar'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <Card tone="wellness-empty">
          <h2>El catálogo no está disponible ahora</h2>
          <p>Vuelve a intentarlo más tarde. Tus productos y experiencias siguen aquí.</p>
        </Card>
      )}
    </>}
    {screen === 'compra' && (
      <CheckoutView
        initialEmail={member?.email || ''}
        initialName={displayFullName !== 'Tu espacio' ? displayFullName : ''}
      />
    )}
    {screen === 'registrar' && <>
      <Link className="wellness-back" href="/wellness/yo">← Volver a Yo</Link>
      <Title intro="Elige los productos que adquiriste en punto físico para recibir recomendaciones personalizadas.">Registrar compra</Title>
      <label className="wellness-date-label">
        Fecha de compra (opcional — si la dejas vacía, usamos la de hoy)
        <input type="date" max={new Date().toISOString().slice(0, 10)} value={acquiredAt} onChange={e => setAcquiredAt(e.target.value)} />
      </label>
      {purchaseNotice && <p role="status" className="wellness-feedback">{purchaseNotice}</p>}
      <div className="wellness-product-grid">
        {products.map(p => (
          <button key={p.slug} type="button" className={'wellness-product wellness-product-choice ' + (owned.includes(p.slug) ? 'chosen' : '')} onClick={() => add(p.slug)}>
            <div className="wellness-product-photo">
              <div className="wellness-product-photo-inner">
                <img src={p.image} alt="" />
              </div>
            </div>
            <div>
              <small>{p.presentation}</small>
              <h3>{p.name}</h3>
              <span>{owned.includes(p.slug) ? 'Agregado ✓' : 'Agregar'}</span>
            </div>
          </button>
        ))}
      </div>
      <Link className="wellness-button" href="/wellness/productos">Ver Mis productos</Link>
    </>}
    {screen === 'experiencias' && <>
      <Title eyebrow="Un momento para ti" intro="Escucha y respira cuando lo necesites.">Experiencias</Title>
      <div className="wellness-segmented" role="group" aria-label="Filtrar experiencias">
        {([['todas', 'Todas'], ['respiracion', 'Respiración'], ['audios', 'Audios'], ['guias', 'Guías']] as const).map(([key, label]) => (
          <button key={key} type="button" className={experienceFilter === key ? 'active' : ''} aria-pressed={experienceFilter === key} onClick={() => setExperienceFilter(key)}>{label}</button>
        ))}
      </div>
      {(experienceFilter === 'todas' || experienceFilter === 'respiracion') && (
        <section className="wellness-experience-hero">
          <div className="wellness-orb"><Icon name="respirar" size={46} /></div>
          <small>Respiración guiada · 4 · 4 · 6</small>
          <h2>Inhala. Sostén. Exhala.</h2>
          <Link className="wellness-button" href="/wellness/experiencias/respiracion?from=experiencias">Empezar práctica</Link>
        </section>
      )}
      {(experienceFilter === 'todas' || experienceFilter === 'audios') && (
        <>
          <h2>Audios para acompañarte</h2>
          <div className="wellness-list">{tracks.map(t => <TrackCard key={t.slug} track={t} />)}</div>
        </>
      )}
      {(experienceFilter === 'todas' || experienceFilter === 'guias') && (
        <>
          <h2>Guías para leer</h2>
          <div className="wellness-segmented" role="group" aria-label="Filtrar guías por estado" style={{ flexWrap: 'wrap', gap: 4 }}>
            <button
              type="button"
              className={guideStateFilter === 'todas' ? 'active' : ''}
              aria-pressed={guideStateFilter === 'todas'}
              onClick={() => setGuideStateFilter('todas')}
            >
              Todas ({BALARIA_GUIAS_LIST.length})
            </button>
            {MOOD_OPTIONS.map(opt => (
              <button
                key={opt.key}
                type="button"
                className={guideStateFilter === opt.key ? 'active' : ''}
                aria-pressed={guideStateFilter === opt.key}
                onClick={() => setGuideStateFilter(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="wellness-guide-list-grid">
            {getGuiasPorEstado(guideStateFilter).map(guide => (
              <Link
                key={guide.id}
                className="wellness-guide-list-card"
                href={'/wellness/experiencias/guia/' + guide.slug + '?from=experiencias'}
              >
                <div className="wellness-guide-list-thumb">
                  <img src={getGuiaImage(guide.slug)} alt={guide.titulo} loading="lazy" />
                </div>
                <div className="wellness-guide-list-copy">
                  <small>{MOOD_LABELS[guide.estado]} · {MOMENT_LABELS[guide.momento]} · {guide.minutos} min</small>
                  <strong>{guide.titulo}</strong>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>}
    {screen === 'guia' && detailGuide && (() => {
      const guideProduct = detailGuide.producto_slug
        ? products.find(p => p.slug === normalizeProductSlug(detailGuide.producto_slug!))
        : undefined
      const siblingGuides = getGuiasParaEstado(detailGuide.estado, detailGuide.momento)
      const otherGuide = siblingGuides.find(g => g.slug !== detailGuide.slug)
      const otherGuideHref = otherGuide
        ? '/wellness/experiencias/guia/' + otherGuide.slug + (playerFrom ? '?from=' + encodeURIComponent(playerFrom) : '')
        : null
      return (
        <>
          <Link className="wellness-back" href={playerBackHref}>← {playerBackLabel}</Link>
          <div className="wellness-guide-hero-media">
            <img src={getGuiaImage(detailGuide.slug)} alt={detailGuide.titulo} />
          </div>
          <Title eyebrow={`${MOOD_LABELS[detailGuide.estado]} · ${MOMENT_LABELS[detailGuide.momento]} · ${detailGuide.minutos} min de lectura`}>
            {detailGuide.titulo}
          </Title>
          <Card tone="wellness-guide-card">
            <h2>Paso a paso</h2>
            <ol className="wellness-blog-list">
              {detailGuide.pasos.map((stepText, idx) => <li key={idx}>{stepText}</li>)}
            </ol>
          </Card>
          {(detailGuide.aroma_apoyo || guideProduct) && (
            <Card>
              <p className="wellness-eyebrow">Aroma de apoyo</p>
              {detailGuide.aroma_apoyo && <p>{detailGuide.aroma_apoyo}</p>}
              {guideProduct && (
                <Link className="wellness-blog-link-card" href={'/wellness/producto/' + guideProduct.slug}>
                  <span className="wellness-thumb-frame wellness-thumb-sm" aria-hidden="true">
                    <img src={guideProduct.image} alt="" />
                  </span>
                  <span>
                    <strong>{guideProduct.name}</strong>
                    <small>{guideProduct.type} · Ver ficha en Balaria</small>
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </Card>
          )}
          <div className="wellness-actions-row">
            {otherGuideHref && (
              <Link className="wellness-button wellness-button-secondary" href={otherGuideHref}>
                Otra opción
              </Link>
            )}
            <Link className="wellness-button" href={playerBackHref}>
              Volver a {playerBackLabel}
            </Link>
          </div>
        </>
      )
    })()}
    {player && <div className="wellness-player-shell">
      <div className="wellness-player-top">
        <Link href={playerBackHref} className="wellness-player-back" aria-label={'Volver a ' + playerBackLabel}>
          <span aria-hidden="true">←</span> {playerBackLabel}
        </Link>
        <span className="wellness-player-badge">{screen === 'respiracion' ? 'Respiración 4 · 4 · 6' : 'Audio guiado'}</span>
        {screen === 'respiracion' ? (
          <button
            type="button"
            className={'wellness-player-script-toggle' + (showScript ? ' active' : '')}
            aria-expanded={showScript}
            onClick={() => setShowScript(current => !current)}
          >
            {showScript ? 'Cerrar guion' : 'Guion'}
          </button>
        ) : (
          <span className="wellness-player-pill">Audífonos</span>
        )}
      </div>

      <div className="wellness-player-stage">
        <h1 className="wellness-player-title">
          {screen === 'respiracion' ? 'Vuelve a tu respiración' : track.title}
        </h1>
        <div className="wellness-player-orb-zone">
          <div
            ref={orbRef}
            className={
              'wellness-player-orb' +
              (screen === 'respiracion' ? ' is-breath-mode' : ' is-audio-mode') +
              (playing ? ' is-playing' : '')
            }
          >
            <span className="wellness-player-ring ring-outer" aria-hidden="true" />
            <span className="wellness-player-ring ring-mid" aria-hidden="true" />
            <span className="wellness-player-core" aria-hidden="true">
              {screen === 'respiracion' ? (
                <img src="/balaria/logos/isotipo-negativo.svg" alt="" className="wellness-player-isotipo" />
              ) : (
                <Icon name="sonido" size={40} />
              )}
            </span>
          </div>
        </div>
        <p className="wellness-phase">
          {screen === 'respiracion' ? 'Inhala 4 · Sostén 4 · Exhala 6' : 'Escucha con audífonos, a tu ritmo'}
        </p>
      </div>

      {screen === 'respiracion' && typeof document !== 'undefined' && createPortal(
        <div
          className={'wellness-player-script-layer' + (showScript ? ' is-open' : '')}
          aria-hidden={!showScript}
          inert={!showScript}
        >
          <div className="wellness-player-script-scrim" onClick={() => setShowScript(false)} />
          <aside className="wellness-player-script-sheet" role="dialog" aria-modal="true" aria-label="Guion de respiración">
            <div className="wellness-player-script-head">
              <strong>Guion para seguir a tu ritmo</strong>
              <button type="button" onClick={() => setShowScript(false)} aria-label="Ocultar guion">×</button>
            </div>
            <ul>
              {BREATHING_GUIDE_LINES.map(line => <li key={line}>{line}</li>)}
            </ul>
          </aside>
        </div>,
        document.querySelector('.wellness-root') ?? document.body
      )}

      <div className="wellness-player-dock">
        <div className="wellness-player-scrubber">
          <input
            className="wellness-progress"
            type="range"
            min={0}
            max={duration > 0 ? duration : 1}
            step={0.1}
            value={duration > 0 ? Math.min(duration, displayTime) : 0}
            disabled={duration <= 0}
            aria-label="Progreso de audio"
            onPointerDown={() => { setIsSeeking(true); setSeekTime(time) }}
            onPointerUp={() => { setIsSeeking(false); seekTo(seekTime) }}
            onPointerCancel={() => setIsSeeking(false)}
            onBlur={() => setIsSeeking(false)}
            onChange={e => {
              const nextVal = Number(e.target.value)
              setSeekTime(nextVal)
              seekTo(nextVal)
            }}
          />
          <div className="wellness-player-times">
            <span>{format(displayTime)}</span>
            <span>{duration > 0 ? format(duration) : (screen === 'audio' ? track.duration : '--:--')}</span>
          </div>
        </div>
        <div className="wellness-player-controls">
          <button type="button" onClick={() => seekTo(Math.max(0, displayTime - 15))} aria-label="Retroceder 15 segundos">↶ 15</button>
          <button type="button" className="wellness-play" onClick={() => void toggleAudio()} aria-label={playing ? 'Pausar' : 'Reproducir'}>
            <Icon name={playing ? 'pausa' : 'reproducir'} size={28} />
          </button>
          <button type="button" onClick={() => seekTo(displayTime + 15)} aria-label="Adelantar 15 segundos">15 ↷</button>
        </div>
      </div>
    </div>}
    {screen === 'novedades' && <>
      <Title eyebrow="Lo nuevo en tu mundo" intro="Recetas, guías, lanzamientos e historias para volver a tu botica.">Novedades</Title>
      <div className="wellness-news-grid">
        {news.length > 0 ? news.map(item => {
          const banner = item.image_url?.trim() || null
          return (
          <Link
            key={item.slug}
            href={'/wellness/novedades/' + item.slug}
            className={'wellness-news-card ' + (banner ? 'has-banner' : 'has-product')}
          >
            {banner && (
              <span className="wellness-news-media" aria-hidden="true" style={{ backgroundImage: `url(${banner})` }} />
            )}
            <div className="wellness-news-copy">
              <small>Novedades</small>
              <h3>{item.title}</h3>
              {item.summary && <p className="wellness-news-summary">{item.summary}</p>}
              <span className="wellness-nubaria-cta"><span className="wellness-nowrap">Leer novedad →</span></span>
            </div>
            {!banner && (
              <div className="wellness-news-product-frame" aria-hidden="true">
                <img src={products[0]?.image || '/products/aceite-lavanda.webp'} alt="" />
              </div>
            )}
          </Link>
          )
        }) : (editorialContent.novedades as EditorialEntry[])
          .map(item => {
          const media = getEditorialMedia(item)
          return (
            <Link
              key={item.slug}
              href={'/wellness/novedades/' + item.slug}
              className={'wellness-news-card ' + (media.bannerImage ? 'has-banner' : 'has-product')}
            >
              {media.bannerImage && (
                <span className="wellness-news-media" aria-hidden="true" style={{ backgroundImage: `url(${media.bannerImage})` }} />
              )}
              <div className="wellness-news-copy">
                <small>{item.categoria} · {item.tiempo_lectura_texto}</small>
                <h3>{item.titulo}</h3>
                <p className="wellness-news-summary">{item.resumen}</p>
                <span className="wellness-nubaria-cta"><span className="wellness-nowrap">{item.cta_texto || 'Leer más'} →</span></span>
              </div>
              {!media.bannerImage && (
                <div className="wellness-news-product-frame" aria-hidden="true">
                  <img src={media.productImage} alt="" />
                </div>
              )}
            </Link>
          )
        })}
      </div>
      <NubariaCard />
    </>}
    {screen === 'receta' && (() => {
      const editorialItem = (editorialContent.novedades as EditorialEntry[]).find(item => item.slug === slug)
      const dbNewsItem = news.find(item => item.slug === slug)
      const media = !dbNewsItem && editorialItem ? getEditorialMedia(editorialItem) : null
      const dbBanner = dbNewsItem?.image_url?.trim() || null
      const heroBanner = dbNewsItem ? dbBanner : media?.bannerImage || null
      const heroProduct = media?.linkedProducts[0] || null
      const heroImage = heroBanner || heroProduct?.image || products[0]?.image || '/products/aceite-lavanda.webp'
      const blocks = dbNewsItem ? buildEditorialBlocks(undefined, dbNewsItem) : buildEditorialBlocks(editorialItem, dbNewsItem)
      const titleText = dbNewsItem?.title || editorialItem?.titulo || 'Novedades'
      const eyebrowText = dbNewsItem
        ? 'Novedades'
        : editorialItem
          ? `${editorialItem.categoria} · ${editorialItem.etiqueta_linea} · ${editorialItem.tiempo_lectura_texto}`
          : 'Novedades'
      const leadText = dbNewsItem?.summary || editorialItem?.resumen || ''
      return (
        <article className="wellness-blog">
          <Link className="wellness-back" href="/wellness/novedades">← Novedades</Link>
          <header className="wellness-blog-hero">
            <p className="wellness-eyebrow">{eyebrowText}</p>
            <h1>{titleText}</h1>
            {leadText && <p className="wellness-blog-lead">{leadText}</p>}
            {heroBanner ? (
              <div className="wellness-blog-cover">
                <img src={heroBanner} alt={titleText} />
              </div>
            ) : (
              <div className="wellness-blog-product-cover">
                <div className="wellness-blog-product-cover-inner">
                  <img src={heroImage} alt={heroProduct?.name || titleText} />
                </div>
                {heroProduct && (
                  <div className="wellness-blog-product-meta">
                    <small>{heroProduct.type}</small>
                    <strong>{heroProduct.name}</strong>
                    <Link href={'/wellness/producto/' + heroProduct.slug}>Ver ficha del producto →</Link>
                  </div>
                )}
              </div>
            )}
          </header>
          <div className="wellness-blog-body">
            {blocks.map((block, idx) => {
              if (block.tipo === 'subtitulo') {
                return <h2 key={idx} className="wellness-blog-heading">{block.contenido}</h2>
              }
              if (block.tipo === 'texto') {
                return <p key={idx} className="wellness-blog-paragraph">{block.contenido}</p>
              }
              if (block.tipo === 'lista') {
                return block.ordenada ? (
                  <ol key={idx} className="wellness-blog-list">
                    {block.items.map((li, liIdx) => <li key={liIdx}>{li}</li>)}
                  </ol>
                ) : (
                  <ul key={idx} className="wellness-blog-list">
                    {block.items.map((li, liIdx) => <li key={liIdx}>{li}</li>)}
                  </ul>
                )
              }
              if (block.tipo === 'cita') {
                return (
                  <blockquote key={idx} className="wellness-blog-quote">
                    {block.etiqueta && <small>{block.etiqueta}</small>}
                    <p>{block.contenido}</p>
                  </blockquote>
                )
              }
              if (block.tipo === 'imagen') {
                const figure = (
                  <figure className={'wellness-blog-figure' + (block.contained ? ' is-contained' : '')}>
                    <div className={block.contained ? 'wellness-blog-figure-inner' : ''}>
                      <img src={block.src} alt={block.alt} />
                    </div>
                    {block.caption && <figcaption>{block.caption}</figcaption>}
                  </figure>
                )
                return block.href ? <Link key={idx} href={block.href} className="wellness-blog-figure-link">{figure}</Link> : <div key={idx}>{figure}</div>
              }
              if (block.tipo === 'enlace_interno') {
                return (
                  <Link key={idx} href={block.href} className="wellness-blog-link-card">
                    {block.image ? (
                      <span className="wellness-thumb-frame wellness-thumb-sm" aria-hidden="true">
                        <img src={block.image} alt="" />
                      </span>
                    ) : (
                      <span className="wellness-row-icon" aria-hidden="true"><Icon name="sonido" size={18} /></span>
                    )}
                    <span>
                      <strong>{block.texto}</strong>
                      {block.detalle && <small>{block.detalle}</small>}
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )
              }
              if (block.tipo === 'enlace_externo') {
                return (
                  <a
                    key={idx}
                    href={block.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wellness-blog-link-card is-external"
                  >
                    <span className="wellness-row-icon" aria-hidden="true"><Icon name="explorar" size={18} /></span>
                    <span>
                      <strong>{block.texto}</strong>
                      {block.detalle && <small>{block.detalle}</small>}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )
              }
              return null
            })}
          </div>
        </article>
      )
    })()}
    {screen === 'nubaria' && <>
      <div className="wellness-nubaria-hero"><small>Nueva área</small><h1>Nubaria</h1><p>Un lugar que imaginamos contigo.</p></div>
      <Card><h2>Una idea que crece</h2><p>Nubaria es una idea que se está construyendo en este momento. Imaginamos un lugar para hacer una pausa y encontrarnos con la naturaleza.</p></Card>
      <Card><h2>Imagínalo con nosotros</h2><p>¿Cómo sería un espacio en el que te gustaría detenerte? Cuéntanos tu idea.</p></Card>
      <NubariaForms />
      <section className="wellness-card wellness-nubaria-web-card">
        <div className="wellness-nubaria-web-media">
          <img src="/campaigns/nubaria-bosque.webp" alt="Entorno de bosque en Nubaria" />
        </div>
        <p className="wellness-eyebrow">Nubaria at Panabi</p>
        <h2>Conoce más en la web de Nubaria</h2>
        <p>Descubre avances del proyecto, la visión del lugar y cómo seguimos construyendo este espacio entre las montañas.</p>
        <div className="wellness-actions-row">
          <a
            className="wellness-button"
            href="https://nubaria.natuaroma.shop"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visitar web de Nubaria
          </a>
        </div>
      </section>
    </>}
    {screen === 'yo' && <>
      <div className="wellness-profile-head">
        <span className="wellness-avatar">{avatarInitials || <img src="/balaria/logos/isotipo-principal.svg" alt="" />}</span>
        <div>
          <h1>{displayFullName}</h1>
          <p>{member?.email || ''}</p>
          <small>Miembro desde {member?.createdAt ? new Date(member.createdAt).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }).toLowerCase() : 'hoy'}</small>
        </div>
      </div>
      <div className="wellness-actions-row">
        <button type="button" className="wellness-button wellness-button-secondary" onClick={() => setEditingProfile(!editingProfile)}>
          {editingProfile ? 'Cerrar edición' : 'Editar nombre y preferencias'}
        </button>
      </div>
      {editingProfile && (
        <form className="wellness-form wellness-card" onSubmit={saveProfileEdits}>
          <label>Nombre<input maxLength={60} autoComplete="given-name" value={profileFirstName} onChange={event => setProfileFirstName(event.target.value)} placeholder="Tu nombre" /></label>
          <label>Apellido<input maxLength={60} autoComplete="family-name" value={profileLastName} onChange={event => setProfileLastName(event.target.value)} placeholder="Tu apellido" /></label>
          <div className="wellness-preferences">
            {['Aromas', 'Pausas', 'Recetas', 'Hogar'].map(pref => (
              <label key={pref}>
                <input type="checkbox" checked={profile.preferences.includes(pref)} onChange={() => updateProfile({ preferences: profile.preferences.includes(pref) ? profile.preferences.filter(item => item !== pref) : [...profile.preferences, pref] })} />
                {pref}
              </label>
            ))}
          </div>
          <button type="submit" className="wellness-button">Guardar preferencias</button>
        </form>
      )}
      <Card>
        <h2>Tus registros y constancia</h2>
        <p>{weekSummary}</p>
        <div className="wellness-week-dots" role="list" aria-label="Constancia de esta semana">
          {weekDots.map(day => (
            <div key={day.iso} className="wellness-week-day" role="listitem">
              <span
                className={'wellness-week-dot' + (day.done ? ' done' : '') + (day.isToday ? ' today' : '')}
                aria-label={`${day.full}: ${day.done ? 'con registro' : 'sin registro'}`}
              />
              <small aria-hidden="true">{day.short}</small>
            </div>
          ))}
        </div>
        <p className="wellness-streak-meta">{streakOf(profile.records)} días seguidos · {profile.points} puntos de constancia. Cada día cuenta a su manera.</p>
        {profile.records.length > 0 && (
          <div className="wellness-history">
            {profile.records.slice(0, 7).map(record => (
              <div key={record.date}>
                <strong>{new Date(record.date + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}</strong>
                <span>{[record.mood, record.rest, record.habit ? 'Pausa' : ''].filter(Boolean).join(' · ') || 'Un momento para ti'}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
      <Card>
        <div className="wellness-mood-reco-head">
          <h2>Ánimo de hoy</h2>
          {mood && !changingMood && (
            <button type="button" className="wellness-mood-change-btn" onClick={() => setChangingMood(true)}>
              Cambiar
            </button>
          )}
          {mood && changingMood && (
            <button type="button" className="wellness-mood-change-btn" onClick={() => setChangingMood(false)}>
              Cancelar
            </button>
          )}
        </div>
        {(!mood || changingMood) ? (
          <div className="wellness-moods">{MOOD_OPTIONS.map((option, i) => <button key={option.key} type="button" className={mood === option.label ? 'selected' : ''} onClick={() => chooseMood(option.label)}><span className={'wellness-mood mood-' + i} />{option.label}</button>)}</div>
        ) : (
          <div className="wellness-yo-mood-summary">
            <p className="wellness-yo-mood-chosen">En tu ánimo de hoy elegiste <strong>{mood}</strong>.</p>
            {activeGuide && (
              <Link className="wellness-mood-reco-link" href={'/wellness/experiencias/guia/' + activeGuide.slug + '?from=yo'}>
                <div className="wellness-mood-reco-thumb">
                  <img src={getGuiaImage(activeGuide.slug)} alt="" />
                </div>
                <div className="wellness-mood-reco-copy">
                  <span className="wellness-mood-reco-meta">Recomendación para ti · {activeGuide.minutos} min</span>
                  <h3>{activeGuide.titulo}</h3>
                  {activeGuideProduct && <small>Aroma de apoyo: {activeGuideProduct.name}</small>}
                </div>
              </Link>
            )}
          </div>
        )}
        <h2>Descanso de anoche</h2>
        <div className="wellness-segmented">{['Profundo', 'Irregular', 'Ligero'].map(value => <button key={value} type="button" className={rest === value ? 'active' : ''} onClick={() => { setRest(value); updateRecord({ rest: value }) }}>{value}</button>)}</div>
      </Card>
      <Card>
        <h2>Diario breve</h2>
        <p>Unas palabras sobre tu día, solo para ti.</p>
        <textarea className="wellness-journal" maxLength={1000} rows={4} value={journalDraft} onChange={event => setJournalDraft(event.target.value)} placeholder="¿Qué quieres recordar de hoy?" />
        <button type="button" className="wellness-button" onClick={() => updateRecord({ journal: journalDraft.trim() })}>Guardar mi nota</button>
      </Card>
      <Card>
        <h2>{benefit.enabled ? 'Pedidos y beneficios' : 'Pedidos y tu bolsa'}</h2>
        <p>{benefit.enabled ? `${benefit.percent}% en productos elegibles al comprar con tu sesión iniciada.` : 'Encuentra tus productos y tu bolsa en un solo lugar.'}</p>
        <Link className="wellness-button wellness-button-secondary" href="/wellness/bolsa">Ver mi bolsa</Link>
      </Card>
      <section id="registrar-compra" className="wellness-card wellness-purchase-module">
        <div className="wellness-purchase-head">
          <div>
            <h2>Registrar compra en punto físico</h2>
            <p>Suma productos comprados en tienda física para recibir recomendaciones personalizadas en tu botica.</p>
          </div>
          <button
            type="button"
            className="wellness-button wellness-button-secondary wellness-purchase-toggle"
            aria-expanded={showPurchaseModule}
            onClick={() => setShowPurchaseModule(current => !current)}
          >
            {showPurchaseModule ? 'Ocultar' : 'Registrar'}
          </button>
        </div>
        {showPurchaseModule && (
          <div className="wellness-purchase-body">
            <label className="wellness-date-label">
              Fecha de compra (opcional — si la dejas vacía, usamos la de hoy)
              <input
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                value={acquiredAt}
                onChange={e => setAcquiredAt(e.target.value)}
              />
            </label>
            <div className="wellness-purchase-list">
              {products.map(p => {
                const isOwned = owned.includes(p.slug)
                return (
                  <button
                    key={p.slug}
                    type="button"
                    className={'wellness-purchase-chip' + (isOwned ? ' is-owned' : '')}
                    onClick={() => add(p.slug)}
                  >
                    <span className="wellness-thumb-frame wellness-thumb-xs" aria-hidden="true">
                      <img src={p.image} alt="" />
                    </span>
                    <span className="wellness-purchase-chip-text">
                      <strong>{p.name}</strong>
                      <small>{p.presentation}</small>
                    </span>
                    <span className="wellness-purchase-chip-state">{isOwned ? 'En botica ✓' : '+ Agregar'}</span>
                  </button>
                )
              })}
            </div>
            {purchaseNotice && <p role="status" className="wellness-feedback">{purchaseNotice}</p>}
            <Link className="wellness-text-button" href="/wellness/productos">Ver mi inventario en Mis productos →</Link>
          </div>
        )}
      </section>
      <h2>Preferencias</h2>
      <div className="wellness-segmented">{[['dia', 'Día'], ['noche', 'Noche'], ['automatico', 'Automático']].map(([id, label]) => <button key={id} type="button" className={theme === id ? 'active' : ''} onClick={event => chooseTheme(id, event.currentTarget)}>{label}</button>)}</div>
      <div className="wellness-list">
        <Link className="wellness-row" href="/wellness/bienvenida?modo=recorrido">Ver bienvenida <span>→</span></Link>
        <Link className="wellness-row" href="/wellness/privacidad">Privacidad y datos · Ley 1581 <span>→</span></Link>
      </div>
      <div className="wellness-account-actions">
        {member && !demo ? (
          <form action={signOutWellness}>
            <button type="submit" className="wellness-button wellness-button-secondary">Cerrar sesión</button>
          </form>
        ) : (
          <Link className="wellness-button wellness-button-secondary" href="/wellness/login">Ingresar a mi cuenta</Link>
        )}
        {member && !demo && (
          <button
            type="button"
            className="wellness-button wellness-button-danger"
            onClick={() => { setDeleteStep(1); setDeleteConfirmed(false); setDeleteMessage('') }}
          >
            Eliminar mi cuenta
          </button>
        )}
      </div>
      {member && !demo && deleteStep > 0 && typeof document !== 'undefined' && createPortal(
        <div
          className="wellness-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-modal-title"
          onClick={event => {
            if (event.target === event.currentTarget && !deleteBusy) {
              setDeleteStep(0)
              setDeleteConfirmed(false)
              setDeleteMessage('')
            }
          }}
        >
          <section className="wellness-modal-card wellness-delete-box">
            <p className="wellness-eyebrow">Paso {deleteStep} de 2</p>
            <h2 id="delete-account-modal-title">{appText.errores_y_confirmaciones.confirmaciones.eliminar_cuenta_titulo}</h2>
            <p>{appText.errores_y_confirmaciones.confirmaciones.eliminar_cuenta_descripcion}</p>
            {deleteStep === 1 ? (
              <div className="wellness-modal-actions">
                <button type="button" className="wellness-button wellness-button-secondary" onClick={() => setDeleteStep(0)}>
                  {appText.errores_y_confirmaciones.confirmaciones.eliminar_cuenta_cta_cancelar}
                </button>
                <button type="button" className="wellness-button wellness-button-danger" onClick={() => setDeleteStep(2)}>
                  Continuar con la eliminación
                </button>
              </div>
            ) : (
              <div className="wellness-form">
                <label className="wellness-consent">
                  <input type="checkbox" checked={deleteConfirmed} onChange={e => setDeleteConfirmed(e.target.checked)} />
                  <span>Confirmo que quiero eliminar permanentemente mi cuenta y mis registros personales en Balaria.</span>
                </label>
                <div className="wellness-modal-actions">
                  <button type="button" className="wellness-button wellness-button-secondary" disabled={deleteBusy} onClick={() => { setDeleteStep(0); setDeleteConfirmed(false); setDeleteMessage('') }}>
                    {appText.errores_y_confirmaciones.confirmaciones.eliminar_cuenta_cta_cancelar}
                  </button>
                  <button
                    type="button"
                    className="wellness-button wellness-button-danger-solid"
                    disabled={!deleteConfirmed || deleteBusy}
                    onClick={() => void handleDeleteAccount()}
                  >
                    {deleteBusy ? 'Eliminando cuenta…' : appText.errores_y_confirmaciones.confirmaciones.eliminar_cuenta_cta_confirmar}
                  </button>
                </div>
              </div>
            )}
            {deleteMessage && <p role="alert" className="wellness-delete-message">{deleteMessage}</p>}
          </section>
        </div>,
        document.querySelector('.wellness-root') ?? document.body
      )}
    </>}
    {screen === 'privacidad' && <>
      <Link className="wellness-back" href={member ? '/wellness/yo' : '/wellness/login'}>← {member ? 'Yo' : 'Volver'}</Link>
      <Title eyebrow="Balaria · Ley 1581 de 2012" intro={appText.privacidad_ley_1581.introduccion}>
        {appText.privacidad_ley_1581.titulo}
      </Title>
      <Card>
        <p><strong>{appText.privacidad_ley_1581.responsable}</strong></p>
      </Card>
      {appText.privacidad_ley_1581.secciones.map(section => (
        <Card key={section.titulo}>
          <h2>{section.titulo}</h2>
          <p>{benefit.enabled ? section.texto : section.texto.replace(', aplicar tu beneficio de cliente registrado al comprar', '')}</p>
        </Card>
      ))}
      {member && !demo && (
        <Card>
          <h2>Tus preferencias de privacidad</h2>
          <label className="wellness-consent">
            <input
              type="checkbox"
              checked={profile.allowPersonalization !== false}
              onChange={e => updateProfile({ allowPersonalization: e.target.checked })}
            />
            <span>
              <strong>{appText.privacidad_ley_1581.toggles.personalizacion_etiqueta}</strong>
              <br />
              <small>{appText.privacidad_ley_1581.toggles.personalizacion_ayuda}</small>
            </span>
          </label>
          <label className="wellness-consent">
            <input
              type="checkbox"
              checked={Boolean(profile.allowMarketingEmails)}
              onChange={e => updateProfile({ allowMarketingEmails: e.target.checked })}
            />
            <span>
              <strong>{appText.privacidad_ley_1581.toggles.correos_etiqueta}</strong>
              <br />
              <small>{appText.privacidad_ley_1581.toggles.correos_ayuda}</small>
            </span>
          </label>
          <div className="wellness-actions-row">
            <Link className="wellness-button wellness-button-secondary" href="/wellness/privacidad/solicitar">
              {appText.privacidad_ley_1581.acciones.solicitar_datos}
            </Link>
          </div>
        </Card>
      )}
    </>}
    {screen === 'solicitar-datos' && <>
      <Link className="wellness-back" href="/wellness/privacidad">← Privacidad y datos</Link>
      <Title eyebrow="Balaria · Ley 1581 de 2012" intro="Te enviaremos a tu correo una copia legible con los datos personales y registros asociados a tu cuenta.">
        Solicitar mis datos
      </Title>
      <form className="wellness-card wellness-form" onSubmit={event => void handleRequestDataSubmit(event)}>
        <label>
          Correo electrónico donde deseas recibir tus datos
          <input
            type="email"
            required
            autoComplete="email"
            value={dataRequestEmail}
            onChange={event => setDataRequestEmail(event.target.value)}
            placeholder="tu@correo.com"
          />
        </label>
        <p className="wellness-feedback">
          Recibirás un correo con el asunto «Recibimos tu solicitud de datos — Balaria» y un resumen legible de tu cuenta, tus productos y tus registros.
        </p>
        <div className="wellness-actions-row">
          <button type="submit" className="wellness-button" disabled={dataRequestBusy}>
            {dataRequestBusy ? 'Enviando solicitud…' : 'Solicitar mis datos'}
          </button>
          <Link className="wellness-button wellness-button-secondary" href="/wellness/privacidad">
            Volver
          </Link>
        </div>
        {dataRequestStatus && (
          <p role="status" className={dataRequestStatus.ok ? 'wellness-feedback' : 'wellness-delete-message'}>
            {dataRequestStatus.message}
          </p>
        )}
      </form>
    </>}
    {screen === 'bolsa' && <><Title intro="Revisa los productos antes de continuar." action={desktopCatalogButton}>Tu bolsa</Title><WellnessBag benefitEnabled={benefit.enabled} />{benefit.enabled && <Card><h2>Beneficio de cliente registrado</h2><p>{benefit.percent}% en productos elegibles. El total se calcula al pagar.</p></Card>}</>}
    {screen === 'demo' && <><Title eyebrow="Explora Balaria" intro="Un recorrido abierto por la app, sin iniciar sesión.">Tu espacio de bienestar.</Title><Card tone="wellness-hero"><div className="wellness-orb"><Icon name="respirar" size={46} /></div><h2>Una pausa empieza aquí</h2><Link className="wellness-button" href="/wellness/experiencias/respiracion">Iniciar respiración</Link></Card><div className="wellness-demo-grid">{[['Hoy', '/wellness/demo?screen=hoy'], ['Bienvenida', '/wellness/demo?screen=bienvenida'], ['Volver a Balaria', '/wellness/demo?screen=recompra'], ['Mis productos', '/wellness/demo?screen=productos'], ['Experiencias', '/wellness/demo?screen=experiencias'], ['Novedades', '/wellness/demo?screen=novedades'], ['Nubaria', '/wellness/demo?screen=nubaria'], ['Mi bolsa', '/wellness/demo?screen=bolsa'], ['Yo', '/wellness/demo?screen=yo']].map(([label, href]) => <Link key={label} className="wellness-row" href={href}>{label} <span>→</span></Link>)}</div><Link className="wellness-button" href="/wellness/login">Ingresar a mi cuenta</Link></>}
  </div>
}





