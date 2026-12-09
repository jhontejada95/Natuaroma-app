export const MAX_MD_IMPORT_BYTES = 200 * 1024

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const MEDICAL_CLAIM_TERMS: Array<{ label: string; pattern: string }> = [
  { label: 'elimina bacterias', pattern: 'elimina\\s+bacterias|eliminar\\s+bacterias|mata\\s+bacterias' },
  { label: 'cura', pattern: 'cura|curas' },
  { label: 'curar', pattern: 'curar|curativo|curativa|curacion' },
  { label: 'sana', pattern: 'sana|sanas' },
  { label: 'sanar', pattern: 'sanar|sanacion|sanador|sanadora' },
  { label: 'tratamiento', pattern: 'tratamiento|tratamientos' },
  { label: 'trata', pattern: 'trata|tratar' },
  { label: 'previene', pattern: 'previene|prevenir|prevencion|preventivo|preventiva' },
  { label: 'enfermedad', pattern: 'enfermedad|enfermedades' },
  { label: 'diagnóstico', pattern: 'diagnostico|diagnosticos|diagnosticar|diagnostica' },
  { label: 'terapéutico', pattern: 'terapeutico|terapeutica|terapeuticos|terapeuticas|terapia|terapias' },
  { label: 'antiinflamatorio', pattern: 'antiinflamatorio|antiinflamatoria|antiinflamatorios|antiinflamatorias|desinflama|desinflamar' },
  { label: 'analgésico', pattern: 'analgesico|analgesica|analgesicos|analgesicas' },
  { label: 'antibacterial', pattern: 'antibacterial|antibacteriales|antibacteriano|antibacteriana|antiseptico|antiseptica' },
  { label: 'adelgaza', pattern: 'adelgaza|adelgazar|adelgazante' },
  { label: 'medicinal', pattern: 'medicinal|medicinales' },
  { label: 'cicatrizante', pattern: 'cicatriza|cicatrizante' },
]

export interface NovedadMdCampos {
  titulo: string
  slug: string
  resumen: string
  cuerpo: string
  productos_relacionados: string[]
  imagen_brief: string
}

export interface NovedadMdImportResult {
  campos: NovedadMdCampos
  avisos: string[]
  excedeLimite?: boolean
}

export interface ProductoMdCampos {
  nombre: string
  slug: string
  presentacion: string
  descripcion_corta: string
  categoria: string
  categoria_id: string | null
  beneficios: string[]
  descripcion_larga: string
  ingredientes: string
  modo_de_uso: string
  advertencias: string
  imagen_brief: string
}

export interface ProductoMdImportResult {
  campos: ProductoMdCampos
  avisos: string[]
  excedeLimite?: boolean
}

export interface ParseNovedadOptions {
  validProductSlugs?: string[]
}

export interface ParseProductoOptions {
  validCategories?: Array<{ id: string; name: string }> | string[]
}

function getUtf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length
  }
  return text.length * 2
}

function normalizePlain(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function normalizeKey(rawKey: string): string {
  return normalizePlain(rawKey)
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
}

function slugifyImport(value: string, maxLength = 96): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
}

function stripHtmlTags(input: string): { clean: string; removed: boolean } {
  if (!input) return { clean: '', removed: false }
  let removed = false

  let out = input.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, () => {
    removed = true
    return ''
  })

  out = out.replace(/<!--[\s\S]*?-->/g, () => {
    removed = true
    return ''
  })

  out = out.replace(/<br\s*\/?>/gi, () => {
    removed = true
    return '\n'
  })

  out = out.replace(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*?)?\/?>/gi, () => {
    removed = true
    return ''
  })

  return { clean: out, removed }
}

function unquoteYamlScalar(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.length >= 2) {
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      return trimmed
        .slice(1, -1)
        .replace(/\\"/g, '"')
        .replace(/\\n/g, '\n')
        .replace(/\\\\/g, '\\')
    }
    if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
      return trimmed.slice(1, -1).replace(/''/g, "'")
    }
  }
  return trimmed
}

