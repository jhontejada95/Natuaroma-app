'use client'

import { useRef, useState } from 'react'
import { Upload, X, Image as ImageIcon, ArrowLeft, ArrowRight, Star } from 'lucide-react'
import { slugifyText, uploadAdminImage } from '@/lib/supabase/storageUpload'

interface ProductImagesUploaderProps {
  slug: string
  productName?: string
  initialImages?: string[]
  onUploadingChange?: (uploading: boolean) => void
}

export function ProductImagesUploader({
  slug,
  productName = '',
  initialImages = [],
  onUploadingChange,
}: ProductImagesUploaderProps) {
  const [images, setImages] = useState<string[]>(() =>
    initialImages.filter((url) => typeof url === 'string' && url.trim().length > 0)
  )
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  function setBusy(next: boolean) {
    setUploading(next)
    onUploadingChange?.(next)
  }

  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    setUploadError('')
    setBusy(true)

    const folder = slugifyText(slug || productName || 'producto', 64) || 'producto'
    const uploadedUrls: string[] = []
    let firstError = ''

    for (const file of files) {
      const result = await uploadAdminImage({
        bucket: 'productos',
        folder,
        file,
      })
      if (result.error) {
        if (!firstError) firstError = result.error
      } else if (result.publicUrl) {
        uploadedUrls.push(result.publicUrl)
      }
    }

    if (uploadedUrls.length > 0) {
      setImages((prev) => [...prev, ...uploadedUrls])
    }
    if (firstError) {
      setUploadError(firstError)
    }

    setBusy(false)
    e.target.value = ''
  }

  function removeAt(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  function moveAt(index: number, delta: -1 | 1) {
    const target = index + delta
    setImages((prev) => {
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }

  function makePrimary(index: number) {
    if (index <= 0) return
    setImages((prev) => {
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.unshift(item)
      return next
    })
  }

  const folderPreview = slugifyText(slug || productName || 'producto', 64) || 'producto'

  return (
    <div className="space-y-4">
      <input type="hidden" name="images_json" value={JSON.stringify(images)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-on-surface-variant">
            Sube una o varias imágenes al bucket <code className="font-mono">productos/{folderPreview}/</code> (JPG, PNG, WebP o AVIF, máx. 5 MB). La primera imagen será la principal.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFilesChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-fixed disabled:cursor-wait disabled:opacity-60"
          >
            <Upload size={16} />
            {uploading ? 'Subiendo…' : images.length > 0 ? 'Agregar más imágenes' : 'Subir imágenes'}
          </button>
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="rounded-xl bg-error-container p-3 text-sm text-on-error-container">
          {uploadError}
        </p>
      )}

      {images.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-surface-dim px-4 py-8 text-sm text-on-surface-variant">
          <ImageIcon size={20} className="shrink-0 opacity-60" />
          <span>Sin imágenes cargadas. Puedes subir varias fotos y ordenarlas aquí mismo.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`group flex flex-col overflow-hidden rounded-xl border bg-surface-dim ${
                idx === 0 ? 'border-primary ring-1 ring-primary/20' : 'border-outline-variant'
              }`}
            >
              <div className="relative aspect-square bg-white">
                <img
                  src={url}
                  alt={`Imagen ${idx + 1} del producto`}
                  className="h-full w-full object-contain p-2"
                />
                {idx === 0 && (
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-surface shadow-sm">
                    <Star size={11} className="fill-current" />
                    Principal
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  title="Quitar imagen"
                  aria-label={`Quitar imagen ${idx + 1}`}
                  className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 text-on-surface-variant shadow-sm transition-colors hover:bg-error-container hover:text-error"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-1 border-t border-outline-variant bg-surface px-2.5 py-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveAt(idx, -1)}
                    title="Mover a la izquierda"
                    aria-label={`Mover imagen ${idx + 1} antes`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary disabled:opacity-35"
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveAt(idx, 1)}
                    title="Mover a la derecha"
                    aria-label={`Mover imagen ${idx + 1} después`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary disabled:opacity-35"
                  >
                    <ArrowRight size={14} />
                  </button>
                </div>

                {idx > 0 ? (
                  <button
                    type="button"
                    onClick={() => makePrimary(idx)}
                    className="rounded-md px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary-fixed"
                  >
                    Hacer principal
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-on-surface-variant">Portada</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
