import localFont from 'next/font/local'

export const balariaEditorial = localFont({
  src: [
    { path: '../fonts/CormorantGaramond.ttf', weight: '100 900', style: 'normal' },
    { path: '../fonts/CormorantGaramond-Italic.ttf', weight: '100 900', style: 'italic' },
  ],
  variable: '--font-balaria-editorial',
  display: 'swap',
})

export const balariaBody = localFont({
  src: '../fonts/Inter.ttf',
  weight: '100 900',
  variable: '--font-balaria-body',
  display: 'swap',
})

export const balariaFontClasses = `${balariaEditorial.variable} ${balariaBody.variable}`
