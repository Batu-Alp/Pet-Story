// Drawing parts shared by the backdrops.
import { INK, group, n, path, stroke } from '../draw.js';

export const LINE = 4;
export const GLOW = '#ffd98a';

export const shape = (d, fill, line = LINE) => path(d, `fill="${fill}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"`);

/** Loose brush marks that keep flat colour from looking flat. */
export function brush(r, x, y, w, h, color, count, opacity = 0.12) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const bx = r.between(x, x + w);
    const by = r.between(y, y + h);
    const len = r.between(30, 110);
    out += stroke(`M${n(bx)} ${n(by)}q${n(len / 2)} ${n(r.between(-7, 7))} ${n(len)} ${n(r.between(-4, 4))}`, color, n(r.between(4, 13)), `opacity="${n(r.between(opacity * 0.4, opacity))}"`);
  }
  return out;
}

const LEAF = ['#d9772f', '#e6a03c', '#b8502e', '#c9632f'];
export function leaf(x, y, turn, scale, i, squash = 0.7) {
  return group(
    path('M-20 0C-10 -14 8 -13 20 0C8 12 -10 13 -20 0Z', `fill="${LEAF[i % LEAF.length]}" stroke="${INK}" stroke-width="2.4"`) + stroke('M-27 1L13 0', INK, 2, 'opacity=".7"'),
    `translate(${n(x)} ${n(y)}) scale(1 ${n(squash)}) rotate(${n(turn)}) scale(${n(scale)})`);
}
