// Small pure helpers. Nothing here may read a clock or use Math.random:
// a frame must depend only on its time.

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (p, q, t) => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t) });
export const rad = (deg) => (deg * Math.PI) / 180;

/** 0 before a, 1 after b, eased in between. */
export const smooth = (t, a, b) => {
  const x = clamp((t - a) / (b - a || 1e-6));
  return x * x * (3 - 2 * x);
};

/** Rises over [a,b], falls over [c,d]. */
export const pulse = (t, a, b, c, d) => smooth(t, a, b) * (1 - smooth(t, c, d));

/** Constant speed with soft start and stop; used for walking. */
export const cruise = (t, a, b, soft = 0.18) => {
  const x = clamp((t - a) / (b - a || 1e-6));
  const v = 1 / (1 - soft);
  if (x < soft) return (v * x * x) / (2 * soft);
  if (x > 1 - soft) return 1 - (v * (1 - x) ** 2) / (2 * soft);
  return v * (x - soft / 2);
};

/** Repeatable noise in 0..1 for an integer index. */
export const hash = (i, seed = 0) => {
  let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(seed + 0x7f4a7c15, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};

/** Seeded generator for scenery. */
export const random = (seed) => {
  let i = 0;
  const next = () => hash(i++, seed);
  next.between = (a, b) => lerp(a, b, next());
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
};

/** Eyelid position (0 open, 1 closed) at time t, with irregular gaps. */
export const blink = (t, seed = 0, every = 3.1) => {
  const i = Math.floor(t / every);
  const at = i * every + 0.4 + hash(i, seed) * (every - 0.9);
  const d = (t - at) / 0.11;
  return Math.abs(d) < 1 ? 1 - d * d : 0;
};