function parseInlineYamlArray(raw: string): string[] {
  const inner = raw.trim().slice(1, -1).trim()
  if (!inner) return []

  const items: string[] = []
  let current = ''
  let quote: '"' | "'" | null = null

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i]
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < inner.length) {
        current += ch + inner[i + 1]
        i++
        continue
      }
      if (ch === quote) {
        if (quote === "'" && inner[i + 1] === "'") {
          current += "''"
          i++
          continue
        }
        quote = null
      }
      current += ch
      continue
    }

    if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
      continue
    }

    if (ch === ',') {
      const cleaned = unquoteYamlScalar(current).trim()
      if (cleaned) items.push(cleaned)
      current = ''
      continue
    }

    current += ch
  }

  const last = unquoteYamlScalar(current).trim()
  if (last) items.push(last)
  return items
}

type YamlValue = string | string[]

function unwrapOuterCodeFence(text: string): string {
  const trimmed = text.trim()
  const match = trimmed.match(/^```(?:markdown|md|yaml)?\s*\n([\s\S]*?)\n```\s*$/i)
  return match ? match[1] : text
}

function extractFrontmatter(rawText: string): {
  hasFrontmatter: boolean
  data: Record<string, YamlValue>
  body: string
} {
  const normalized = unwrapOuterCodeFence(
    rawText.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  )
  const leadingTrimmed = normalized.replace(/^\s*\n/, '')
  const match = leadingTrimmed.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/)

  if (!match) {
    return {
      hasFrontmatter: false,
      data: {},
      body: normalized.trim(),
    }
  }

  const yamlBlock = match[1]
  const body = match[2].trim()
  const data: Record<string, YamlValue> = {}
  const lines = yamlBlock.split('\n')

  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed || trimmed.startsWith('#')) {
      i++
      continue
    }

    const keyMatch = line.match(/^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9_\- ]+?):\s*(.*)$/)
    if (!keyMatch) {
      i++
      continue
    }

    const key = normalizeKey(keyMatch[1])
    const rest = keyMatch[2].trim()

    // Inline list: [a, b]
    if (rest.startsWith('[') && rest.endsWith(']')) {
      data[key] = parseInlineYamlArray(rest)
      i++
      continue
    }

    // Block scalar: | or >
    if (/^[|>][+-]?$/.test(rest)) {
      const folded = rest.startsWith('>')
      const blockLines: string[] = []
      i++
      while (i < lines.length) {
        const nextLine = lines[i]
        if (nextLine.trim() === '') {
          blockLines.push('')
          i++
          continue
        }
        if (/^[ \t]+/.test(nextLine)) {
          blockLines.push(nextLine.trim())
          i++
          continue
        }
        break
      }
      data[key] = (folded ? blockLines.join(' ') : blockLines.join('\n')).trim()
      continue
    }

    // Key with empty value -> check if followed by YAML list (- item) or indented scalar
    if (!rest) {
      const listItems: string[] = []
      let j = i + 1
      let sawList = false
      while (j < lines.length) {
        const nextLine = lines[j]
        const nextTrimmed = nextLine.trim()
        if (!nextTrimmed || nextTrimmed.startsWith('#')) {
          j++
          continue
        }
        const itemMatch = nextLine.match(/^[ \t]*-\s+(.*)$/)
        if (itemMatch) {
          sawList = true
          const cleaned = unquoteYamlScalar(itemMatch[1]).trim()
          if (cleaned) listItems.push(cleaned)
          j++
          continue
        }
        break
      }

      if (sawList) {
        data[key] = listItems
        i = j
      } else {
        data[key] = ''
        i++
      }
      continue
    }

    data[key] = unquoteYamlScalar(rest)
    i++
  }

  return {
    hasFrontmatter: true,
    data,
    body,
  }
}

function getStringField(data: Record<string, YamlValue>, keys: string[]): string {
  for (const key of keys) {
    const val = data[key]
    if (typeof val === 'string') return val.trim()
    if (Array.isArray(val) && val.length > 0) return val.join(', ').trim()
  }
  return ''
}

