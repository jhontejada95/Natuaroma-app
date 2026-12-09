import Image from 'next/image'
import Link from 'next/link'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { ExpertPortrait } from './ExpertPortrait'

const portrait = '/team/alvaro-serna-original.png'
const expertQuote = 'Desde 1991, Álvaro Serna acompaña el trabajo botánico detrás de Natuaroma.'

export function ExpertSection({ compact = false }: { compact?: boolean }) {
  const hasPortrait = existsSync(path.join(process.cwd(), 'public', portrait))
  return <section id="experto" data-reveal="" className={`nat-expert ${compact ? 'nat-expert-compact' : ''}`} aria-labelledby="expert-title">
    <ExpertPortrait>{hasPortrait ? <Image src={portrait} alt="Retrato de Álvaro Serna" fill loading="lazy" sizes="(max-width: 640px) 176px, 196px" className="object-cover object-[center_28%]" /> : <div className="nat-expert-placeholder" role="img" aria-label="Retrato de Álvaro Serna pendiente"><span>ÁS</span><small>Retrato por incorporar</small></div>}</ExpertPortrait>
    <div className="nat-expert-copy">
      <p className="nat-eyebrow">La persona detrás de la fórmula</p>
      <h2 id="expert-title">Conoce a <em>Álvaro Serna.</em></h2>
      <p className="nat-expert-role">Químico detrás de Natuaroma</p>
      <p className="nat-expert-quote">{expertQuote}</p>
      <Link href="/nosotros#experto" className="nat-btn-secondary mt-6">Conocer nuestra historia</Link>
    </div>
  </section>
}
