// SVG building blocks with a hand-drawn feel. Every function returns a string.
import { random, lerp } from './math.js';

export const INK = '#54342b';
export const n = (v) => Math.round(v * 100) / 100;
export const pt = (p) => `${n(p.x)} ${n(p.y)}`;

export const path = (d, attrs = '') => `<path d="${d}" ${attrs}/>`;
export const ellipse = (x, y, rx, ry, attrs = '', rotate = 0) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0, rx))}" ry="${n(Math.max(0, ry))}" ${
    rotate ? `transform="rotate(${n(rotate)} ${n(x)} ${n(y)})"` : ''} ${attrs}/>`;
export const group = (content, transform = '', attrs = '') =>
  `<g ${transform ? `transform="${transform}"` : ''} ${attrs}>${content}</g>`;
export const move = (x, y, sx = 1, sy = sx, rotate = 0) =>
  `translate(${n(x)} ${n(y)}) scale(${n(sx)} ${n(sy)}) rotate(${n(rotate)})`;

/** Smooth closed or open curve through points (Catmull-Rom as Béziers). */
export function curve(points, closed = false, tension = 1) {
  const count = points.length;
  const at = (i) => (closed ? points[(i + count) % count] : points[Math.max(0, Math.min(count - 1, i))]);
  let d = `M${pt(points[0])}`;
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = tension / 6;
    d += `C${n(b.x + (c.x - a.x) * k)} ${n(b.y + (c.y - a.y) * k)} ${n(c.x - (e.x - b.x) * k)} ${n(c.y - (e.y - b.y) * k)} ${pt(c)}`;
  }
  return closed ? `${d}Z` : d;
}

export const P = (x, y) => ({ x, y });

/** Closed polygon whose edges bow slightly, as if cut or drawn by hand. */
export function wobble(points, seed = 1, amount = 3) {
  const r = random(seed);
  const s = () => (r() - 0.5) * 2 * amount;
  let d = `M${pt(points[0])}`;
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    d += `C${n(lerp(a.x, b.x, 0.33) + s())} ${n(lerp(a.y, b.y, 0.33) + s())} ${n(lerp(a.x, b.x, 0.67) + s())} ${n(lerp(a.y, b.y, 0.67) + s())} ${pt(b)}`;
  });
  return `${d}Z`;
}
export const box = (x, y, w, h, seed, amount) =>
  wobble([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], seed, amount);

/** Knee or elbow for a two-bone limb. `bend` is +1 or -1. */
export function joint(a, b, upper, lower, bend) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const far = Math.hypot(dx, dy) || 1e-6;
  const dist = Math.min(far, (upper + lower) * 0.999);
  const along = (upper * upper - lower * lower + dist * dist) / (2 * dist);
  const off = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
  const [ux, uy] = [dx / far, dy / far];
  return P(a.x + ux * along - uy * off, a.y + uy * along + ux * off);
}

/** Soft limb from a to b that passes through k. */
export const limb = (a, k, b) =>
  curve([a, k, b], false, 0.9);

/** The end of that limb, from share `s` of its lower bone; for socks and cuffs. */
export function limbEnd(a, k, b, s) {
  const c1 = P(k.x + (b.x - a.x) * 0.15, k.y + (b.y - a.y) * 0.15);
  const c2 = P(b.x - (b.x - k.x) * 0.15, b.y - (b.y - k.y) * 0.15);
  const at = (p, q) => P(lerp(p.x, q.x, s), lerp(p.y, q.y, s));
  const [p1, p2, p3] = [at(k, c1), at(c1, c2), at(c2, b)];
  const [q1, q2] = [at(p1, p2), at(p2, p3)];
  return `M${pt(at(q1, q2))}C${pt(q2)} ${pt(p3)} ${pt(b)}`;
}

/**
 * Draws a set of shapes as one silhouette: all outlines first, then all fills,
 * so overlapping parts join without seams.
 * shape: { d, fill } or { d, stroke, width }
 */
export function inked(shapes, line = 5, ink = INK) {
  const back = shapes.map((s) => s.width
    ? path(s.d, `fill="none" stroke="${ink}" stroke-width="${n(s.width + line * 2)}" stroke-linecap="round" stroke-linejoin="round"`)
    : path(s.d, `fill="${ink}" stroke="${ink}" stroke-width="${line * 2}" stroke-linejoin="round"`)).join('');
  const front = shapes.map((s) => s.width
    ? path(s.d, `fill="none" stroke="${s.stroke}" stroke-width="${n(s.width)}" stroke-linecap="round" stroke-linejoin="round"`)
    : path(s.d, `fill="${s.fill}"`)).join('');
  return back + front;
}

export const stroke = (d, color = INK, width = 4, attrs = '') =>
  path(d, `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${attrs}`);

export const ellipsePath = (x, y, rx, ry) =>
  `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x + rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x - rx)} ${n(y)}Z`;
