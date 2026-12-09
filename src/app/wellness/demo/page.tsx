import type { Metadata } from 'next'
import { WellnessScreen } from '@/components/wellness/WellnessApp'
import { getBienvenidaPreviews } from '@/lib/wellnessProducts'

export const metadata: Metadata = { title: 'Recorrido de bienvenida · Balaria', robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ screen?: string; slug?: string }> }) {
  const params = await searchParams
  const screen = params.screen || 'demo'
  const bienvenidaPreviews = screen === 'bienvenida' ? getBienvenidaPreviews() : undefined
  return <WellnessScreen screen={screen} slug={params.slug} demo bienvenidaPreviews={bienvenidaPreviews} />
}
