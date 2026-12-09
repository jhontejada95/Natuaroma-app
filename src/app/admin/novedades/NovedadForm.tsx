'use client'

import { useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { DeleteNovedadModalButton } from './DeleteNovedadModalButton'

const inputClass =
  'w-full px-4 py-2.5 bg-surface-dim border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors text-sm'
const labelClass = 'block text-sm font-semibold text-foreground mb-1.5'

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
}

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

function SubmitButtons({
  mode,
  isPublished,
  uploading,
}: {
  mode: 'create' | 'edit'
  isPublished: boolean
  uploading: boolean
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

      {mode === 'edit' && isPublished ? (
        <button
          type="submit"
          name="intent"
          value="unpublish"
          disabled={disabled}
          className="rounded-lg border border-outline-variant bg-surface-container px-5 py-2.5 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-dim disabled:cursor-wait disabled:opacity-60"
        >
          {pending && intent === 'unpublish' ? 'Despublicando…' : 'Despublicar'}
        </button>
      ) : (
        <button
          type="submit"
          name="intent"
          value="publish"
          disabled={disabled}
          className="rounded-lg border border-primary/30 bg-primary-fixed px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
        >
          {pending && intent === 'publish' ? 'Publicando…' : 'Publicar'}
        </button>
      )}

      <button
        type="submit"
        name="intent"
        value="save"
        disabled={disabled}
        className="rounded-lg bg-primary px-7 py-2.5 text-sm font-semibold text-surface shadow-sm transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
      >
        {pending && intent === 'save' ? 'Guardando…' : 'Guardar'}
      </button>
    </div>
  )
}

export interface NovedadFormValues {
  id?: string
  title: string
  slug: string
  summary: string
  body: string
  image_url: string
  published_at: string | null
}

export function NovedadForm({
  mode,
  action,
  initial,
  deleteAction,
}: {
  mode: 'create' | 'edit'
  action: (formData: FormData) => void | Promise<void>
  initial?: NovedadFormValues
  deleteAction?: (id: string) => void | Promise<void>
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(mode === 'edit' || Boolean(initial?.slug))
  const [summary, setSummary] = useState(initial?.summary ?? '')
  const [body, setBody] = useState(initial?.body ?? '')
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? '')
  const [publishedAtLocal, setPublishedAtLocal] = useState(() => toDatetimeLocal(initial?.published_at))
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [validationError, setValidationError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isPublished = Boolean(
    initial?.published_at && new Date(initial.published_at).getTime() <= Date.now()
  )

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle)
    if (mode === 'create' && !slugTouched) {
      setSlug(slugify(nextTitle))
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true)
    setSlug(nextSlug.toLowerCase().replace(/[^a-z0-9-]/g, ''))
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError('')

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setUploadError('Formato no permitido. Sube una imagen JPG, PNG, WebP o AVIF.')
      e.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError('La imagen supera los 5 MB. Elige un archivo más liviano.')
      e.target.value = ''
      return
    }

    setUploading(true)
    try {
      const extFromMime: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/avif': 'avif',
      }
      const ext = extFromMime[file.type] || 'webp'
      const randomPart =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().slice(0, 8)
          : String(Date.now()).slice(-6)
      const baseSlug = slugify(slug || title || 'novedad').slice(0, 40) || 'novedad'
      const filePath = `${baseSlug}-${Date.now()}-${randomPart}.${ext}`

      const supabase = createClient()
      const { error } = await supabase.storage
        .from('balaria-novedades')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        })

      if (error) {
        setUploadError(
          'No pudimos subir la imagen. Verifica que el bucket balaria-novedades y sus políticas estén aplicados en Supabase.'
        )
        return
      }

      const { data: publicData } = supabase.storage
        .from('balaria-novedades')
        .getPublicUrl(filePath)

      if (publicData?.publicUrl) {
        setImageUrl(publicData.publicUrl)
      }
    } catch {
      setUploadError('Ocurrió un error al subir la imagen. Intenta de nuevo.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    setValidationError('')
    const trimmedTitle = title.trim()
    const trimmedSlug = slug.trim()
    const trimmedImage = imageUrl.trim()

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
    }
  }

  const publishedAtIso = toIsoString(publishedAtLocal)
  const previewValid =
    imageUrl.trim().startsWith('/') ||
    imageUrl.trim().startsWith('https://') ||
    imageUrl.trim().startsWith('http://')

  return (
    <form action={action} onSubmit={handleFormSubmit} className="space-y-6">
      {validationError && (
        <p role="alert" className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
          {validationError}
        </p>
      )}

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

        <div>
          <label htmlFor="body" className={labelClass}>
            Texto
          </label>
          <textarea
            id="body"
            name="body"
            rows={14}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={'Escribe el contenido de la novedad...\n\nSepara párrafos con una línea en blanco.\n\nQué necesitas:\n- Primer punto\n- Segundo punto'}
            className={`${inputClass} resize-y leading-relaxed`}
          />
          <p className="mt-1.5 text-xs text-on-surface-variant">
            Separa cada párrafo con una línea en blanco. Para listas, inicia cada renglón con <code className="font-mono">- </code> (o <code className="font-mono">1. </code> para pasos numerados).
          </p>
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

      {/* Publicación */}
      <div className="space-y-4 rounded-xl border border-outline-variant bg-surface p-6">
        <h2 className="border-b border-outline-variant pb-3 font-display font-semibold text-primary">
          Publicación
        </h2>

        <div className="max-w-sm">
          <label htmlFor="published_at_local" className={labelClass}>
            Fecha de publicación
          </label>
          <input
            id="published_at_local"
            type="datetime-local"
            value={publishedAtLocal}
            onChange={(e) => setPublishedAtLocal(e.target.value)}
            className={inputClass}
          />
          <input type="hidden" name="published_at" value={publishedAtIso} />
          <p className="mt-1.5 text-xs text-on-surface-variant">
            Déjala vacía para guardar como borrador. También puedes usar el botón Publicar o Despublicar abajo.
          </p>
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

        <SubmitButtons mode={mode} isPublished={isPublished} uploading={uploading} />
      </div>
    </form>
  )
}
