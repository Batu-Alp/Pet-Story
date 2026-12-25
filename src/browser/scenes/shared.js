import { clamp, lerp, smooth } from '../math.js';
import { P, ellipse, group, n, path } from '../draw.js';

export const shadow = (x, y, w, o = 0.28) => ellipse(x, y + 3, w, 13, `fill="#3b2a3a" opacity="${o}"`);

/** A small heart that rises and fades, starting at time `from`. */
export function heart(t, from, at) {
  const p = clamp((t - from) / 2.4);
  if (p <= 0 || p >= 1) return '';
  return group(
    path('M0 14C-26 -4 -16 -24 -1 -12C14 -25 27 -4 0 14Z', 'fill="#e5605a" stroke="#54342b" stroke-width="3.5" stroke-linejoin="round"'),
    `translate(${n(at.x + Math.sin(p * 7) * 9)} ${n(at.y - p * 74)}) scale(${n(smooth(p, 0, 0.18) * 1.15)}) rotate(${n(Math.sin(p * 6) * 9)})`,
    `opacity="${n(1 - smooth(p, 0.62, 1))}"`);
}

/** Height of a jump: starts and ends at the given heights, peaks `lift` above the line between them. */
export const jump = (p, from, to, lift) => from + (to - from) * p - Math.sin(p * Math.PI) * lift;

/** Moves a hand from a to b, first back and up, so it never crosses the pet's face. */
export const over = (a, b, p, back = 70, up = 60) => {
  const bend = Math.sin(p * Math.PI);
  return P(lerp(a.x, b.x, p) - bend * back, lerp(a.y, b.y, p) - bend * up);
};
