'use client'

import { useMemo, useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'
import {
  Upload,
  X,
  Image as ImageIcon,
  Heading2,
  Quote,
  Bold,
  Italic,
  List,
  ListOrdered,
  Eye,
  Pencil,
  Search,
} from 'lucide-react'
import { slugifyText, uploadAdminImage } from '@/lib/supabase/storageUpload'
import {
  buildNovedadBlocks,
  NovedadBodyRenderer,
  type LinkedProductItem,
} from '@/components/wellness/NovedadBodyRenderer'
import '@/components/wellness/novedad-preview.css'
import { DeleteNovedadModalButton } from './DeleteNovedadModalButton'
import { AiAssistantBlock } from '@/components/admin/AiAssistantBlock'
import { buildNovedadPrompt } from '@/lib/aiPrompts'
import { parseNovedadMd } from '@/lib/mdImport'

const inputClass =
  'w-full px-4 py-2.5 bg-surface-dim border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors text-sm'
const labelClass = 'block text-sm font-semibold text-foreground mb-1.5'

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function toIsoString(localValue: string): string {
  const trimmed = localValue.trim()
  if (!trimmed) return ''
  const d = new Date(trimmed)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString()
}

type FormatAction = 'heading' | 'quote' | 'bold' | 'italic' | 'ul' | 'ol'

function SubmitButtons({
  mode,
  isPublished,
  uploading,
  onTriggerIntent,
  onResetSaveIntent,
}: {
  mode: 'create' | 'edit'
  isPublished: boolean
  uploading: boolean
  onTriggerIntent: (intent: 'publish' | 'unpublish') => void
  onResetSaveIntent: () => void
}) {
  const { pending, data } = useFormStatus()
  const intent = data?.get('intent')
  const disabled = pending || uploading

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <a
        href="/admin/novedades"
        className="rounded-lg border border-outline-variant px-5 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
      >
        Cancelar
      </a>

      <button
        type="submit"
        disabled={disabled}
        onClick={onResetSaveIntent}
        className="rounded-lg bg-primary px-7 py-2.5 text-sm font-semibold text-surface shadow-sm transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
      >
        {pending && (!intent || intent === 'save') ? 'Guardando…' : 'Guardar'}
      </button>

      {mode === 'edit' && isPublished ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onTriggerIntent('unpublish')}
          className="rounded-lg border border-outline-variant bg-surface-container px-5 py-2.5 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-dim disabled:cursor-wait disabled:opacity-60"
        >
          {pending && intent === 'unpublish' ? 'Despublicando…' : 'Despublicar'}
        </button>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onTriggerIntent('publish')}
          className="rounded-lg border border-primary/30 bg-primary-fixed px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
        >
          {pending && intent === 'publish' ? 'Publicando…' : 'Publicar'}
        </button>
      )}
    </div>
  )
}

export interface CatalogProductOption {
  slug: string
  name: string
  image: string
  isActive: boolean
  detail?: string
  presentation?: string | null
}

export interface NovedadFormValues {
  id?: string
  title: string
  slug: string
  summary: string
  body: string
  image_url: string
  published_at: string | null
  productos_enlazados?: string[]
}

