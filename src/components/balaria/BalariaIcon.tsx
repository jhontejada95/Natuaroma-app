import type { SVGProps } from 'react'

const BALARIA_ICON_PATHS = {
  agua: 'M12 3C9 8 5 12 5 16a7 7 0 0 0 14 0c0-4-4-8-7-13z',
  amanecer: 'M3 18h18 M6 15a6 6 0 0 1 12 0 M12 3v4 M3 7l3 3 M21 7l-3 3',
  aroma: 'M6 21h12V10l-3-3H9l-3 3z M9 7V3h6v4 M9 15h6',
  bolsa: 'M6 8h12l-1 12H7L6 8z M9 8V6a3 3 0 0 1 6 0v2',
  calendario: 'M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16',
  confirmar: 'M4 12l5 5L20 6',
  diario: 'M5 3h12a2 2 0 0 1 2 2v16H5z M8 8h8 M8 12h8 M8 16h5',
  difusor: 'M5 21h14l-2-8H7z M8 9c-3-3 3-3 0-6 M15 9c-3-3 3-3 0-6',
  exhalar: 'M21 8H9C4 8 4 3 8 3 M21 13H4 M21 18H11c-5 0-5 4-1 4',
  explorar: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M9 9l8-2-2 8-8 2z',
  flor: 'M12 8C5-2 0 11 8 12c-8 5 2 13 4 4 3 9 12 1 4-4 8-1 3-14-4-4z',
  gratitud: 'M4 12h16 M12 4v16 M6 6l12 12 M18 6L6 18',
  habito: 'M5 5h14v15H5z M8 3v4 M16 3v4 M8 13l3 3 5-6',
  hoja: 'M4 20C4 5 12 3 21 3c0 12-5 17-14 15 M4 20L16 8',
  inhalar: 'M3 8h12c5 0 5-5 1-5 M3 13h17 M3 18h10c5 0 5 4 1 4',
  inicio: 'M3 11L12 3l9 8v9H3z M9 20v-7h6v7',
  meditacion: 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4 M8 11l4-2 4 2 4 5H4z M4 20h16',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  movimiento: 'M4 13l5-3 4 3 7-6 M15 7h5v5 M6 18h12',
  objetivo: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10',
  ojo: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  ojoCerrado: 'M3 3l18 18 M10 6.2A11 11 0 0 1 12 6c6 0 10 6 10 6a16 16 0 0 1-3.2 3.5 M6 7.7C3.5 9.3 2 12 2 12s4 6 10 6c1.4 0 2.7-.3 3.9-.8 M9.9 9.9a3 3 0 0 0 4.2 4.2',
  pausa: 'M8 5v14 M16 5v14',
  perfil: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M5 20a7 7 0 0 1 14 0',
  progreso: 'M4 20V4 M4 20h16 M7 15l5-5 4 3 4-7',
  racha: 'M12 3c2 5 7 7 7 12a7 7 0 0 1-14 0c0-3 2-5 4-7l1 5z',
  recordatorio: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16 M12 8v5l3 2 M3 4l3-2 M21 4l-3-2',
  reproducir: 'M8 4l12 8-12 8z',
  respirar: 'M3 12c3-8 6-8 9 0s6 8 9 0',
  ritual: 'M7 10h10v11H7z M12 3c-4 4-3 7 0 7s4-3 0-7z',
  sonido: 'M3 9h4l5-5v16l-5-5H3z M16 8q6 4 0 8 M19 5q9 7 0 14',
  sueno: 'M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15z',
  temporizador: 'M9 3h6 M12 3v3 M12 7a8 8 0 1 0 0 16a8 8 0 1 0 0-16 M12 11v5l3 2',
  tienda: 'M3 9l1.5-5h15L21 9M4 9v11h16V9M9 20v-6h6v6M3 9a3 3 0 0 0 6 0a3 3 0 0 0 6 0a3 3 0 0 0 6 0',
} as const

export type BalariaIconName = keyof typeof BALARIA_ICON_PATHS

interface BalariaIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  name: BalariaIconName
  size?: number
}

export function BalariaIcon({ name, size = 20, className, ...props }: BalariaIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d={BALARIA_ICON_PATHS[name]} />
    </svg>
  )
}
