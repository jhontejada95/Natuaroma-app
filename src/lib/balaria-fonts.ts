import { Cormorant_Garamond, Inter } from 'next/font/google'

export const balariaEditorial = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-balaria-editorial',
  display: 'swap',
})

export const balariaBody = Inter({
  subsets: ['latin'],
  variable: '--font-balaria-body',
  display: 'swap',
})

export const balariaFontClasses = `${balariaEditorial.variable} ${balariaBody.variable}`
