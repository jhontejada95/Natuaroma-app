'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { uploadAdminImage } from '@/lib/supabase/storageUpload'
import type { HomeEspacio, HomeSlide } from '@/lib/portada'
import { changeHomeItem, reorderHomeItems, saveHomeItem, type Block } from './actions'

type Product = { name: string; slug: string }
type Draft = { id?: string; imagen_url: string; titulo: string; subtitulo: string; texto: string; etiqueta: string; enlace: string; cta: string; alt: string; object_position: string; activo: boolean }
const blank: Draft = { imagen_url: '', titulo: '', subtitulo: '', texto: '', etiqueta: '', enlace: '', cta: '', alt: '', object_position: '', activo: true }
const fromSlide = (item: HomeSlide): Draft => ({ ...blank, ...item, subtitulo: item.subtitulo, alt: item.alt, object_position: item.object_position ?? '' })
const fromEspacio = (item: HomeEspacio): Draft => ({ ...blank, ...item, texto: item.texto, etiqueta: item.etiqueta, alt: item.alt || item.titulo })
const inputClass = 'w-full rounded-lg border border-outline-variant bg-background px-3 py-2 text-primary'

function BlockEditor({ block, title, rows: serverRows, products }: { block: Block; title: string; rows: Array<HomeSlide | HomeEspacio>; products: Product[] }) {
  const router = useRouter()
  const [rows, setRows] = useState(serverRows)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [prevServer, setPrevServer] = useState(serverRows)
  if (prevServer !== serverRows) { setPrevServer(serverRows); setRows(serverRows) }
  const [draft, setDraft] = useState<Draft | null>(null)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [pending, startTransition] = useTransition()
  const active = rows.filter(row => row.activo).length
  const update = (field: keyof Draft, value: string | boolean) => setDraft(old => old ? { ...old, [field]: value } : old)
  const drop = (targetId: string) => {
    const from = dragId
    setDragId(null); setOverId(null)
    if (!from || from === targetId || pending) return
    const previous = rows
    const next = [...rows]
    const a = next.findIndex(row => row.id === from), b = next.findIndex(row => row.id === targetId)
    if (a < 0 || b < 0) return
    const [moved] = next.splice(a, 1)
    next.splice(b, 0, moved)
    setRows(next); setError('')
    startTransition(async () => {
      const result = await reorderHomeItems(block, next.map(row => row.id))
      if (result.error) { setRows(previous); setError(result.error) }
      else { setStatus(`«${moved.titulo}» quedó en la posición ${b + 1}.`); router.refresh() }
    })
  }
  const run = (id: string, operation: 'up' | 'down' | 'toggle' | 'delete') => {
    if (operation === 'delete' && !window.confirm('¿Eliminar este elemento de la portada?')) return
    if (operation === 'toggle' && active >= 8 && !rows.find(row => row.id === id)?.activo) { setError('Máximo 8 elementos activos por bloque. Desactiva uno primero.'); return }
    setError('')
    startTransition(async () => {
      const result = await changeHomeItem(block, id, operation)
      if (result.error) setError(result.error)
      else router.refresh()
    })
  }
  const save = () => {
    if (!draft || pending || uploading) return
    const required = [draft.titulo, draft.cta, draft.enlace, draft.imagen_url, draft.alt, ...(block === 'slides' ? [draft.subtitulo] : [draft.etiqueta, draft.texto])]
    if (required.some(value => !value.trim())) { setError('Completa todos los campos obligatorios antes de guardar.'); return }
    if (!(draft.enlace.startsWith('/') && !draft.enlace.startsWith('//')) && !/^https:\/\//i.test(draft.enlace)) { setError('El destino debe ser una ruta interna o HTTPS.'); return }
    if (draft.activo && active - (rows.find(row => row.id === draft.id)?.activo ? 1 : 0) >= 8) { setError('Máximo 8 elementos activos por bloque. Desactiva uno primero.'); return }
    setError('')
    startTransition(async () => {
      const result = await saveHomeItem(block, draft)
      if (result.error) setError(result.error)
      else { setDraft(null); router.refresh() }
    })
  }
  return <section className="rounded-xl border border-outline-variant bg-surface p-4 sm:p-6" aria-labelledby={`${block}-title`}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id={`${block}-title`} className="font-display text-2xl text-primary">{title}</h2><p className="text-sm text-on-surface-variant">{active} de 8 activos</p></div><button type="button" onClick={() => { setDraft({ ...blank }); setError('') }} className="rounded-lg bg-primary px-4 py-2 text-white">Agregar</button></div>
    <p aria-live="polite" className="mt-3 text-sm text-error">{error}</p>
    <p className="mt-1 text-xs text-on-surface-variant">Arrastra una fila por el asa ⠿ para cambiar su posición (en celular usa las flechas).</p><p className="sr-only" aria-live="polite">{status}</p>
    <ol className="mt-4 space-y-2">{rows.map((item, index) => <li key={item.id} draggable={!pending} onDragStart={e => { setDragId(item.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', item.id) }} onDragOver={e => { if (dragId) { e.preventDefault(); setOverId(item.id) } }} onDragLeave={() => setOverId(o => o === item.id ? null : o)} onDrop={e => { e.preventDefault(); drop(item.id) }} onDragEnd={() => { setDragId(null); setOverId(null) }} className={`flex flex-col gap-3 rounded-lg border p-3 transition-colors sm:flex-row sm:items-center sm:justify-between ${overId === item.id && dragId !== item.id ? 'border-primary bg-primary/10' : 'border-outline-variant'} ${dragId === item.id ? 'opacity-50' : ''}`}>
      <span className="flex min-w-0 items-center gap-2 font-medium text-primary"><span aria-hidden="true" title="Arrastra para reordenar" className="cursor-grab select-none text-lg leading-none text-on-surface-variant">⠿</span><span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs text-white">{index + 1}</span> {item.titulo} {!item.activo && <span className="text-sm text-on-surface-variant">(inactivo)</span>}</span>
      <div className="flex flex-wrap gap-2 text-sm"><button disabled={pending || index === 0} onClick={() => run(item.id, 'up')} aria-label={`Subir ${item.titulo}`} className="rounded border px-2 py-1 disabled:opacity-40">↑</button><button disabled={pending || index === rows.length - 1} onClick={() => run(item.id, 'down')} aria-label={`Bajar ${item.titulo}`} className="rounded border px-2 py-1 disabled:opacity-40">↓</button><button disabled={pending} onClick={() => run(item.id, 'toggle')} className="rounded border px-2 py-1">{item.activo ? 'Desactivar' : 'Activar'}</button><button onClick={() => { setDraft(block === 'slides' ? fromSlide(item as HomeSlide) : fromEspacio(item as HomeEspacio)); setError('') }} className="rounded border px-2 py-1">Editar</button><button disabled={pending} onClick={() => run(item.id, 'delete')} className="rounded border px-2 py-1 text-error">Eliminar</button></div>
    </li>)}</ol>
    {draft && <div className="mt-6 space-y-4 border-t border-outline-variant pt-5"><h3 className="font-semibold text-primary">{draft.id ? 'Editar elemento' : 'Nuevo elemento'}</h3>
      <div><span className="mb-1 block text-sm font-medium">Imagen</span>{draft.imagen_url && <Image src={draft.imagen_url} alt="Vista previa" width={176} height={128} unoptimized className="mb-2 h-32 w-44 rounded object-cover" />}
        <label className="inline-block cursor-pointer rounded-lg border border-primary px-3 py-2 text-sm text-primary">Subir imagen desde el equipo<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={async event => { const file = event.target.files?.[0]; if (!file) return; setUploading(true); setError(''); const result = await uploadAdminImage({ bucket: 'productos', folder: 'portada', file }); setUploading(false); if (result.error) setError(result.error); else if (result.publicUrl) update('imagen_url', result.publicUrl) }} /></label>{uploading && <span className="ml-2 text-sm" aria-live="polite">Subiendo…</span>}
        <div className="mt-3 rounded-lg border border-outline-variant bg-background p-3 text-sm text-on-surface-variant">
          {block === 'slides' ? <>
            <p className="font-semibold text-primary">Medida exacta: 2000 × 688 px (horizontal, proporción 2,9 : 1). WebP o JPG, menos de 400 KB.</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              <li><strong>El producto va a la derecha del centro:</strong> su centro entre el 55 % y el 65 % del ancho (ni en el borde derecho, ni en el centro exacto).</li>
              <li><strong>Deja libre el 30 % izquierdo:</strong> en computador el título va encima, y en celular esa parte se recorta.</li>
              <li>Nada importante en el 12 % del borde derecho: en celular se corta.</li>
              <li>Producto centrado en vertical, con aire arriba y abajo. Fondo sencillo en los extremos.</li>
            </ul>
            <p className="mt-2">En celular solo se ve una franja del 55 % del ancho (de 16 : 10). Por eso la misma imagen debe servir para las dos pantallas.</p>
            <p className="mt-2"><strong>Si tu imagen no tiene esa medida o el producto queda mal ubicado, pídele a la IA que la ajuste.</strong> Prompt sugerido, adjuntando tu imagen:</p>
            <p className="mt-1 select-all rounded bg-surface p-2 text-xs text-primary">Redimensiona esta imagen a 2000 × 688 px (horizontal) sin deformarla ni cambiar el producto ni sus colores. Reubica el producto principal para que su centro quede al 60 % del ancho, centrado en vertical, y deja libre el 30 % izquierdo de la imagen con el fondo continuo y sin detalles. Nada importante en el 12 % del borde derecho. Extiende el fondo de forma natural donde haga falta. Entrega WebP o JPG.</p>
          </> : <>
            <p className="font-semibold text-primary">Medida recomendada: 1200 × 700 px (horizontal, 16 : 9). WebP o JPG, menos de 250 KB.</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              <li><strong>Producto o escena centrados</strong> en horizontal y en vertical.</li>
              <li>La tarjeta recorta un poco arriba y abajo, y en celular también a los lados: deja aire alrededor del producto.</li>
            </ul>
            <p className="mt-2"><strong>Si no tiene esa medida, pídele a la IA que la ajuste.</strong> Prompt sugerido, adjuntando tu imagen:</p>
            <p className="mt-1 select-all rounded bg-surface p-2 text-xs text-primary">Redimensiona esta imagen a 1200 × 700 px (horizontal) sin deformarla ni cambiar el producto. Deja el producto principal centrado en horizontal y en vertical, con espacio libre alrededor, y extiende el fondo de forma natural. Entrega WebP o JPG.</p>
          </>}
        </div></div>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">Título<input value={draft.titulo} onChange={e => update('titulo', e.target.value)} className={inputClass} /></label><label className="text-sm">Texto del botón<input value={draft.cta} onChange={e => update('cta', e.target.value)} className={inputClass} /></label>
      {block === 'slides' ? <><label className="text-sm sm:col-span-2">Subtítulo<textarea value={draft.subtitulo} onChange={e => update('subtitulo', e.target.value)} className={inputClass} /></label><label className="text-sm">Posición de la imagen (opcional)<input value={draft.object_position} onChange={e => update('object_position', e.target.value)} placeholder="center center" className={inputClass} /></label></> : <><label className="text-sm">Espacio / etiqueta<input value={draft.etiqueta} onChange={e => update('etiqueta', e.target.value)} className={inputClass} /></label><label className="text-sm sm:col-span-2">Texto de la tarjeta<textarea value={draft.texto} onChange={e => update('texto', e.target.value)} className={inputClass} /></label></>}
      <label className="text-sm">Alt de la imagen<input value={draft.alt} onChange={e => update('alt', e.target.value)} className={inputClass} /></label>
      <label className="text-sm">Producto de destino<select value={draft.enlace.startsWith('/productos/') ? draft.enlace : ''} onChange={e => update('enlace', e.target.value)} className={inputClass}><option value="">Elegir producto</option>{products.map(product => <option key={product.slug} value={`/productos/${product.slug}`}>{product.name}</option>)}</select></label><label className="text-sm">O ruta interna / enlace HTTPS<input value={draft.enlace} onChange={e => update('enlace', e.target.value)} placeholder="/tienda" className={inputClass} /></label></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.activo} onChange={e => update('activo', e.target.checked)} />Activo</label>
      <div className="flex gap-2"><button type="button" disabled={pending || uploading} onClick={save} className="rounded-lg bg-primary px-4 py-2 text-white disabled:opacity-50">Guardar</button><button type="button" onClick={() => { setDraft(null); setError('') }} className="rounded-lg border px-4 py-2">Cancelar</button></div>
    </div>}
  </section>
}

export function PortadaEditor({ slides, espacios, products, loadError }: { slides: HomeSlide[]; espacios: HomeEspacio[]; products: Product[]; loadError: string }) {
  return <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8"><div><h1 className="font-display text-3xl text-primary">Portada</h1><p className="text-on-surface-variant">Administra imágenes, textos, destinos y orden.</p></div>{loadError && <p role="alert" className="text-error">{loadError}</p>}<BlockEditor block="slides" title="Giro de imágenes" rows={slides} products={products} /><BlockEditor block="espacios" title="Tarjetas Cada espacio tiene su aroma" rows={espacios} products={products} /></div>
}
