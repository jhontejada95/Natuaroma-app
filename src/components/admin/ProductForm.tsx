'use client'

import { useState, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'
import { Plus, X } from 'lucide-react'
import { ProductImagesUploader } from '@/components/admin/ProductImagesUploader'
import { AiAssistantBlock } from '@/components/admin/AiAssistantBlock'
import { buildProductoPrompt } from '@/lib/aiPrompts'
import { parseProductoMd } from '@/lib/mdImport'
import { slugifyText, uploadAdminImage } from '@/lib/supabase/storageUpload'

const inputClass =
  'w-full px-4 py-2.5 bg-surface-dim border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors text-sm'
const labelClass = 'block text-sm font-semibold text-foreground mb-1.5'

export interface ProductFormInitial {
  name: string
  slug: string
  short_description: string
  price: number
  stock: number
  status: string
  category_id: string
  visible_natuaroma: boolean
  visible_balaria: boolean
  visible_catalogo: boolean
  catalogo_destacado: boolean
  catalogo_orden: number
  uso_detallado: string
  rituals: Array<{ id?: string; titulo: string; texto: string; imagen_url: string | null }>
  images: string[]
  presentation: string
  long_description: string
  ingredients: string
  usage: string
  warnings: string
  benefits: string[]
}

function SubmitButton({ mode, uploading, blocked = false }: { mode: 'create' | 'edit'; uploading: boolean; blocked?: boolean }) {
  const { pending } = useFormStatus()
  const disabled = pending || uploading || blocked

  return (
    <button
      type="submit"
      disabled={disabled}
      className="bg-primary text-surface px-8 py-2.5 rounded-lg hover:bg-primary-container transition-colors font-semibold shadow-sm disabled:cursor-wait disabled:opacity-60"
    >
      {pending
        ? 'Guardando…'
        : mode === 'create'
          ? 'Guardar producto'
          : 'Guardar cambios'}
    </button>
  )
}

export function ProductForm({
  mode,
  action,
  categories,
  initial,
  destacadosOtros = [],
}: {
  mode: 'create' | 'edit'
  action: (formData: FormData) => void | Promise<void>
  categories: Array<{ id: string; name: string }>
  initial?: ProductFormInitial
  /** Otros productos que ya son destacados (sin contar este), para validar al instante */
  destacadosOtros?: Array<{ id: string; name: string; orden: number }>
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(mode === 'edit' || Boolean(initial?.slug))
  const [shortDescription, setShortDescription] = useState(initial?.short_description ?? '')
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? '')
  const [presentation, setPresentation] = useState(initial?.presentation ?? '')
  const [longDescription, setLongDescription] = useState(initial?.long_description ?? '')
  const [ingredients, setIngredients] = useState(initial?.ingredients ?? '')
  const [usage, setUsage] = useState(initial?.usage ?? '')
  const [warnings, setWarnings] = useState(initial?.warnings ?? '')
  const [benefits, setBenefits] = useState<string[]>(initial?.benefits ?? [])
  const [benefitDraft, setBenefitDraft] = useState('')
  const [uploading, setUploading] = useState(false)
  const [visibleCatalogo, setVisibleCatalogo] = useState(initial?.visible_catalogo ?? false)
  const [rituals, setRituals] = useState(initial?.rituals ?? [])
  const [ritualError, setRitualError] = useState('')
  const [destacado, setDestacado] = useState(initial?.catalogo_destacado ?? false)
  const [orden, setOrden] = useState(String(initial?.catalogo_orden ?? 0))
  const formRef = useRef<HTMLFormElement>(null)
  const draftKey = `admin-product-draft-${mode}-${initial?.slug ?? 'nuevo'}`

  // Validación inmediata de destacados (máximo 6 y orden distinto), sin esperar a guardar
  const MAX_DEST = 6
  const ordenNum = Number(orden)
  let destacadoError = ''
  if (visibleCatalogo && destacado) {
    const usados = destacadosOtros.map((p) => p.orden)
    const libres = Array.from({ length: MAX_DEST }, (_, i) => i + 1).filter((n) => !usados.includes(n))
    if (destacadosOtros.length >= MAX_DEST) {
      destacadoError = `Ya hay ${MAX_DEST} productos destacados (${destacadosOtros.map((p) => `${p.orden}. ${p.name}`).join(', ')}). Quita la marca "Destacado" a uno de ellos en su ficha antes de destacar este.`
    } else if (!Number.isInteger(ordenNum) || ordenNum < 1 || ordenNum > MAX_DEST) {
      destacadoError = `Para un destacado, el orden debe ser un número del 1 al ${MAX_DEST}. Libres ahora: ${libres.join(', ') || 'ninguno'}.`
    } else {
      const choque = destacadosOtros.find((p) => p.orden === ordenNum)
      if (choque) destacadoError = `El orden ${ordenNum} ya lo usa "${choque.name}". Libres ahora: ${libres.join(', ') || 'ninguno'}.`
    }
  }

  // Si el servidor devuelve un error, recupera lo que habías escrito (no se pierde nada)
  useEffect(() => {
    let raw: string | null = null
    try { raw = sessionStorage.getItem(draftKey) } catch { /* sin storage */ }
    if (!raw) return
    try { sessionStorage.removeItem(draftKey) } catch { /* ignorar */ }
    if (!new URLSearchParams(window.location.search).get('error')) return
    try {
      const d = JSON.parse(raw) as Record<string, unknown>
      const str = (v: unknown) => (typeof v === 'string' ? v : '')
      setName(str(d.name)); setSlug(str(d.slug)); setSlugTouched(true)
      setShortDescription(str(d.shortDescription)); setCategoryId(str(d.categoryId))
      setPresentation(str(d.presentation)); setLongDescription(str(d.longDescription))
      setIngredients(str(d.ingredients)); setUsage(str(d.usage)); setWarnings(str(d.warnings))
      setBenefits(Array.isArray(d.benefits) ? (d.benefits as string[]) : [])
      setBenefitDraft(str(d.benefitDraft))
      setVisibleCatalogo(Boolean(d.visibleCatalogo)); setDestacado(Boolean(d.destacado)); setOrden(str(d.orden) || '0')
      if (Array.isArray(d.rituals)) setRituals(d.rituals as typeof rituals)
      const dom = (d.dom ?? {}) as Record<string, string | boolean>
      window.requestAnimationFrame(() => {
        const form = formRef.current
        if (!form) return
        Object.entries(dom).forEach(([key, value]) => {
          const el = form.elements.namedItem(key) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null
          if (!el || !('value' in el)) return
          if (typeof value === 'boolean') (el as HTMLInputElement).checked = value
          else el.value = value
        })
      })
    } catch { /* borrador dañado: se ignora */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function guardarBorrador() {
    const form = formRef.current
    if (!form) return
    const dom: Record<string, string | boolean> = {}
    ;['price', 'stock', 'status', 'uso_detallado'].forEach((key) => {
      const el = form.elements.namedItem(key) as HTMLInputElement | null
      if (el && 'value' in el) dom[key] = el.value
    })
    ;['visible_natuaroma', 'visible_balaria'].forEach((key) => {
      const el = form.elements.namedItem(key) as HTMLInputElement | null
      if (el) dom[key] = el.checked
    })
    const draft = { name, slug, shortDescription, categoryId, presentation, longDescription, ingredients, usage, warnings, benefits, benefitDraft, visibleCatalogo, destacado, orden, rituals, dom }
    try { sessionStorage.setItem(draftKey, JSON.stringify(draft)) } catch { /* sin storage */ }
  }

  const defaultStatus = mode === 'create' ? 'draft' : (initial?.status || 'draft')
  const defaultVisibleNatuaroma = mode === 'create' ? false : (initial?.visible_natuaroma ?? false)
  const defaultVisibleBalaria = mode === 'create' ? false : (initial?.visible_balaria ?? false)

  function handleNameChange(nextName: string) {
    setName(nextName)
    if (mode === 'create' && !slugTouched) {
      setSlug(slugifyText(nextName, 96))
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true)
    setSlug(nextSlug.toLowerCase().replace(/[^a-z0-9-]/g, ''))
  }

  function addBenefit() {
    const clean = benefitDraft.trim()
    if (!clean) return
    setBenefits((prev) => [...prev, clean])
    setBenefitDraft('')
  }

  function updateBenefit(index: number, value: string) {
    setBenefits((prev) => prev.map((item, idx) => (idx === index ? value : item)))
  }

  function removeBenefit(index: number) {
    setBenefits((prev) => prev.filter((_, idx) => idx !== index))
  }

  const normalizedBenefits = [
    ...benefits.map((b) => b.trim()),
    ...(benefitDraft.trim() ? [benefitDraft.trim()] : []),
  ].filter(Boolean)

  function hasExistingContent() {
    return Boolean(
      name.trim() ||
        slug.trim() ||
        shortDescription.trim() ||
        categoryId ||
        presentation.trim() ||
        longDescription.trim() ||
        ingredients.trim() ||
        usage.trim() ||
        warnings.trim() ||
        benefits.some((b) => b.trim()) ||
        benefitDraft.trim()
    )
  }

  function handleImportMarkdown(text: string) {
    const result = parseProductoMd(text, {
      validCategories: categories,
    })

    if (result.excedeLimite) {
      return { avisos: result.avisos, excedeLimite: true }
    }

    setName(result.campos.nombre)
    if (result.campos.slug) {
      setSlug(result.campos.slug)
      setSlugTouched(true)
    } else if (mode === 'create') {
      setSlug('')
      setSlugTouched(false)
    }
    setPresentation(result.campos.presentacion)
    setShortDescription(result.campos.descripcion_corta)
    if (result.campos.categoria_id) {
      setCategoryId(result.campos.categoria_id)
    }
    setBenefits(result.campos.beneficios)
    setBenefitDraft('')
    setLongDescription(result.campos.descripcion_larga)
    setIngredients(result.campos.ingredientes)
    setUsage(result.campos.modo_de_uso)
    setWarnings(result.campos.advertencias)

    return {
      avisos: result.avisos,
      imagenBrief: result.campos.imagen_brief,
    }
  }

  return (
    <form ref={formRef} action={action} onSubmit={(e) => { if (destacadoError) { e.preventDefault(); return } guardarBorrador() }} className="space-y-6">
      <input type="hidden" name="benefits_json" value={JSON.stringify(normalizedBenefits)} />
      <input type="hidden" name="rituals_json" value={JSON.stringify(rituals)} />

      {/* Asistente de IA (plegable) */}
      <AiAssistantBlock
        getPrompt={() => buildProductoPrompt(categories.map((cat) => cat.name))}
        hasExistingContent={hasExistingContent}
        onImportText={handleImportMarkdown}
        overwriteDescription="Esta ficha de producto ya tiene contenido. Si continúas, se reemplazarán nombre, slug, presentación, categoría, descripción, beneficios, ingredientes, modo de uso y advertencias. Precio, inventario, estado, canales e imágenes no se modifican."
        importSuccessNote="Solo se actualizaron los textos y categoría de la ficha. Precio, inventario y estado se mantuvieron sin cambios."
      />

      {/* Información básica */}
      <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-6">
        <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
          Información básica
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="name" className={labelClass}>
              Nombre del producto
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Ej: Aceite Esencial de Lavanda"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="slug" className={labelClass}>
              Slug (URL)
            </label>
            <input
              type="text"
              id="slug"
              name="slug"
              required
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="aceite-esencial-lavanda"
              className={`${inputClass} font-mono`}
            />
            {mode === 'create' && (
              <p className="mt-1.5 text-xs text-on-surface-variant">
                Se genera automáticamente desde el nombre; puedes ajustarlo antes de guardar.
              </p>
            )}
          </div>
        </div>
        <div>
          <label htmlFor="description" className={labelClass}>
            Descripción corta (opcional)
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Resumen breve para el catálogo y la cabecera del producto..."
            className={`${inputClass} resize-y`}
          />
        </div>
      </div>

      {/* Precio e inventario */}
      <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-6">
        <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
          Precio e inventario
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="price" className={labelClass}>
              Precio (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50 text-sm font-medium">
                $
              </span>
              <input
                type="number"
                id="price"
                name="price"
                required
                min="0"
                step="100"
                defaultValue={initial?.price ?? ''}
                placeholder="45000"
                className={`${inputClass} pl-7`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="stock" className={labelClass}>
              {mode === 'create' ? 'Inventario inicial (opcional)' : 'Inventario'}
            </label>
            <input
              type="number"
              id="stock"
              name="stock"
              min="0"
              defaultValue={mode === 'create' ? 0 : (initial?.stock ?? 0)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="status" className={labelClass}>
              Estado
            </label>
            <select id="status" name="status" defaultValue={defaultStatus} className={inputClass}>
              <option value="draft">Sin publicar — oculto</option>
              <option value="active">Activo — visible según canales</option>
            </select>
          </div>
        </div>
        {mode === 'create' && (
          <p className="text-xs text-on-surface-variant">
            Puedes guardar el borrador solo con nombre, slug y precio, y completar el resto después.
          </p>
        )}
      </div>

      {/* Organización */}
      <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-6">
        <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
          Organización y visibilidad
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="category_id" className={labelClass}>
              Categoría (opcional)
            </label>
            <select
              id="category_id"
              name="category_id"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputClass}
            >
              <option value="">Sin categoría</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-center gap-3 pt-1">
            <span className="block text-sm font-semibold text-foreground">Canales visibles</span>
            <label className="inline-flex items-center gap-2.5 text-sm text-foreground cursor-pointer">
              <input
                type="checkbox"
                name="visible_natuaroma"
                defaultChecked={defaultVisibleNatuaroma}
                className="h-4 w-4 accent-primary rounded"
              />
              <span>Visible en Natuaroma</span>
            </label>
            <label className="inline-flex items-center gap-2.5 text-sm text-foreground cursor-pointer">
              <input
                type="checkbox"
                name="visible_balaria"
                defaultChecked={defaultVisibleBalaria}
                className="h-4 w-4 accent-primary rounded"
              />
              <span>Visible en Balaria</span>
            </label>
            <label className="inline-flex items-center gap-2.5 text-sm text-foreground cursor-pointer">
              <input type="checkbox" name="visible_catalogo" checked={visibleCatalogo} onChange={(e) => setVisibleCatalogo(e.target.checked)} className="h-4 w-4 accent-primary rounded" />
              <span>Catálogo web</span>
            </label>
            {visibleCatalogo && <div className="space-y-2 pl-6">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="catalogo_destacado" checked={destacado} onChange={(e) => setDestacado(e.target.checked)} className="h-4 w-4 accent-primary" />Destacado</label>
                <label className="text-sm">Orden <input type="number" name="catalogo_orden" min="0" max="100000" step="1" value={orden} onChange={(e) => setOrden(e.target.value)} aria-invalid={Boolean(destacadoError)} className={`${inputClass} w-28 mt-1`} /></label>
              </div>
              {destacadoError && <p role="alert" className="rounded-lg border border-error/40 bg-error-container p-3 text-sm font-medium text-on-error-container">{destacadoError}</p>}
            </div>}
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-4">
        <h2 className="font-display font-semibold text-primary">Contenido del catálogo web</h2>
        <div><label htmlFor="uso_detallado" className={labelClass}>Uso detallado</label><textarea id="uso_detallado" name="uso_detallado" rows={5} maxLength={10000} defaultValue={initial?.uso_detallado ?? ''} className={inputClass} /></div>
        <h3 className="font-semibold text-primary">Rituales</h3>
        {rituals.map((ritual, index) => <div key={ritual.id ?? `new-${index}`} className="rounded-lg border border-outline-variant p-4 space-y-3">
          <label className={labelClass}>Título <input type="text" maxLength={200} value={ritual.titulo} onChange={(e) => setRituals((old) => old.map((r, i) => i === index ? { ...r, titulo: e.target.value } : r))} className={inputClass} /></label>
          <label className={labelClass}>Texto <textarea rows={4} maxLength={10000} value={ritual.texto} onChange={(e) => setRituals((old) => old.map((r, i) => i === index ? { ...r, texto: e.target.value } : r))} className={inputClass} /></label>
          <div className="space-y-2">
            <span className={labelClass}>Imagen del ritual (opcional)</span>
            {ritual.imagen_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ritual.imagen_url} alt="" className="h-28 w-28 rounded-lg border border-outline-variant object-cover" />
            )}
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-light">
                {ritual.imagen_url ? 'Cambiar imagen' : 'Subir imagen desde tu equipo'}
                <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/avif" aria-label={`Subir imagen del ritual ${index + 1}`} onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setRitualError('')
                  setUploading(true)
                  const result = await uploadAdminImage({ bucket: 'productos', folder: slug, file, filePrefix: 'ritual' })
                  setUploading(false)
                  if (result.error) setRitualError(result.error)
                  else if (result.publicUrl) setRituals((old) => old.map((r, i) => i === index ? { ...r, imagen_url: result.publicUrl } : r))
                }} />
              </label>
              {ritual.imagen_url && (
                <button type="button" onClick={() => setRituals((old) => old.map((r, i) => i === index ? { ...r, imagen_url: null } : r))} className="text-sm text-on-surface-variant underline">Quitar imagen</button>
              )}
              {uploading && <span className="text-sm text-on-surface-variant">Subiendo…</span>}
            </div>
            <p className="text-xs text-on-surface-variant">La imagen se guarda en nuestro almacenamiento, no depende de enlaces externos.</p>
          </div>
          <button type="button" onClick={() => setRituals((old) => old.filter((_, i) => i !== index))} className="text-sm text-error">Borrar ritual</button>
        </div>)}
        {ritualError && <p role="alert" className="text-sm text-error">{ritualError}</p>}
        <button type="button" onClick={() => setRituals((old) => [...old, { titulo: '', texto: '', imagen_url: null }])} className="inline-flex items-center gap-2 rounded-lg border border-outline-variant px-4 py-2 text-sm"><Plus size={16} />Agregar ritual</button>
      </div>

      {/* Imágenes (Supabase Storage) */}
      <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-4">
        <h2 className="font-display font-semibold text-primary border-b border-outline-variant pb-3">
          Imágenes del producto (opcional)
        </h2>
        <ProductImagesUploader
          slug={slug}
          productName={name}
          initialImages={initial?.images ?? []}
          onUploadingChange={setUploading}
        />
      </div>

      {/* Página del producto (opcional) */}
      <div className="bg-surface rounded-xl border border-outline-variant p-6 space-y-6">
        <div className="border-b border-outline-variant pb-3">
          <h2 className="font-display font-semibold text-primary">
            Página del producto (opcional)
          </h2>
          <p className="mt-1 text-xs text-on-surface-variant">
            Cada bloque se muestra en la página pública solo si tiene contenido. Si los dejas vacíos en un producto ya existente, conserva los textos editoriales actuales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="presentation" className={labelClass}>
              Presentación
            </label>
            <input
              type="text"
              id="presentation"
              name="presentation"
              value={presentation}
              onChange={(e) => setPresentation(e.target.value)}
              placeholder="Ej: 250 ml, 5 ml, 400 g"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="long_description" className={labelClass}>
            Descripción larga
          </label>
          <textarea
            id="long_description"
            name="long_description"
            rows={4}
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            placeholder="Historia, perfil sensorial o detalles adicionales del producto..."
            className={`${inputClass} resize-y`}
          />
        </div>

        <div>
          <label htmlFor="ingredients" className={labelClass}>
            Ingredientes
          </label>
          <textarea
            id="ingredients"
            name="ingredients"
            rows={3}
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            placeholder="Lista clara de ingredientes botánicos..."
            className={`${inputClass} resize-y`}
          />
        </div>

        <div>
          <label htmlFor="usage" className={labelClass}>
            Modo de uso
          </label>
          <textarea
            id="usage"
            name="usage"
            rows={4}
            value={usage}
            onChange={(e) => setUsage(e.target.value)}
            placeholder={'Escribe un paso por línea si quieres mostrarlo numerado:\nAgita suavemente antes de usar.\nAplica de 3 a 5 gotas en el difusor.'}
            className={`${inputClass} resize-y`}
          />
        </div>

        <div>
          <label htmlFor="warnings" className={labelClass}>
            Advertencias y uso seguro
          </label>
          <textarea
            id="warnings"
            name="warnings"
            rows={3}
            value={warnings}
            onChange={(e) => setWarnings(e.target.value)}
            placeholder="Uso externo únicamente. Mantener fuera del alcance de niños y mascotas..."
            className={`${inputClass} resize-y`}
          />
        </div>

        <div className="space-y-3">
          <span className={labelClass}>Beneficios</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={benefitDraft}
              onChange={(e) => setBenefitDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addBenefit()
                }
              }}
              placeholder="Ej: Aroma herbal fresco para renovar espacios"
              className={inputClass}
            />
            <button
              type="button"
              onClick={addBenefit}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-fixed"
            >
              <Plus size={15} />
              Agregar
            </button>
          </div>

          {benefits.length > 0 && (
            <ul className="space-y-2">
              {benefits.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateBenefit(idx, e.target.value)}
                    aria-label={`Beneficio ${idx + 1}`}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => removeBenefit(idx)}
                    aria-label={`Quitar beneficio ${idx + 1}`}
                    title="Quitar"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
                  >
                    <X size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Acciones */}
      <div className="flex justify-end gap-4 pt-2">
        <a
          href="/admin/products"
          className="px-6 py-2.5 text-foreground/70 hover:text-foreground font-medium transition-colors border border-outline-variant rounded-lg"
        >
          Cancelar
        </a>
        <SubmitButton mode={mode} uploading={uploading} blocked={Boolean(destacadoError)} />
      </div>
    </form>
  )
}
