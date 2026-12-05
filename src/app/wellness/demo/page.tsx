import type { Metadata } from 'next'
import { BalariaDemo } from '@/components/balaria/BalariaDemo'

export const metadata: Metadata = { title: 'Explora Balaria · Modo demo', robots: { index: false, follow: false } }

export default function Page() { return <BalariaDemo /> }