function getListField(data: Record<string, YamlValue>, keys: string[]): string[] {
  for (const key of keys) {
    const val = data[key]
    if (Array.isArray(val)) {
      return val.map((item) => item.trim()).filter(Boolean)
    }
    if (typeof val === 'string' && val.trim()) {
      return val
        .split(',')
        .map((item) => unquoteYamlScalar(item).trim())
        .filter(Boolean)
    }
  }
  return []
}

function detectMedicalClaims(text: string): string[] {
  const normalized = normalizePlain(text)
  if (!normalized) return []
  const found: string[] = []
  for (const item of MEDICAL_CLAIM_TERMS) {
    const regex = new RegExp(`(?:^|[^a-z0-9])(?:${item.pattern})(?=$|[^a-z0-9])`, 'i')
    if (regex.test(normalized)) {
      found.push(item.label)
    }
  }
  return found
}

function checkEssentialOilSafetyAviso(text: string): string | null {
  const normalized = normalizePlain(text)
  if (!/(?:^|[^a-z0-9])aceites?\s+esencial(?:es)?(?=$|[^a-z0-9])/.test(normalized)) {
    return null
  }

  const missing: string[] = []
  if (!/uso\s+externo|solo\s+externo|no\s+ingerir/.test(normalized)) {
    missing.push('uso externo')
  }
  if (!/dilu(?:ir|cion|ido|ida|ye|yendo|yelo)/.test(normalized)) {
    missing.push('dilución')
  }
  if (!/(?:ninos|ninas|menores)/.test(normalized) || !/mascotas/.test(normalized)) {
    missing.push('fuera del alcance de niños y mascotas')
  }

  if (missing.length === 0) return null
  return `El texto menciona aceite esencial, pero falta incluir el aviso completo de uso seguro (${missing.join(', ')}).`
}

function sanitizeTextWithTracker(value: string, htmlFlag: { found: boolean }): string {
  const res = stripHtmlTags(value)
  if (res.removed) htmlFlag.found = true
  return res.clean.trim()
}

