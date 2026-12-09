import type { MetadataRoute } from 'next'
import { APP_NAME } from '@/lib/brand'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: 'Tu pausa empieza aquí. Respiración, hábitos, aromas y descanso a tu ritmo.',
    start_url: '/wellness',
    id: '/wellness',
    scope: '/',
    display: 'standalone',
    background_color: '#F6F3EA',
    theme_color: '#0F2D23',
    orientation: 'portrait',
    categories: ['lifestyle'],
    icons: [
      {
        src: '/balaria/pwa/icon-192-any.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/balaria/pwa/icon-192-maskable.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/balaria/pwa/icon-512-any.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/balaria/pwa/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
