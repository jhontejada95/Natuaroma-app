import { WellnessScreen } from '@/components/wellness/WellnessApp'
import { getWellnessProductSlugs, getWellnessNews } from '@/lib/wellnessProducts'

export default async function Page() {
  const [owned, news] = await Promise.all([getWellnessProductSlugs(), getWellnessNews()])
  return <WellnessScreen screen="hoy" initialOwned={owned} news={news} />
}