export function parseNovedadMd(
  text: string,
  options?: ParseNovedadOptions
): NovedadMdImportResult {
  const emptyCampos: NovedadMdCampos = {
    titulo: '',
    slug: '',
    resumen: '',
    cuerpo: '',
    productos_relacionados: [],
    imagen_brief: '',
  }

  if (getUtf8ByteLength(text) > MAX_MD_IMPORT_BYTES) {
    return {
      campos: emptyCampos,
      avisos: ['El archivo supera el límite máximo de 200 KB y no se pudo importar.'],
      excedeLimite: true,
    }
  }

  const avisos: string[] = []
  const htmlFlag = { found: false }
  const { hasFrontmatter, data, body } = extractFrontmatter(text)

  if (!hasFrontmatter) {
    avisos.push(
      'No se encontró encabezado YAML entre líneas ---; se importó todo el texto como cuerpo.'
    )
  }

  const titulo = sanitizeTextWithTracker(getStringField(data, ['titulo', 'title']), htmlFlag)
  const rawSlug = sanitizeTextWithTracker(getStringField(data, ['slug']), htmlFlag)
  const resumen = sanitizeTextWithTracker(getStringField(data, ['resumen', 'summary']), htmlFlag)
  const imagenBrief = sanitizeTextWithTracker(
    getStringField(data, ['imagen_brief', 'brief_imagen', 'imagen']),
    htmlFlag
  )
  const rawRelated = getListField(data, [
    'productos_relacionados',
    'productos_enlazados',
    'productos',
  ])
  const cuerpo = sanitizeTextWithTracker(body, htmlFlag)

  if (htmlFlag.found) {
    avisos.push(
      'Se eliminaron etiquetas HTML del archivo porque el editor solo admite Markdown básico.'
    )
  }

  // Campos faltantes
  if (!titulo) {
    avisos.push('Falta el campo "titulo" en el encabezado YAML.')
  } else if (titulo.length > 120) {
    avisos.push(
      `El título es muy largo (${titulo.length} caracteres; se recomienda máximo 120).`
    )
  }

  let slug = rawSlug
  if (!rawSlug) {
    if (titulo) {
      slug = slugifyImport(titulo)
      avisos.push(
        `Falta el campo "slug" en el encabezado YAML; se generó automáticamente como "${slug}".`
      )
    } else {
      avisos.push('Falta el campo "slug" en el encabezado YAML.')
    }
  } else if (!SLUG_REGEX.test(rawSlug)) {
    const normalizedSlug = slugifyImport(rawSlug)
    slug = normalizedSlug
    avisos.push(
      normalizedSlug
        ? `El slug "${rawSlug}" no era válido y se normalizó a "${normalizedSlug}".`
        : `El slug "${rawSlug}" no era válido y quedó vacío; escríbelo manualmente.`
    )
  }

  if (!resumen) {
    avisos.push('Falta el campo "resumen" en el encabezado YAML.')
  } else if (resumen.length < 120 || resumen.length > 220) {
    avisos.push(
      `El resumen tiene ${resumen.length} caracteres (lo recomendado es entre 120 y 220).`
    )
  }

  if (!cuerpo) {
    avisos.push('El cuerpo del archivo está vacío.')
  }

  // Productos relacionados
  const seenSlugs = new Set<string>()
  const cleanedRelated: string[] = []
  for (const item of rawRelated) {
    const clean = sanitizeTextWithTracker(item, htmlFlag).toLowerCase()
    if (!clean || seenSlugs.has(clean)) continue
    seenSlugs.add(clean)
    cleanedRelated.push(clean)
  }

  let productosRelacionados = cleanedRelated
  if (options?.validProductSlugs) {
    const validSet = new Set(options.validProductSlugs.map((s) => s.trim().toLowerCase()))
    const discarded: string[] = []
    productosRelacionados = cleanedRelated.filter((s) => {
      if (validSet.has(s)) return true
      discarded.push(s)
      return false
    })
    if (discarded.length > 0) {
      avisos.push(
        `Se descartaron productos relacionados que no existen en el catálogo: ${discarded.join(', ')}.`
      )
    }
  }

  // Revisión editorial: afirmaciones médicas + uso seguro aceites esenciales
  const editorialText = [titulo, resumen, cuerpo].filter(Boolean).join('\n')
  const medicalClaims = detectMedicalClaims(editorialText)
  if (medicalClaims.length > 0) {
    avisos.push(`Revisa: posible afirmación médica (${medicalClaims.join(', ')}).`)
  }

  const safetyAviso = checkEssentialOilSafetyAviso(editorialText)
  if (safetyAviso) {
    avisos.push(safetyAviso)
  }

  return {
    campos: {
      titulo,
      slug,
      resumen,
      cuerpo,
      productos_relacionados: productosRelacionados,
      imagen_brief: imagenBrief,
    },
    avisos,
  }
}

type ProductSectionKey = 'descripcion_larga' | 'ingredientes' | 'modo_de_uso' | 'advertencias'

const PRODUCT_SECTIONS_META: Array<{ key: ProductSectionKey; heading: string }> = [
  { key: 'descripcion_larga', heading: '## Descripción larga' },
  { key: 'ingredientes', heading: '## Ingredientes' },
  { key: 'modo_de_uso', heading: '## Modo de uso' },
  { key: 'advertencias', heading: '## Advertencias' },
]

function matchProductSectionHeading(headingText: string): ProductSectionKey | null {
  const norm = normalizePlain(headingText).replace(/[:\-]+$/g, '').trim()
  if (norm === 'descripcion larga') return 'descripcion_larga'
  if (norm === 'ingredientes') return 'ingredientes'
  if (norm === 'modo de uso') return 'modo_de_uso'
  if (norm === 'advertencias' || norm === 'advertencias y uso seguro') return 'advertencias'
  return null
}

