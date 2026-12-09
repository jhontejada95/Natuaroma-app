import localFont from 'next/font/local'

export const balariaEditorial = localFont({
  src: [
    { path: '../fonts/CormorantGaramond.woff2', weight: '300 700', style: 'normal' },
    { path: '../fonts/CormorantGaramond-Italic.woff2', weight: '300 700', style: 'italic' },
  ],
  variable: '--font-balaria-editorial',
  display: 'swap',
})

export const balariaBody = localFont({
  src: '../fonts/Inter.woff2',
  weight: '300 700',
  variable: '--font-balaria-body',
  display: 'swap',
})

export const balariaFontClasses = `${balariaEditorial.variable} ${balariaBody.variable}`