export function NovedadForm({
  mode,
  action,
  initial,
  deleteAction,
  catalogProducts = [],
}: {
  mode: 'create' | 'edit'
  action: (formData: FormData) => void | Promise<void>
  initial?: NovedadFormValues
  deleteAction?: (id: string) => void | Promise<void>
  catalogProducts?: CatalogProductOption[]
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(mode === 'edit' || Boolean(initial?.slug))
  const [summary, setSummary] = useState(initial?.summary ?? '')
  const [body, setBody] = useState(initial?.body ?? '')
  const [bodyTab, setBodyTab] = useState<'edit' | 'preview'>('edit')
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? '')
  const [publishedAtLocal, setPublishedAtLocal] = useState(() => toDatetimeLocal(initial?.published_at))
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initial?.productos_enlazados ?? [])
  const [productQuery, setProductQuery] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [validationError, setValidationError] = useState('')

  const formRef = useRef<HTMLFormElement>(null)
  const intentRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null)

  const wasPublishedInitial = Boolean(
    initial?.published_at && new Date(initial.published_at).getTime() <= Date.now()
  )

  const publishedAtIso = toIsoString(publishedAtLocal)
  const liveStatus: 'publicada' | 'programada' | 'borrador' = useMemo(() => {
    if (!publishedAtIso) return 'borrador'
    const ts = new Date(publishedAtIso).getTime()
    if (Number.isNaN(ts)) return 'borrador'
    if (ts > Date.now()) return 'programada'
    return wasPublishedInitial ? 'publicada' : 'borrador'
  }, [publishedAtIso, wasPublishedInitial])

  const statusMeta = {
    publicada: {
      label: 'Publicada',
      badgeClass: 'bg-primary-fixed text-primary',
      description: 'Visible en la sección Novedades de Balaria.',
    },
    programada: {
      label: 'Programada',
      badgeClass: 'bg-secondary-fixed text-on-secondary-fixed',
      description: 'Se publicará automáticamente en Balaria en la fecha configurada.',
    },
    borrador: {
      label: 'Borrador',
      badgeClass: 'border border-outline-variant bg-surface-container text-foreground/70',
      description: 'Solo visible en el panel. Al pulsar Guardar permanece en borrador hasta que pulses Publicar.',
    },
  }[liveStatus]

  const pastDateBlockedOnDraft = Boolean(
    publishedAtIso && !wasPublishedInitial && new Date(publishedAtIso).getTime() <= Date.now()
  )

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle)
    if (mode === 'create' && !slugTouched) {
      setSlug(slugifyText(nextTitle, 96))
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true)
    setSlug(nextSlug.toLowerCase().replace(/[^a-z0-9-]/g, ''))
  }

  function triggerIntent(nextIntent: 'publish' | 'unpublish') {
    if (intentRef.current) {
      intentRef.current.value = nextIntent
    }
    formRef.current?.requestSubmit()
  }

  function resetSaveIntent() {
    if (intentRef.current) {
      intentRef.current.value = 'save'
    }
  }

  function applyFormat(kind: FormatAction) {
    const textarea = bodyTextareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart ?? body.length
    const end = textarea.selectionEnd ?? body.length
    const selected = body.slice(start, end)
    let inserted = ''
    let nextSelStart = start
    let nextSelEnd = end

    if (kind === 'bold') {
      const content = selected || 'texto en negrita'
      inserted = `**${content}**`
      nextSelStart = start + 2
      nextSelEnd = start + 2 + content.length
    } else if (kind === 'italic') {
      const content = selected || 'texto en cursiva'
      inserted = `*${content}*`
      nextSelStart = start + 1
      nextSelEnd = start + 1 + content.length
    } else if (kind === 'heading') {
      const content = selected || 'Subtítulo'
      const prefix = start > 0 && !body.slice(0, start).endsWith('\n') ? '\n\n' : ''
      inserted = `${prefix}## ${content}`
      nextSelStart = start + prefix.length + 3
      nextSelEnd = nextSelStart + content.length
    } else if (kind === 'quote') {
      const content = selected || 'Cita destacada'
      const lines = content.split('\n').map((l) => `> ${l}`)
      const prefix = start > 0 && !body.slice(0, start).endsWith('\n') ? '\n\n' : ''
      inserted = `${prefix}${lines.join('\n')}`
      nextSelStart = start + prefix.length + 2
      nextSelEnd = start + inserted.length
    } else if (kind === 'ul') {
      const content = selected || 'Elemento de lista'
      const lines = content.split('\n').map((l) => `- ${l.replace(/^-\s+/, '')}`)
      const prefix = start > 0 && !body.slice(0, start).endsWith('\n') ? '\n' : ''
      inserted = `${prefix}${lines.join('\n')}`
      nextSelStart = start + prefix.length + 2
      nextSelEnd = start + inserted.length
    } else if (kind === 'ol') {
      const content = selected || 'Primer paso'
      const lines = content
        .split('\n')
        .map((l, idx) => `${idx + 1}. ${l.replace(/^\d+\.\s+/, '')}`)
      const prefix = start > 0 && !body.slice(0, start).endsWith('\n') ? '\n' : ''
      inserted = `${prefix}${lines.join('\n')}`
      nextSelStart = start + prefix.length + 3
      nextSelEnd = start + inserted.length
    }

    const nextBody = body.slice(0, start) + inserted + body.slice(end)
    setBody(nextBody)

    requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(nextSelStart, nextSelEnd)
    })
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError('')
    setUploading(true)
    const result = await uploadAdminImage({
      bucket: 'balaria-novedades',
      file,
      filePrefix: slug || title || 'novedad',
    })

    if (result.error) {
      setUploadError(result.error)
    } else if (result.publicUrl) {
      setImageUrl(result.publicUrl)
    }

    setUploading(false)
    e.target.value = ''
  }

  function toggleProductSlug(prodSlug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(prodSlug) ? prev.filter((s) => s !== prodSlug) : [...prev, prodSlug]
    )
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    setValidationError('')
    const trimmedTitle = title.trim()
    const trimmedSlug = slug.trim()
    const trimmedImage = imageUrl.trim()
    const activeIntent = intentRef.current?.value || 'save'

    if (trimmedTitle.length < 3) {
      e.preventDefault()
      setValidationError('El título debe tener al menos 3 caracteres.')
      return
    }

    if (mode === 'create' && !SLUG_REGEX.test(trimmedSlug)) {
      e.preventDefault()
      setValidationError('El slug solo puede tener letras minúsculas, números y guiones.')
      return
    }

    if (
      trimmedImage &&
      !trimmedImage.startsWith('/') &&
      !trimmedImage.startsWith('https://') &&
      !trimmedImage.startsWith('http://')
    ) {
      e.preventDefault()
      setValidationError('La imagen debe ser una URL válida (https://...) o una ruta local (/...).')
      return
    }

    if (activeIntent === 'save' && pastDateBlockedOnDraft) {
      e.preventDefault()
      setValidationError(
        'Guardar nunca publica de inmediato. Limpia la fecha para dejarla en borrador, elige una fecha futura para programar o pulsa Publicar.'
      )
    }
  }

  const previewValid =
    imageUrl.trim().startsWith('/') ||
    imageUrl.trim().startsWith('https://') ||
    imageUrl.trim().startsWith('http://')

  const productBySlug = useMemo(
    () => new Map(catalogProducts.map((p) => [p.slug, p])),
    [catalogProducts]
  )

  const filteredProducts = useMemo(() => {
    const q = productQuery
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
    if (!q) return catalogProducts
    return catalogProducts.filter((p) =>
      `${p.name} ${p.slug}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .includes(q)
    )
  }, [catalogProducts, productQuery])

  const previewLinkedProducts: LinkedProductItem[] = useMemo(() => {
    return selectedSlugs
      .map((s) => productBySlug.get(s))
      .filter((p): p is CatalogProductOption => Boolean(p))
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        image: p.image,
        detail: p.detail ? `${p.detail} · Ver producto` : 'Ver producto',
        href: `/productos/${p.slug}`,
        caption: p.name,
      }))
  }, [selectedSlugs, productBySlug])

  const previewBlocks = useMemo(
    () => buildNovedadBlocks(body, { linkedProducts: previewLinkedProducts }),
    [body, previewLinkedProducts]
  )

  function hasExistingContent() {
    return Boolean(
      title.trim() ||
        summary.trim() ||
        body.trim() ||
        selectedSlugs.length > 0 ||
        (mode === 'create' && slug.trim())
    )
  }

  function handleImportMarkdown(text: string) {
    const result = parseNovedadMd(text, {
      validProductSlugs: catalogProducts.map((p) => p.slug),
    })

    if (result.excedeLimite) {
      return { avisos: result.avisos, excedeLimite: true }
    }

    const nextAvisos = [...result.avisos]

    setTitle(result.campos.titulo)
    if (mode === 'create') {
      setSlug(result.campos.slug)
      setSlugTouched(Boolean(result.campos.slug))
    } else if (result.campos.slug && result.campos.slug !== slug) {
      nextAvisos.push(
        `El slug se mantuvo como "${slug}" porque estás editando una novedad existente.`
      )
    }
    setSummary(result.campos.resumen)
    setBody(result.campos.cuerpo)
    setSelectedSlugs(result.campos.productos_relacionados)
    setBodyTab('preview')
    setValidationError('')

    return {
      avisos: nextAvisos,
      imagenBrief: result.campos.imagen_brief,
    }
  }

  return (
    <form ref={formRef} action={action} onSubmit={handleFormSubmit} className="space-y-6">
      <input ref={intentRef} type="hidden" name="intent" defaultValue="save" />
      <input type="hidden" name="productos_enlazados" value={JSON.stringify(selectedSlugs)} />

      {/* Indicador claro de Estado (N1) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            Estado
          </span>
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}>
            {statusMeta.label}
          </span>
        </div>
        <p className="text-xs text-on-surface-variant">{statusMeta.description}</p>
      </div>

      {validationError && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {validationError}
        </p>
      )}

      {/* Asistente de IA (plegable) */}
      <AiAssistantBlock
        getPrompt={() =>
          buildNovedadPrompt(
            catalogProducts.map((p) => ({
              slug: p.slug,
              name: p.name,
              presentation: p.presentation ?? '',
            }))
          )
        }
        hasExistingContent={hasExistingContent}
        onImportText={handleImportMarkdown}
        overwriteDescription="Esta novedad ya tiene contenido. Si continúas, se reemplazarán título, slug (si es nueva), resumen, texto y productos relacionados. La fecha de publicación y la imagen actual no se modifican."
        importSuccessNote="Se abrió la pestaña Vista previa. La fecha de publicación no se modificó (permanece en borrador si aún no estaba publicada)."
      />

      {/* Contenido principal */}
      <div className="space-y-6 rounded-xl border border-outline-variant bg-surface p-6">
        <h2 className="border-b border-outline-variant pb-3 font-display font-semibold text-primary">
          Información principal
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="title" className={labelClass}>
              Título
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ej: Guía de aromas para tardes de lluvia"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="slug" className={labelClass}>
              Slug (URL)
            </label>
            <input
              id="slug"
              name="slug"
              type="text"
              required
              readOnly={mode === 'edit'}
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="guia-de-aromas-tardes-de-lluvia"
              className={`${inputClass} font-mono ${mode === 'edit' ? 'cursor-not-allowed opacity-70' : ''}`}
            />
            <p className="mt-1.5 text-xs text-on-surface-variant">
              {mode === 'edit'
                ? 'El slug no se modifica al editar para no romper enlaces publicados.'
                : 'Se genera automáticamente desde el título; puedes ajustarlo antes de guardar.'}
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="summary" className={labelClass}>
            Resumen
          </label>
          <textarea
            id="summary"
            name="summary"
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Resumen breve que aparece en la tarjeta de Novedades y al inicio de la lectura."
            className={`${inputClass} resize-y`}
          />
        </div>

        {/* Editor con barra de formato + Vista previa (N2) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="body" className="text-sm font-semibold text-foreground">
              Texto
            </label>

            <div className="inline-flex rounded-lg border border-outline-variant bg-surface-dim p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setBodyTab('edit')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors ${
                  bodyTab === 'edit'
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <Pencil size={13} />
                Editar
              </button>
              <button
                type="button"
                onClick={() => setBodyTab('preview')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors ${
                  bodyTab === 'preview'
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <Eye size={13} />
                Vista previa
              </button>
            </div>
          </div>

          {bodyTab === 'edit' ? (
            <>
              <div
                className="flex flex-wrap items-center gap-1 rounded-t-lg border border-b-0 border-outline-variant bg-surface-container px-2 py-1.5"
                role="toolbar"
                aria-label="Formato del texto"
              >
                <button
                  type="button"
                  onClick={() => applyFormat('heading')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface hover:text-primary"
                  title="Insertar subtítulo (## Subtítulo)"
                >
                  <Heading2 size={14} />
                  Subtítulo
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('quote')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface hover:text-primary"
                  title="Insertar cita (> texto)"
                >
                  <Quote size={14} />
                  Cita
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('bold')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface hover:text-primary"
                  title="Negrita (**texto**)"
                >
                  <Bold size={14} />
                  Negrita
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('italic')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface hover:text-primary"
                  title="Cursiva (*texto*)"
                >
                  <Italic size={14} />
                  Cursiva
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('ul')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface hover:text-primary"
                  title="Lista con viñetas (- elemento)"
                >
                  <List size={14} />
                  Lista
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('ol')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface hover:text-primary"
                  title="Lista numerada (1. paso)"
                >
                  <ListOrdered size={14} />
                  Numerada
                </button>
              </div>

              <textarea
                ref={bodyTextareaRef}
                id="body"
                name="body"
                rows={14}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={
                  'Escribe el contenido de la novedad...\n\n## Subtítulo\n\n> Cita destacada con estilo de marca\n\nTexto con **negrita** y *cursiva*.\n\n- Primer punto\n- Segundo punto\n\n---\n\n1. Primer paso\n2. Segundo paso'
                }
                className="w-full rounded-b-lg rounded-t-none border border-outline-variant bg-surface-dim px-4 py-3 text-sm leading-relaxed transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10 resize-y"
              />
            </>
          ) : (
            <>
              <input type="hidden" name="body" value={body} />
              <div className="balaria-novedad-preview">
                <article className="wellness-blog">
                  <header className="wellness-blog-hero">
                    <p className="wellness-eyebrow">Novedades</p>
                    <h1>{title.trim() || 'Título de la novedad'}</h1>
                    {summary.trim() && <p className="wellness-blog-lead">{summary.trim()}</p>}
                    {previewValid && (
                      <div className="wellness-blog-cover">
                        <img src={imageUrl.trim()} alt={title || 'Portada'} />
                      </div>
                    )}
                  </header>
                  {previewBlocks.length > 0 ? (
                    <NovedadBodyRenderer blocks={previewBlocks} disableLinks />
                  ) : (
                    <p className="text-sm text-on-surface-variant italic">
                      Escribe texto en la pestaña Editar para ver la vista previa aquí.
                    </p>
                  )}
                </article>
              </div>
            </>
          )}

          <div className="rounded-lg border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-xs text-on-surface-variant leading-relaxed">
            <strong className="font-semibold text-foreground">Formato admitido:</strong>{' '}
            <code className="font-mono text-primary">## Subtítulo</code> ·{' '}
            <code className="font-mono text-primary">&gt; Cita</code> ·{' '}
            <code className="font-mono text-primary">**negrita**</code> ·{' '}
            <code className="font-mono text-primary">*cursiva*</code> ·{' '}
            <code className="font-mono text-primary">- Lista</code> ·{' '}
            <code className="font-mono text-primary">1. Numerada</code> ·{' '}
            <code className="font-mono text-primary">---</code> separador · línea en blanco para nuevo párrafo.
          </div>
        </div>
      </div>

      {/* Imagen */}
      <div className="space-y-4 rounded-xl border border-outline-variant bg-surface p-6">
        <h2 className="border-b border-outline-variant pb-3 font-display font-semibold text-primary">
          Imagen de portada
        </h2>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="image_url" className={labelClass}>
              URL o ruta de la imagen
            </label>
            <input
              id="image_url"
              name="image_url"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/balaria/novedades/mi-imagen.webp o https://..."
              className={`${inputClass} font-mono`}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-fixed disabled:cursor-wait disabled:opacity-60"
            >
              <Upload size={16} />
              {uploading ? 'Subiendo…' : 'Subir archivo'}
            </button>
            {imageUrl && (
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-3 py-2.5 text-sm text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
                title="Quitar imagen"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-on-surface-variant">
          Sube una imagen al bucket <code className="font-mono">balaria-novedades</code> (JPG, PNG, WebP o AVIF, máx. 5 MB) o pega una URL/ruta existente.
        </p>

        {uploadError && (
          <p role="alert" className="rounded-xl bg-error-container p-3 text-sm text-on-error-container">
            {uploadError}
          </p>
        )}

        {previewValid ? (
          <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-dim">
            <img
              src={imageUrl.trim()}
              alt={title || 'Vista previa de la novedad'}
              className="max-h-64 w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-surface-dim px-4 py-6 text-sm text-on-surface-variant">
            <ImageIcon size={18} className="shrink-0 opacity-60" />
            <span>Sin imagen seleccionada. Aquí verás la vista previa cuando subas o pegues una.</span>
          </div>
        )}
      </div>

      {/* Productos relacionados (opcional) — N3 */}
      <div className="space-y-4 rounded-xl border border-outline-variant bg-surface p-6">
        <div className="border-b border-outline-variant pb-3">
          <h2 className="font-display font-semibold text-primary">
            Productos relacionados (opcional)
          </h2>
          <p className="mt-1 text-xs text-on-surface-variant">
            Los productos seleccionados se muestran como tarjetas enlazadas dentro de la novedad y como imagen de apoyo si no hay portada.
          </p>
        </div>

        {selectedSlugs.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedSlugs.map((s) => {
              const prod = productBySlug.get(s)
              return (
                <span
                  key={s}
                  className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary-fixed/60 py-1 pl-1.5 pr-2.5 text-xs font-medium text-primary"
                >
                  {prod?.image && (
                    <img
                      src={prod.image}
                      alt=""
                      className="h-6 w-6 rounded-full bg-white object-contain p-0.5"
                    />
                  )}
                  <span>{prod?.name ?? s}</span>
                  <button
                    type="button"
                    onClick={() => toggleProductSlug(s)}
                    aria-label={`Quitar ${prod?.name ?? s}`}
                    className="rounded-full p-0.5 text-primary/70 hover:bg-primary/15 hover:text-primary"
                  >
                    <X size={13} />
                  </button>
                </span>
              )
            })}
          </div>
        )}

        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant"
          />
          <input
            type="search"
            value={productQuery}
            onChange={(e) => setProductQuery(e.target.value)}
            placeholder="Buscar producto por nombre o slug..."
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="max-h-60 divide-y divide-outline-variant/60 overflow-y-auto rounded-lg border border-outline-variant bg-surface-dim/40">
          {filteredProducts.length === 0 ? (
            <p className="p-4 text-center text-xs text-on-surface-variant">
              No hay productos que coincidan con la búsqueda.
            </p>
          ) : (
            filteredProducts.map((prod) => {
              const checked = selectedSlugs.includes(prod.slug)
              return (
                <label
                  key={prod.slug}
                  className={`flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface ${
                    checked ? 'bg-primary-fixed/25' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProductSlug(prod.slug)}
                    className="h-4 w-4 shrink-0 accent-primary rounded"
                  />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant bg-white p-1">
                    <img
                      src={prod.image}
                      alt=""
                      className="max-h-full max-w-full object-contain"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {prod.name}
                    </span>
                    <span className="block truncate font-mono text-[11px] text-on-surface-variant">
                      {prod.slug}
                    </span>
                  </span>
                  {!prod.isActive && (
                    <span className="shrink-0 rounded-full bg-surface-container px-2 py-0.5 text-[10px] font-semibold text-foreground/55">
                      Sin publicar
                    </span>
                  )}
                </label>
              )
            })
          )}
        </div>
      </div>

      {/* Publicación */}
      <div className="space-y-4 rounded-xl border border-outline-variant bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
          <h2 className="font-display font-semibold text-primary">Publicación</h2>
          <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}>
            {statusMeta.label}
          </span>
        </div>

        <div className="max-w-md space-y-2">
          <label htmlFor="published_at_local" className={labelClass}>
            Fecha de publicación (opcional)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="published_at_local"
              type="datetime-local"
              value={publishedAtLocal}
              onChange={(e) => setPublishedAtLocal(e.target.value)}
              className={inputClass}
            />
            {publishedAtLocal && (
              <button
                type="button"
                onClick={() => setPublishedAtLocal('')}
                className="shrink-0 rounded-lg border border-outline-variant px-3 py-2.5 text-xs font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
              >
                Limpiar
              </button>
            )}
          </div>
          <input type="hidden" name="published_at" value={publishedAtIso} />
          <p className="text-xs text-on-surface-variant">
            Déjala vacía para guardar como borrador o elige una fecha futura para programar. El botón <strong>Guardar</strong> nunca publica una novedad nueva; para publicarla de inmediato usa <strong>Publicar</strong>.
          </p>
          {pastDateBlockedOnDraft && (
            <p className="text-xs font-medium text-error">
              Esa fecha está en el pasado. Límpiala para guardar como borrador, elige una fecha futura para programar o pulsa Publicar.
            </p>
          )}
        </div>
      </div>

      {/* Acciones */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div>
          {mode === 'edit' && initial?.id && deleteAction && (
            <DeleteNovedadModalButton
              id={initial.id}
              title={initial.title}
              onDelete={deleteAction}
              variant="button"
            />
          )}
        </div>

        <SubmitButtons
          mode={mode}
          isPublished={wasPublishedInitial}
          uploading={uploading}
          onTriggerIntent={triggerIntent}
          onResetSaveIntent={resetSaveIntent}
        />
      </div>
    </form>
  )
}
