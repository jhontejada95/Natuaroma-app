'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { BalariaIcon } from '@/components/balaria/BalariaIcon'

export interface LinkedProductItem {
  slug: string
  name: string
  image: string
  detail: string
  href: string
  caption?: string
}

export type EditorialBlock =
  | { tipo: 'texto'; contenido: string }
  | { tipo: 'subtitulo'; contenido: string }
  | { tipo: 'lista'; ordenada: boolean; items: string[] }
  | { tipo: 'cita'; contenido: string; etiqueta?: string }
  | { tipo: 'separador' }
  | { tipo: 'imagen'; src: string; alt: string; caption?: string; contained?: boolean; href?: string }
  | { tipo: 'enlace_interno'; texto: string; href: string; detalle?: string; image?: string }
  | { tipo: 'enlace_externo'; texto: string; url: string; detalle?: string }

const CALLOUT_PREFIX_REGEX =
  /^(Cuidado del producto|Consejo de conservación|Uso seguro|Precauciones|Recordatorio de uso seguro|Idea adicional)/i

const LIST_LINE_REGEX = /^(\d+\.|-)\s+/

export function renderInlineMarkdown(text: string): ReactNode {
  if (!text.includes('*')) return text
  const parts = text.split(/(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g)
  if (parts.length === 1) return text

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

function pushLinesAsBlock(lines: string[], blocks: EditorialBlock[]) {
  if (lines.length === 0) return
  if (lines.every((l) => LIST_LINE_REGEX.test(l))) {
    const ordenada = /^\d+\./.test(lines[0] || '')
    blocks.push({
      tipo: 'lista',
      ordenada,
      items: lines.map((l) => l.replace(LIST_LINE_REGEX, '').trim()),
    })
    return
  }
  if (lines.every((l) => /^>\s?/.test(l))) {
    blocks.push({
      tipo: 'cita',
      contenido: lines.map((l) => l.replace(/^>\s?/, '').trim()).join(' '),
    })
    return
  }
  const text = lines.join('\n')
  const urlMatch = text.match(/https:\/\/[^\s)]+/)
  blocks.push({ tipo: 'texto', contenido: text })
  if (urlMatch) {
    blocks.push({
      tipo: 'enlace_externo',
      texto: 'Abrir recurso relacionado',
      url: urlMatch[0],
      detalle: urlMatch[0].replace(/^https:\/\//, ''),
    })
  }
}

export function buildNovedadBlocks(
  rawBodyInput: string,
  options?: {
    linkedProducts?: LinkedProductItem[]
    prebuiltBlocks?: EditorialBlock[]
  }
): EditorialBlock[] {
  if (options?.prebuiltBlocks && Array.isArray(options.prebuiltBlocks) && options.prebuiltBlocks.length > 0) {
    return options.prebuiltBlocks
  }

  const rawBody = (rawBodyInput || '').replace(/\r\n?/g, '\n')
  const chunks = rawBody
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)

  const blocks: EditorialBlock[] = []
  const linkedProducts = options?.linkedProducts ?? []
  const hasExplicitQuote = /^>\s?/m.test(rawBody)
  let insertedSecondaryImage = false

  chunks.forEach((chunk, index) => {
    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
    const firstLine = lines[0] || ''
    const restLines = lines.slice(1)

    if (lines.length === 1 && /^-{3,}$/.test(firstLine)) {
      blocks.push({ tipo: 'separador' })
      return
    }

    if (/^##\s+/.test(firstLine)) {
      blocks.push({
        tipo: 'subtitulo',
        contenido: firstLine.replace(/^##\s+/, '').trim(),
      })
      if (restLines.length > 0) {
        pushLinesAsBlock(restLines, blocks)
      }
      return
    }

    if (lines.length >= 1 && lines.every((l) => /^>\s?/.test(l))) {
      blocks.push({
        tipo: 'cita',
        contenido: lines.map((l) => l.replace(/^>\s?/, '').trim()).join(' '),
      })
      return
    }

    if (CALLOUT_PREFIX_REGEX.test(chunk)) {
      const colonIdx = chunk.indexOf(':')
      if (colonIdx > 0 && colonIdx < 48) {
        blocks.push({
          tipo: 'cita',
          etiqueta: chunk.slice(0, colonIdx).trim(),
          contenido: chunk.slice(colonIdx + 1).trim(),
        })
      } else {
        blocks.push({ tipo: 'cita', contenido: chunk })
      }
      return
    }

    const isListOnly = lines.length >= 1 && lines.every((l) => LIST_LINE_REGEX.test(l))
    const hasHeadingAndList = lines.length > 1 && restLines.every((l) => LIST_LINE_REGEX.test(l))

    if (hasHeadingAndList) {
      blocks.push({ tipo: 'subtitulo', contenido: firstLine.replace(/:$/, '') })
      const ordenada = /^\d+\./.test(restLines[0] || '')
      blocks.push({
        tipo: 'lista',
        ordenada,
        items: restLines.map((l) => l.replace(LIST_LINE_REGEX, '').trim()),
      })
    } else if (isListOnly) {
      const ordenada = /^\d+\./.test(firstLine)
      blocks.push({
        tipo: 'lista',
        ordenada,
        items: lines.map((l) => l.replace(LIST_LINE_REGEX, '').trim()),
      })
    } else if (index === 0 && chunks.length >= 3 && !hasExplicitQuote) {
      blocks.push({ tipo: 'cita', contenido: chunk })
    } else {
      const urlMatch = chunk.match(/https:\/\/[^\s)]+/)
      blocks.push({ tipo: 'texto', contenido: chunk })
      if (urlMatch) {
        blocks.push({
          tipo: 'enlace_externo',
          texto: 'Abrir recurso relacionado',
          url: urlMatch[0],
          detalle: urlMatch[0].replace(/^https:\/\//, ''),
        })
      }
    }

    if (!insertedSecondaryImage && index === 1 && linkedProducts.length > 1) {
      const secondProd = linkedProducts[1]
      blocks.push({
        tipo: 'imagen',
        src: secondProd.image,
        alt: secondProd.name,
        caption: secondProd.caption || secondProd.name,
        contained: true,
        href: secondProd.href,
      })
      insertedSecondaryImage = true
    }
  })

  if (rawBody.toLowerCase().includes('cierre tranquilo')) {
    blocks.push({
      tipo: 'enlace_interno',
      texto: 'Escuchar audio: Cierre tranquilo',
      detalle: 'Audio guiado · Experiencia con audífonos en Balaria',
      href: '/wellness/experiencias/audio/cierre-tranquilo?from=novedades',
    })
  }

  if (linkedProducts.length > 0) {
    linkedProducts.forEach((prod) => {
      blocks.push({
        tipo: 'enlace_interno',
        texto: prod.name,
        detalle: prod.detail,
        href: prod.href,
        image: prod.image,
      })
    })
  }

  return blocks
}

export function NovedadBodyRenderer({
  blocks,
  disableLinks = false,
}: {
  blocks: EditorialBlock[]
  disableLinks?: boolean
}) {
  return (
    <div className="wellness-blog-body">
      {blocks.map((block, idx) => {
        if (block.tipo === 'subtitulo') {
          return (
            <h2 key={idx} className="wellness-blog-heading">
              {renderInlineMarkdown(block.contenido)}
            </h2>
          )
        }
        if (block.tipo === 'texto') {
          return (
            <p key={idx} className="wellness-blog-paragraph">
              {renderInlineMarkdown(block.contenido)}
            </p>
          )
        }
        if (block.tipo === 'lista') {
          return block.ordenada ? (
            <ol key={idx} className="wellness-blog-list">
              {block.items.map((li, liIdx) => (
                <li key={liIdx}>{renderInlineMarkdown(li)}</li>
              ))}
            </ol>
          ) : (
            <ul key={idx} className="wellness-blog-list">
              {block.items.map((li, liIdx) => (
                <li key={liIdx}>{renderInlineMarkdown(li)}</li>
              ))}
            </ul>
          )
        }
        if (block.tipo === 'cita') {
          return (
            <blockquote key={idx} className="wellness-blog-quote">
              {block.etiqueta && <small>{block.etiqueta}</small>}
              <p>{renderInlineMarkdown(block.contenido)}</p>
            </blockquote>
          )
        }
        if (block.tipo === 'separador') {
          return <hr key={idx} className="wellness-blog-divider" />
        }
        if (block.tipo === 'imagen') {
          const figure = (
            <figure className={'wellness-blog-figure' + (block.contained ? ' is-contained' : '')}>
              <div className={block.contained ? 'wellness-blog-figure-inner' : ''}>
                <img src={block.src} alt={block.alt} />
              </div>
              {block.caption && <figcaption>{block.caption}</figcaption>}
            </figure>
          )
          if (block.href && !disableLinks) {
            return (
              <Link key={idx} href={block.href} className="wellness-blog-figure-link">
                {figure}
              </Link>
            )
          }
          return <div key={idx}>{figure}</div>
        }
        if (block.tipo === 'enlace_interno') {
          const content = (
            <>
              {block.image ? (
                <span className="wellness-thumb-frame wellness-thumb-sm" aria-hidden="true">
                  <img src={block.image} alt="" />
                </span>
              ) : (
                <span className="wellness-row-icon" aria-hidden="true">
                  <BalariaIcon name="sonido" size={18} />
                </span>
              )}
              <span>
                <strong>{block.texto}</strong>
                {block.detalle && <small>{block.detalle}</small>}
              </span>
              <span aria-hidden="true">→</span>
            </>
          )
          if (disableLinks) {
            return (
              <div key={idx} className="wellness-blog-link-card">
                {content}
              </div>
            )
          }
          return (
            <Link key={idx} href={block.href} className="wellness-blog-link-card">
              {content}
            </Link>
          )
        }
        if (block.tipo === 'enlace_externo') {
          const content = (
            <>
              <span className="wellness-row-icon" aria-hidden="true">
                <BalariaIcon name="explorar" size={18} />
              </span>
              <span>
                <strong>{block.texto}</strong>
                {block.detalle && <small>{block.detalle}</small>}
              </span>
              <span aria-hidden="true">↗</span>
            </>
          )
          if (disableLinks) {
            return (
              <div key={idx} className="wellness-blog-link-card is-external">
                {content}
              </div>
            )
          }
          return (
            <a
              key={idx}
              href={block.url}
              target="_blank"
              rel="noopener noreferrer"
              className="wellness-blog-link-card is-external"
            >
              {content}
            </a>
          )
        }
        return null
      })}
    </div>
  )
}
