// Generadores de SVG en tiempo de build (cero JS en el navegador).
// Todo es determinista: la misma semilla produce siempre el mismo dibujo.

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];
const f = (n: number) => Math.round(n * 10) / 10;

/** Catmull-Rom → cúbicas Bézier: curva suave que pasa por todos los puntos. */
export function smooth(points: Pt[], tension = 0.5): string {
  if (points.length < 2) return '';
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = tension / 3;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** Ruido 1D suave por suma de octavas (valor interpolado). */
function noise1d(seed: number, octaves = 4) {
  const r = rng(seed);
  const tables = Array.from({ length: octaves }, () => Array.from({ length: 64 }, () => r() * 2 - 1));
  return (x: number) => {
    let v = 0;
    let amp = 1;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      const xx = x * freq;
      const i = Math.floor(xx);
      const fr = xx - i;
      const s = fr * fr * (3 - 2 * fr);
      const tb = tables[o];
      v += amp * (tb[i & 63] * (1 - s) + tb[(i + 1) & 63] * s);
      norm += amp;
      amp *= 0.5;
      freq *= 2.1;
    }
    return v / norm;
  };
}

/** Silueta de cordillera cerrada por abajo. */
export function ridge(opts: {
  seed: number;
  width: number;
  height: number;
  base: number; // y media
  amp: number;
  scale?: number; // frecuencia horizontal
  steps?: number;
  tilt?: number; // inclinación (y extra a la derecha)
  overscan?: number;
}): string {
  const { seed, width, height, base, amp, scale = 3, steps = 36, tilt = 0, overscan = 40 } = opts;
  const n = noise1d(seed, 5);
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = -overscan + ((width + overscan * 2) * i) / steps;
    const u = i / steps;
    const y = base + n(u * scale) * amp + tilt * (u - 0.5);
    pts.push([x, y]);
  }
  return `${smooth(pts)} L${width + overscan} ${height + 10} L${-overscan} ${height + 10} Z`;
}

/** Línea abierta ondulada (curva de nivel, niebla, surco). */
export function wave(opts: {
  seed: number;
  x0: number;
  x1: number;
  y: number;
  amp: number;
  scale?: number;
  steps?: number;
  tilt?: number;
}): string {
  const { seed, x0, x1, y, amp, scale = 2, steps = 18, tilt = 0 } = opts;
  const n = noise1d(seed, 3);
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    pts.push([x0 + (x1 - x0) * u, y + n(u * scale) * amp + tilt * (u - 0.5)]);
  }
  return smooth(pts);
}

/** Polígono cerrado suave (para linderos aproximados). */
export function blob(points: Pt[]): string {
  const pts = [...points, points[0], points[1]];
  const d = smooth(pts, 0.25);
  return `${d} Z`;
}

/** Polígono de lados rectos (linderos esquemáticos). */
export function poly(points: Pt[]): string {
  return 'M' + points.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + ' Z';
}

/** Helecho: raquis curvo con pinnas alternas. Devuelve trazos. */
export function fern(cx: number, cy: number, len: number, seed = 7): string[] {
  const r = rng(seed);
  const paths: string[] = [];
  const steps = 22;
  const spine: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    spine.push([cx + Math.sin(u * 1.6) * len * 0.22, cy - u * len]);
  }
  paths.push(smooth(spine));
  for (let i = 2; i < steps; i++) {
    const u = i / steps;
    const [x, y] = spine[i];
    const size = len * 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.35);
    for (const side of [-1, 1]) {
      const dx = side * size;
      const dy = -size * 0.42 - r() * 3;
      paths.push(`M${f(x)} ${f(y)} Q${f(x + dx * 0.55)} ${f(y + dy * 0.2)} ${f(x + dx)} ${f(y + dy)}`);
    }
  }
  return paths;
}

/** Punto sobre un arco (el arco del sol, motivo de marca). */
export function arcPoint(cx: number, cy: number, rx: number, ry: number, t: number): Pt {
  const a = Math.PI * (1 - t);
  return [cx + Math.cos(a) * rx, cy - Math.sin(a) * ry];
}
