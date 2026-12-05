// Cargador tolerante de medios. Otro agente deja las fotos optimizadas en
// public/media/ y un media-manifest.json. Si no existen, cada pantalla usa
// su dibujo SVG propio (los "slots" quedan listos y documentados en README).
//
// Slots que el sitio busca (campo `slot`, `uso` o `id` del manifiesto):
//   opening            foto horizontal real del paisaje (apertura)
//   light              foto real del paisaje para "Un día según la luz"
//   lineage-park       el parque (ladera, bosque)
//   coffee-landscape   foto regional pendiente de Jhon
//   instagram-panabi   fotos de @panabiecoturismo pendientes de licencia
//   exp-calm, exp-aroma, exp-water, exp-table, exp-garden  (opcionales)
//   footer             foto que se ve dentro del wordmark del pie
import fs from 'node:fs';
import path from 'node:path';

export type MediaKind = 'real' | 'conceptual';
export interface MediaItem {
  slot: string;
  src: string;
  srcMobile?: string;
  alt: { en: string; es: string };
  kind: MediaKind;
  width?: number;
  height?: number;
}

const root = process.cwd();
const candidates = [
  'public/media/media-manifest.json',
  'media-manifest.json',
  'public/media-manifest.json',
];

function pick<T = unknown>(o: Record<string, unknown>, keys: string[]): T | undefined {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k] as T;
  return undefined;
}

function normSrc(s: string | undefined): string | undefined {
  if (!s) return undefined;
  let v = s.replace(/\\/g, '/');
  if (/^https?:/.test(v)) return undefined; // nada remoto: todo local
  v = v.replace(/^\.?\/?public\//, '/');
  if (!v.startsWith('/')) v = v.startsWith('media/') ? '/' + v : '/media/' + v;
  return fs.existsSync(path.join(root, 'public', v)) ? v : undefined;
}

function load(): MediaItem[] {
  for (const c of candidates) {
    const p = path.join(root, c);
    if (!fs.existsSync(p)) continue;
    try {
      const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
      const list: Record<string, unknown>[] = Array.isArray(raw)
        ? raw
        : raw.items ?? raw.media ?? raw.assets ?? raw.archivos ?? raw.slots ?? [];
      const out: MediaItem[] = [];
      for (const it of list) {
        const slot = pick<string>(it, ['slot', 'uso', 'id', 'pantalla']);
        const src = normSrc(pick<string>(it, ['src', 'file', 'archivo', 'path', 'ruta', 'web', 'desktop']));
        if (!slot || !src) continue;
        const altBase = pick<string>(it, ['alt', 'descripcion', 'description']) ?? '';
        const kindRaw = String(pick(it, ['kind', 'tipo', 'type', 'origen']) ?? 'real').toLowerCase();
        out.push({
          slot: String(slot),
          src,
          srcMobile: normSrc(pick<string>(it, ['srcMobile', 'src_mobile', 'mobile', 'movil'])),
          alt: {
            en: pick<string>(it, ['alt_en', 'altEn']) ?? altBase,
            es: pick<string>(it, ['alt_es', 'altEs']) ?? altBase,
          },
          kind: /concep|gener|render|\bia\b|\bai\b/.test(kindRaw) ? 'conceptual' : 'real',
          width: pick<number>(it, ['width', 'ancho', 'w']),
          height: pick<number>(it, ['height', 'alto', 'h']),
        });
      }
      return out;
    } catch {
      return [];
    }
  }
  return [];
}

const items = load();

export function media(slot: string): MediaItem | undefined {
  return items.find((i) => i.slot === slot);
}

export const mediaCount = items.length;
