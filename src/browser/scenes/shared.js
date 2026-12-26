import { TAU, clamp, hash, lerp, smooth } from '../math.js';
import { INK, P, ellipse, group, n, path, stroke } from '../draw.js';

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

/** Facing while turning round at time `at`; a drawn character narrows for a moment instead of flipping. */
export const turnRound = (t, at, from, to) => lerp(from, to, smooth(t, at, at + 0.4));

/** Presses down and springs back after landing at `at`. */
export const landing = (t, at) => (t < at ? 0 : Math.cos((t - at) * 17) * Math.exp(-(t - at) * 7));

const LEAF = 'M0 0C-46 -40 -50 -150 0 -230C50 -150 46 -40 0 0Z';
/** Leaves close to the lens, out of focus; they pass by faster than the room. */
function leaves(t, camera, side) {
  const s = side === 'left' ? 1 : -1;
  const x = (side === 'left' ? -75 : 1995) - (camera.x - 960) * 0.55;
  const y = 1130 - (camera.y - 600) * 0.4;
  return `<defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>` + group(
    [[-8, 1.25], [18, 1.5], [43, 1.3], [66, 1.05]].map(([a, k], i) => group(path(LEAF, `fill="${i % 2 ? '#3f5f4a' : '#33503f'}"`), `rotate(${n(s * (a + Math.sin(t * 0.9 + i) * 1.6))}) scale(${k})`)).join(''),
    `translate(${n(x)} ${n(y)}) scale(${n(1 + (camera.zoom - 1) * 0.35)})`, 'filter="url(#soft)" opacity=".94"');
}

/** Light falling in through a window at [x, y, w, h], with dust turning in it. */
function sunlight(t, [x, y, w, h], color) {
  const shift = 330;
  const floor = 930;
  const calm = 0.85 + Math.sin(t * 0.7) * 0.15; // thin clouds pass by
  const dust = Array.from({ length: 26 }, (_, i) => {
    const p = (hash(i, 71) + t * (0.018 + hash(i, 72) * 0.02)) % 1;
    const down = lerp(y + 60, floor - 30, p);
    const across = x + 20 + hash(i, 73) * (w - 40) + ((down - y) / (floor - y)) * shift + Math.sin(t * 0.8 + i * 2) * 16;
    return ellipse(across, down, 2.6 + hash(i, 74) * 2.6, 2.6 + hash(i, 74) * 2.6, `fill="#fffbe6" opacity="${n(Math.sin(p * Math.PI) * (0.45 + 0.35 * Math.sin(t * 1.7 + i * 5)))}"`);
  }).join('');
  return `<defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity=".06"/></linearGradient></defs>` +
    group([0, 1].map((i) => {
      const [a, b] = [x + 14 + (i * w) / 2, x - 14 + ((i + 1) * w) / 2];
      return path(`M${a} ${y + 10}L${b} ${y + 10}L${b + shift + 24} ${floor}L${a + shift - 24} ${floor}Z`, 'fill="url(#sun)"') +
        path(`M${a + shift - 40} ${floor - 26}L${b + shift + 8} ${floor - 26}L${b + shift + 60} ${floor + 50}L${a + shift + 4} ${floor + 50}Z`, `fill="${color}" opacity=".16"`);
    }).join(''), '', `opacity="${n(calm)}"`) + dust;
}

/** Adds depth and moving light to a room scene. */
export const cozy = (draw, { sun, color = '#fff0b8', near = 'left' } = {}) => (scene) => {
  const { camera, layers } = draw(scene);
  return {
    camera,
    layers: [...layers, ...(sun ? [{ id: 'sun', depth: 1, svg: sunlight(scene.t, sun, color) }] : []), { id: 'near', depth: 0, svg: leaves(scene.t, camera, near) }],
  };
};

/** Short lines bursting from a point: a sound, a surprise or a tap. */
export const burst = (t, from, at, angles, r = 40, long = 0.5, color = '#fff6e0') => {
  const p = (t - from) / long;
  if (p <= 0 || p >= 1) return '';
  return angles.map((a) => {
    const [c, s] = [Math.cos((a / 360) * TAU), Math.sin((a / 360) * TAU)];
    const [q, e] = [r + p * 26, r + p * 26 + 26 * (1 - p * 0.5)];
    const d = `M${n(at.x + c * q)} ${n(at.y + s * q)}L${n(at.x + c * e)} ${n(at.y + s * e)}`;
    return group(stroke(d, INK, 12) + stroke(d, color, 6), '', `opacity="${n(1 - smooth(p, 0.55, 1))}"`);
  }).join('');
};
