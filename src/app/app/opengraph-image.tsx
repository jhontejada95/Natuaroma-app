import { ImageResponse } from 'next/og'
import { APP_NAME } from '@/lib/brand'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#F6F3EA',
          color: '#0F2D23',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 144 120"
            width="76"
            height="64"
          >
            <g transform="translate(12 10)">
              <path
                d="M 47,91 C 37,78 13,62 5,43 C -1,29 6,16 18,15 C 32,14 43,29 47,45 C 51,62 48,78 47,91 Z"
                fill="#8CA881"
              />
              <path
                d="M 55,67 C 54,51 46,34 45,19 C 44,6 52,0 61,3 C 74,6 77,20 72,35 C 68,48 61,58 55,67 Z"
                fill="#4E7052"
              />
              <path
                d="M 57,96 C 61,76 71,53 85,39 C 99,25 115,25 119,36 C 126,51 109,65 94,75 C 80,84 67,91 57,96 Z"
                fill="#0F2D23"
              />
            </g>
          </svg>
          <div
            style={{
              display: 'flex',
              fontSize: 36,
              letterSpacing: 8,
              fontFamily: 'sans-serif',
              fontWeight: 500,
              color: '#0F2D23',
            }}
          >
            {APP_NAME.toUpperCase()}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: 88,
            lineHeight: 1.08,
            maxWidth: 920,
            color: '#0F2D23',
          }}
        >
          <span>Tu pausa</span>
          <span style={{ fontStyle: 'italic' }}>empieza aquí.</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid #DDE8DE',
            paddingTop: 24,
            fontFamily: 'sans-serif',
            fontSize: 26,
            color: '#2E473D',
          }}
        >
          <span>Respiración, hábitos, aromas y descanso a tu ritmo.</span>
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: 999,
              background: '#C58A6B',
            }}
          />
        </div>
      </div>
    ),
    size,
  )
}
