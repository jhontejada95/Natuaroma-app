'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  FileUp,
  Image as ImageIcon,
  Sparkles,
  X,
} from 'lucide-react'
import { MAX_MD_IMPORT_BYTES } from '@/lib/mdImport'

export interface AiImportOutcome {
  avisos: string[]
  imagenBrief?: string
  excedeLimite?: boolean
}

interface AiAssistantBlockProps {
  getPrompt: () => string
  hasExistingContent: () => boolean
  onImportText: (text: string) => AiImportOutcome
  overwriteDescription?: string
  importSuccessNote?: string
}

const PERMANENT_DISCLAIMER =
  'La IA puede equivocarse o inventar datos. Revisa todo antes de publicar. El prompt le pide evitar afirmaciones médicas, pero la responsabilidad final del contenido es de quien publica.'

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2'

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fallback debajo si el navegador bloquea clipboard API
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function AiAssistantBlock({
  getPrompt,
  hasExistingContent,
  onImportText,
  overwriteDescription = 'El formulario ya tiene contenido. Si continúas, los campos editables se reemplazarán con los datos del archivo .md.',
  importSuccessNote,
}: AiAssistantBlockProps) {
  const panelId = useId()
  const modalTitleId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)
  const promptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const briefTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [open, setOpen] = useState(false)
  const [promptCopied, setPromptCopied] = useState(false)
  const [copyError, setCopyError] = useState('')
  const [briefCopied, setBriefCopied] = useState(false)

  const [lastFileName, setLastFileName] = useState('')
  const [hasImported, setHasImported] = useState(false)
  const [avisos, setAvisos] = useState<string[]>([])
  const [imagenBrief, setImagenBrief] = useState('')

  const [pendingImport, setPendingImport] = useState<{
    text: string
    fileName: string
  } | null>(null)

  useEffect(() => {
    return () => {
      if (promptTimerRef.current) clearTimeout(promptTimerRef.current)
      if (briefTimerRef.current) clearTimeout(briefTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!pendingImport) return
    cancelBtnRef.current?.focus()
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingImport(null)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [pendingImport])

  async function handleCopyPrompt() {
    setCopyError('')
    const ok = await copyTextToClipboard(getPrompt())
    if (!ok) {
      setCopyError('No pudimos copiar automáticamente. Verifica los permisos del portapapeles.')
      return
    }
    setPromptCopied(true)
    if (promptTimerRef.current) clearTimeout(promptTimerRef.current)
    promptTimerRef.current = setTimeout(() => setPromptCopied(false), 2500)
  }

  async function handleCopyBrief() {
    if (!imagenBrief) return
    const ok = await copyTextToClipboard(imagenBrief)
    if (!ok) return
    setBriefCopied(true)
    if (briefTimerRef.current) clearTimeout(briefTimerRef.current)
    briefTimerRef.current = setTimeout(() => setBriefCopied(false), 2500)
  }

  function applyImport(text: string, fileName: string) {
    const outcome = onImportText(text)
    setOpen(true)
    setLastFileName(fileName)
    setAvisos(outcome.avisos)
    setImagenBrief(outcome.imagenBrief?.trim() ?? '')
    setHasImported(!outcome.excedeLimite)
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (file.size > MAX_MD_IMPORT_BYTES) {
      setOpen(true)
      setLastFileName(file.name)
      setHasImported(false)
      setImagenBrief('')
      setAvisos(['El archivo supera el límite máximo de 200 KB y no se pudo importar.'])
      return
    }

    try {
      const text = await file.text()
      if (hasExistingContent()) {
        setPendingImport({ text, fileName: file.name })
      } else {
        applyImport(text, file.name)
      }
    } catch {
      setOpen(true)
      setLastFileName(file.name)
      setHasImported(false)
      setImagenBrief('')
      setAvisos(['No pudimos leer el archivo seleccionado. Verifica que sea un archivo de texto .md válido.'])
    }
  }

  function handleConfirmOverwrite() {
    if (!pendingImport) return
    const { text, fileName } = pendingImport
    setPendingImport(null)
    applyImport(text, fileName)
  }

  return (
    <section
      aria-label="Asistente de IA"
      className="rounded-xl border border-outline-variant bg-surface"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-4 rounded-xl px-6 py-4 text-left transition-colors hover:bg-surface-container-low ${focusRingClass}`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-fixed text-primary"
          >
            <Sparkles size={17} />
          </span>
          <div className="min-w-0">
            <span className="block font-display text-base font-semibold text-primary">
              Asistente de IA
            </span>
            <span className="block text-xs text-on-surface-variant">
              Copia el prompt para tu propia IA externa e importa el resultado en formato .md.
            </span>
          </div>
        </div>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`shrink-0 text-on-surface-variant transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          id={panelId}
          className="space-y-4 border-t border-outline-variant px-6 py-5"
        >
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className={`inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-surface shadow-sm transition-colors hover:bg-primary-container ${focusRingClass}`}
            >
              {promptCopied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {promptCopied ? 'Copiado' : 'Copiar prompt para tu IA'}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              onChange={handleFileChange}
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-fixed ${focusRingClass}`}
            >
              <FileUp size={16} aria-hidden="true" />
              Importar archivo .md
            </button>

            <span className="text-xs text-on-surface-variant">
              Todo ocurre en tu navegador; esta app no envía datos a ninguna IA.
            </span>
          </div>

          {copyError && (
            <p
              role="alert"
              className="rounded-lg bg-error-container px-3.5 py-2.5 text-xs font-medium text-on-error-container"
            >
              {copyError}
            </p>
          )}

          {/* Texto visible permanente */}
          <div className="flex items-start gap-2.5 rounded-lg border border-outline-variant/80 bg-surface-container-low px-4 py-3 text-xs leading-relaxed text-on-surface-variant">
            <AlertTriangle
              size={15}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-secondary"
            />
            <p>{PERMANENT_DISCLAIMER}</p>
          </div>

          {/* Región accesible para estado de copiado, importación y avisos */}
          <div aria-live="polite" aria-atomic="false" className="space-y-3">
            {promptCopied && (
              <p className="sr-only">Prompt copiado al portapapeles.</p>
            )}

            {hasImported && lastFileName && (
              <div className="rounded-lg border border-primary/25 bg-primary-fixed/40 px-4 py-3 text-xs text-primary">
                <p className="font-semibold">
                  Archivo importado: <span className="font-mono">{lastFileName}</span>
                </p>
                {importSuccessNote && <p className="mt-1 text-on-surface-variant">{importSuccessNote}</p>}
                {avisos.length === 0 && (
                  <p className="mt-1">
                    No se detectaron avisos automáticos. Revisa igualmente todos los campos antes de guardar.
                  </p>
                )}
              </div>
            )}

            {avisos.length > 0 && (
              <div className="rounded-lg border border-secondary-fixed-dim bg-secondary-fixed/35 px-4 py-3.5 text-xs text-on-secondary-fixed">
                <p className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle size={14} aria-hidden="true" className="shrink-0 text-secondary" />
                  Avisos para revisar ({avisos.length})
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed">
                  {avisos.map((aviso, idx) => (
                    <li key={idx}>{aviso}</li>
                  ))}
                </ul>
              </div>
            )}

            {imagenBrief && (
              <div className="rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3.5 text-xs text-on-surface">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-semibold text-primary">
                    <ImageIcon size={14} aria-hidden="true" className="shrink-0" />
                    Nota de imagen sugerida (imagen_brief)
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className={`inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary-fixed ${focusRingClass}`}
                  >
                    {briefCopied ? (
                      <Check size={13} aria-hidden="true" />
                    ) : (
                      <Copy size={13} aria-hidden="true" />
                    )}
                    {briefCopied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <p className="mt-2 leading-relaxed text-on-surface-variant">{imagenBrief}</p>
                <p className="mt-1.5 text-[11px] text-on-surface-variant/80">
                  Solo informativo: no modifica la imagen actual del formulario.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal centrado de confirmación antes de sobrescribir */}
      {pendingImport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          onClick={() => setPendingImport(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id={modalTitleId}
                className="font-display text-xl font-semibold text-primary"
              >
                ¿Reemplazar contenido actual?
              </h2>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                aria-label="Cerrar"
                className={`rounded-lg p-1 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface ${focusRingClass}`}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
              {overwriteDescription}
            </p>
            <p className="mt-2 text-xs text-on-surface-variant">
              Archivo seleccionado: <strong className="font-mono text-on-surface">{pendingImport.fileName}</strong>
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={() => setPendingImport(null)}
                className={`rounded-lg border border-outline-variant px-4 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container ${focusRingClass}`}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmOverwrite}
                className={`rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-surface transition-colors hover:bg-primary-container ${focusRingClass}`}
              >
                Sí, reemplazar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