function splitProductSections(body: string): {
  sections: Record<ProductSectionKey, string>
  foundKeys: Set<ProductSectionKey>
} {
  const buckets: Record<ProductSectionKey, string[]> = {
    descripcion_larga: [],
    ingredientes: [],
    modo_de_uso: [],
    advertencias: [],
  }
  const foundKeys = new Set<ProductSectionKey>()

  let currentKey: ProductSectionKey | null = null
  const lines = body.split('\n')

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.+?)\s*$/)
    if (headingMatch) {
      const matched = matchProductSectionHeading(headingMatch[1])
      if (matched) {
        currentKey = matched
        foundKeys.add(matched)
        continue
      }
      // Otro subtítulo distinto: termina la sección actual para no mezclar contenido ajeno
      currentKey = null
      continue
    }

    if (currentKey) {
      buckets[currentKey].push(line)
    }
  }

  return {
    sections: {
      descripcion_larga: buckets.descripcion_larga.join('\n').trim(),
      ingredientes: buckets.ingredientes.join('\n').trim(),
      modo_de_uso: buckets.modo_de_uso.join('\n').trim(),
      advertencias: buckets.advertencias.join('\n').trim(),
    },
    foundKeys,
  }
}

export function parseProductoMd(
  text: string,
  options?: ParseProductoOptions
): ProductoMdImportResult {
  const emptyCampos: ProductoMdCampos = {
    nombre: '',
    slug: '',
    presentacion: '',
    descripcion_corta: '',
    categoria: '',
    categoria_id: null,
    beneficios: [],
    descripcion_larga: '',
    ingredientes: '',
    modo_de_uso: '',
    advertencias: '',
    imagen_brief: '',
  }

  if (getUtf8ByteLength(text) > MAX_MD_IMPORT_BYTES) {
    return {
      campos: emptyCampos,
      avisos: ['El archivo supera el límite máximo de 200 KB y no se pudo importar.'],
      excedeLimite: true,
    }
  }

  const avisos: string[] = []
  const htmlFlag = { found: false }
  const { hasFrontmatter, data, body } = extractFrontmatter(text)

  if (!hasFrontmatter) {
    avisos.push(
      'No se encontró encabezado YAML entre líneas ---; se intentaron leer solo las secciones del cuerpo.'
    )
  }

  const nombre = sanitizeTextWithTracker(getStringField(data, ['nombre', 'name']), htmlFlag)
  const rawSlug = sanitizeTextWithTracker(getStringField(data, ['slug']), htmlFlag)
  const presentacion = sanitizeTextWithTracker(
    getStringField(data, ['presentacion', 'presentation']),
    htmlFlag
  )
  const descripcionCorta = sanitizeTextWithTracker(
    getStringField(data, ['descripcion_corta', 'short_description', 'resumen']),
    htmlFlag
  )
  const rawCategoria = sanitizeTextWithTracker(
    getStringField(data, ['categoria', 'category']),
    htmlFlag
  )
  const imagenBrief = sanitizeTextWithTracker(
    getStringField(data, ['imagen_brief', 'brief_imagen', 'imagen']),
    htmlFlag
  )
  const rawBeneficios = getListField(data, ['beneficios', 'benefits'])
  const beneficios = rawBeneficios
    .map((item) => sanitizeTextWithTracker(item, htmlFlag))
    .filter(Boolean)

  const cleanBody = sanitizeTextWithTracker(body, htmlFlag)

  if (htmlFlag.found) {
    avisos.push(
      'Se eliminaron etiquetas HTML del archivo porque el panel no admite HTML en la ficha.'
    )
  }

  // Validaciones de campos YAML
  if (!nombre) {
    avisos.push('Falta el campo "nombre" en el encabezado YAML.')
  } else if (nombre.length > 120) {
    avisos.push(
      `El nombre es muy largo (${nombre.length} caracteres; se recomienda máximo 120).`
    )
  }

  let slug = rawSlug
  if (!rawSlug) {
    if (nombre) {
      slug = slugifyImport(nombre)
      avisos.push(
        `Falta el campo "slug" en el encabezado YAML; se generó automáticamente como "${slug}".`
      )
    } else {
      avisos.push('Falta el campo "slug" en el encabezado YAML.')
    }
  } else if (!SLUG_REGEX.test(rawSlug)) {
    const normalizedSlug = slugifyImport(rawSlug)
    slug = normalizedSlug
    avisos.push(
      normalizedSlug
        ? `El slug "${rawSlug}" no era válido y se normalizó a "${normalizedSlug}".`
        : `El slug "${rawSlug}" no era válido y quedó vacío; escríbelo manualmente.`
    )
  }

  if (!presentacion) {
    avisos.push('Falta el campo "presentacion" en el encabezado YAML.')
  }

  if (!descripcionCorta) {
    avisos.push('Falta el campo "descripcion_corta" en el encabezado YAML.')
  }

  // Categoría
  let categoria = rawCategoria
  let categoriaId: string | null = null
  if (!rawCategoria) {
    avisos.push('Falta el campo "categoria" en el encabezado YAML.')
  } else if (options?.validCategories && options.validCategories.length > 0) {
    const targetNorm = normalizePlain(rawCategoria).replace(/\s+/g, ' ')
    const normalizedList = options.validCategories.map((cat) =>
      typeof cat === 'string' ? { id: null, name: cat } : { id: cat.id, name: cat.name }
    )
    const matched = normalizedList.find(
      (cat) => normalizePlain(cat.name).replace(/\s+/g, ' ') === targetNorm
    )
    if (matched) {
      categoria = matched.name
      categoriaId = matched.id
    } else {
      categoria = ''
      categoriaId = null
      avisos.push(
        `La categoría "${rawCategoria}" no existe en el catálogo actual. Selecciónala manualmente.`
      )
    }
  }

  if (beneficios.length === 0) {
    avisos.push('Falta el campo "beneficios" (o viene vacío) en el encabezado YAML.')
  }

  // Secciones del cuerpo
  let descripcionLarga = ''
  let ingredientes = ''
  let modoDeUso = ''
  let advertencias = ''

  if (!cleanBody) {
    avisos.push('El cuerpo del archivo está vacío.')
  } else {
    const { sections, foundKeys } = splitProductSections(cleanBody)
    descripcionLarga = sections.descripcion_larga
    ingredientes = sections.ingredientes
    modoDeUso = sections.modo_de_uso
    advertencias = sections.advertencias

    const missingHeadings = PRODUCT_SECTIONS_META.filter((m) => !foundKeys.has(m.key)).map(
      (m) => m.heading
    )
    if (missingHeadings.length > 0) {
      avisos.push(
        `Faltan encabezados en la ficha de producto: ${missingHeadings.join(', ')}.`
      )
    }

    const emptySections = PRODUCT_SECTIONS_META.filter(
      (m) => foundKeys.has(m.key) && !sections[m.key]
    ).map((m) => m.heading)
    if (emptySections.length > 0) {
      avisos.push(
        `Las siguientes secciones venían vacías: ${emptySections.join(', ')}.`
      )
    }
  }

  // Revisión editorial: afirmaciones médicas + uso seguro aceites esenciales
  const editorialText = [
    nombre,
    descripcionCorta,
    beneficios.join('\n'),
    descripcionLarga,
    ingredientes,
    modoDeUso,
    advertencias,
  ]
    .filter(Boolean)
    .join('\n')

  const medicalClaims = detectMedicalClaims(editorialText)
  if (medicalClaims.length > 0) {
    avisos.push(`Revisa: posible afirmación médica (${medicalClaims.join(', ')}).`)
  }

  const safetyAviso = checkEssentialOilSafetyAviso(editorialText)
  if (safetyAviso) {
    avisos.push(safetyAviso)
  }

  return {
    campos: {
      nombre,
      slug,
      presentacion,
      descripcion_corta: descripcionCorta,
      categoria,
      categoria_id: categoriaId,
      beneficios,
      descripcion_larga: descripcionLarga,
      ingredientes,
      modo_de_uso: modoDeUso,
      advertencias,
      imagen_brief: imagenBrief,
    },
    avisos,
  }
}
