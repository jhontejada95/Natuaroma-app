'use client'

import { createClient } from '@/lib/supabase/client'

export const ALLOWED_ADMIN_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
])

export const MAX_ADMIN_IMAGE_BYTES = 5 * 1024 * 1024

const EXT_FROM_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

export function slugifyText(value: string, maxLength = 96): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
}

export async function uploadAdminImage({
  bucket,
  file,
  folder,
  filePrefix = 'imagen',
}: {
  bucket: string
  file: File
  folder?: string
  filePrefix?: string
}): Promise<{ publicUrl: string | null; error: string | null }> {
  if (!ALLOWED_ADMIN_IMAGE_TYPES.has(file.type)) {
    return {
      publicUrl: null,
      error: 'Formato no permitido. Sube una imagen JPG, PNG, WebP o AVIF.',
    }
  }

  if (file.size > MAX_ADMIN_IMAGE_BYTES) {
    return {
      publicUrl: null,
      error: 'La imagen supera los 5 MB. Elige un archivo más liviano.',
    }
  }

  const ext = EXT_FROM_MIME[file.type] || 'webp'
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : String(Date.now()).slice(-6)

  const cleanFolder = folder ? slugifyText(folder, 64) : ''
  const cleanPrefix = slugifyText(filePrefix, 40) || 'imagen'
  const filePath = cleanFolder
    ? `${cleanFolder}/${Date.now()}-${randomPart}.${ext}`
    : `${cleanPrefix}-${Date.now()}-${randomPart}.${ext}`

  try {
    const supabase = createClient()
    const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })

    if (error) {
      return {
        publicUrl: null,
        error: `No pudimos subir la imagen. Verifica que el bucket ${bucket} y sus políticas estén aplicados en Supabase.`,
      }
    }

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(filePath)
    if (!publicData?.publicUrl) {
      return {
        publicUrl: null,
        error: 'No pudimos obtener la URL pública de la imagen.',
      }
    }

    return { publicUrl: publicData.publicUrl, error: null }
  } catch {
    return {
      publicUrl: null,
      error: 'Ocurrió un error al subir la imagen. Intenta de nuevo.',
    }
  }
}
