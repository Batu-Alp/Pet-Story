// Dog: head and tail for the shared body in animal.js. What makes one dog look unlike another:
//   ears.shape    "floppy" | "pricked" | "folded"      tail.shape  "straight" | "curled" | "plume" | "short"
//   coat.fur      "short" | "long"                     muzzle      0.8 short … 1.25 long
//   markings      muzzle, cheeks, blaze, brows, mask, eyePatch, bib, belly, saddle, socks, toes, tailTip, patches
import { clamp, lerp, rad, smooth } from '../math.js';
import { INK, P, curve, ellipse, group, inked, n, path, stroke } from '../draw.js';
import { earFlick } from './animal.js';

const EARS = {
  // Each returns [outer, inner or fold] around the ear's base; `s` is the side, `back` how far it is laid back.
  floppy: (s) => [curve([P(s * -20, -8), P(s * 0, -20), P(s * 20, -8), P(s * 32, 24), P(s * 32, 58), P(s * 19, 70), P(s * 5, 55), P(s * 0, 24)], true, 0.95)],
  pricked: (s, back) => [
    `${curve([P(-25, 12), P(-19, -26), P(s * 3, -62 + back * 14), P(19, -25), P(25, 12)], false, 0.8)}Z`,
    `${curve([P(-13, 8), P(-10, -20), P(s * 2, -45 + back * 11), P(10, -19), P(13, 8)], false, 0.8)}Z`],
  folded: (s, back) => [
    `${curve([P(-24, 12), P(-20, -20), P(s * -6, -40 + back * 10), P(s * 14, -36 + back * 8), P(24, 12)], false, 0.8)}Z`,
    curve([P(s * -17, -28 + back * 8), P(s * 2, -43 + back * 9), P(s * 20, -33 + back * 8), P(s * 32, -4), P(s * 24, 7), P(s * 4, -8)], true, 0.8)],
};

function head(p, look, id) {
  const { coat, markings = {}, eyes = '#6b4226', nose = '#3a2a2c', ears = {} } = look;
  const lx = p.lookX * 15;
  const ly = p.lookY * 6;
  const size = look.muzzle ?? 1;
  const shape = EARS[ears.shape] ? ears.shape : 'floppy';
  const dark = ears.color ?? coat.shade;
  // The muzzle stands out from the face, so it moves further than the eyes when the head turns.
  const mx = lx * 1.75;
  const my = 23 + ly * 1.3;
  const open = clamp(Math.max(p.mouth, p.happy * 0.75));

  const skull = curve([
    P(0, -54), P(34, -48), P(56, -22), P(58, 8), P(44, 36), P(4, 50), P(-42, 37), P(-57, 8), P(-55, -22), P(-34, -48),
  ], true);

  const ear = (side) => {
    const back = clamp(p.ears, -0.4, 1);
    const flop = shape === 'floppy';
    const base = P(side * (flop ? 48 : 34) - lx * (flop ? 0.1 : 0.35), flop ? -30 : -36);
    // Floppy ears lift when curious and swing a little with every nod.
    const turn = flop
      ? side * (Math.min(0, back) * 46 + back * 7 - p.leap * 30 * Math.sin(clamp(p.leap) * Math.PI)) + p.headTilt * -0.35 - side * earFlick(p.time, side) * 0.6
      : side * (9 + back * 40 + earFlick(p.time, side)) - p.lookX * 3;
    const [outer, detail] = EARS[shape](side, back);
    return group(
      inked([{ d: outer, fill: shape === 'pricked' ? ears.color ?? coat.base : dark }], 4.5) +
        (detail ? shape === 'pricked' ? path(detail, `fill="${ears.inner ?? '#e8b79c'}"`) : path(detail, `fill="${dark}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"`) : stroke(`M${side * 14} 2Q${side * 26} 22 ${side * 22} 46`, INK, 3, 'opacity=".22"')),
      `translate(${n(base.x)} ${n(base.y)}) rotate(${n(turn)}) scale(${ears.size ?? 1})`);
  };

  const eye = (side) => {
    const narrow = 1 - Math.max(0, side * p.lookX) * 0.16;
    const cx = side * 25 + lx;
    const cy = -3 + ly;
    const [rx, full] = [11 * narrow, 13];
    const lid = clamp(Math.max(p.lid, p.happy));
    if (lid > 0.82) return stroke(`M${n(cx - rx)} ${n(cy + 3)}Q${n(cx)} ${n(cy + (p.happy > 0.5 ? -7 : 9))} ${n(cx + rx)} ${n(cy + 3)}`, INK, 5);
    const ry = full * (1 - lid * 0.85);
    const clip = `${id}-eye${side}`;
    return `<clipPath id="${clip}"><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath>` +
      ellipse(cx, cy, rx + 3, ry + 3, `fill="${INK}"`) +
      group(
        ellipse(cx, cy, rx, full, `fill="${eyes}"`) + ellipse(cx, cy + 8, rx * 0.9, 7, 'fill="#ffd9a0" opacity=".3"') +
        ellipse(cx + p.lookX * 2.4, cy + p.lookY * 2.6 + 0.5, lerp(5, 8, p.pupil) * narrow, lerp(6.5, 9.5, p.pupil), 'fill="#24161a"') +
        ellipse(cx + p.lookX * 2 + 3.6, cy - 4.8, 3.6, 4.2, 'fill="#fffaf0"') + ellipse(cx + p.lookX * 2 - 3.4, cy + 5, 1.7, 1.9, 'fill="#fffaf0" opacity=".85"'),
        '', `clip-path="url(#${clip})"`);
  };
  // Brows do much of a dog's talking: up in the middle when unsure.
  const worry = clamp(p.ears) * 7 + clamp(p.crouch) * 3;
  const brow = (side) => (p.happy > 0.5 ? '' : stroke(`M${n(side * 15 + lx)} ${n(-24 + ly - worry)}Q${n(side * 25 + lx)} ${n(-29 + ly - worry * 0.4)} ${n(side * 34 + lx)} ${n(-22 + ly + worry * 0.35)}`, INK, 3.4, 'opacity=".55"'));

  const patch = markings.eyePatch;
  const face = [
    ellipse(-4, 46, 64, 24, `fill="${coat.shade}" opacity=".3"`), ellipse(8, -46, 44, 16, 'fill="#fff4d8" opacity=".16"'),
    markings.mask ? path(curve([P(lx - 48, -14 + ly), P(lx - 22, -26 + ly), P(lx, -14 + ly), P(lx + 22, -26 + ly), P(lx + 48, -14 + ly), P(lx + 44, 24), P(lx, 56), P(lx - 44, 24)], true), `fill="${markings.mask}"`) : '',
    patch ? ellipse((patch.side === 'left' ? -1 : 1) * 27 + lx, -6 + ly, 25, 29, `fill="${patch.color}"`, patch.side === 'left' ? 14 : -14) : '',
    markings.cheeks ? [-1, 1].map((s) => ellipse(s * 45 + lx * 0.6, 24, 27, 24, `fill="${markings.cheeks}"`)).join('') + ellipse(lx * 0.8, 46, 46, 18, `fill="${markings.cheeks}"`) : '',
    markings.blaze ? path(curve([P(lx * 0.8 - 5, -60), P(lx * 0.8 + 5, -60), P(lx + 9, -20 + ly), P(mx + 22, 14 + ly), P(mx - 22, 14 + ly), P(lx - 9, -20 + ly)], true), `fill="${markings.blaze}"`) : '',
    markings.brows ? [-1, 1].map((s) => ellipse(s * 23 + lx, -24 + ly - worry * 0.6, 8.5, 6, `fill="${markings.brows}"`, s * -14)).join('') : '',
  ].join('');

  const [w, h] = [31 * lerp(1, size, 0.35), 22 * size];
  const snout = curve([P(mx, my - h), P(mx + w * 0.72, my - h * 0.62), P(mx + w, my + h * 0.2), P(mx + w * 0.62, my + h * 0.86), P(mx, my + h), P(mx - w * 0.62, my + h * 0.86), P(mx - w, my + h * 0.2), P(mx - w * 0.72, my - h * 0.62)], true);
  const lip = my + h * 0.42;
  const jaw = lip + 8 + open * 19;
  const pant = p.time === null ? 0 : Math.sin(p.time * 15) * 2.4 * open;
  const mouth = open > 0.05
    ? path(curve([P(mx - 17, lip + 2), P(mx, lip + 1), P(mx + 17, lip + 2), P(mx + 12, jaw - 1), P(mx, jaw + 4), P(mx - 12, jaw - 1)], true), `fill="#7d343d" stroke="${INK}" stroke-width="3.4"`) +
      path(curve([P(mx - 8, lip + 6 + open * 3), P(mx + 8, lip + 6 + open * 3), P(mx + 10, jaw + open * 5 + pant), P(mx, jaw + 4 + open * 9 + pant), P(mx - 10, jaw + open * 5 + pant)], true), `fill="#ee8f93" stroke="${INK}" stroke-width="2.6"`) + stroke(`M${n(mx)} ${n(lip + 10)}V${n(jaw + open * 4 + pant)}`, '#c9626c', 2.4)
    : '';
  const ny = my - h * 0.66;
  const muzzle = mouth + inked([{ d: snout, fill: markings.muzzle ?? markings.mask ?? coat.base }], 2.2) + path(snout, 'fill="#fff4d8" opacity=".12"') +
    path(curve([P(mx - 13, ny - 4), P(mx, ny - 8), P(mx + 13, ny - 4), P(mx + 9, ny + 5), P(mx, ny + 10), P(mx - 9, ny + 5)], true), `fill="${nose}" stroke="${INK}" stroke-width="2.6"`) + ellipse(mx - 4, ny - 3, 4.4, 2.2, 'fill="#fff" opacity=".5"') +
    stroke(`M${n(mx)} ${n(ny + 9)}V${n(lip - 1)}M${n(mx - 19)} ${n(lip - 4)}Q${n(mx - 11)} ${n(lip + 7)} ${n(mx)} ${n(lip - 1)}Q${n(mx + 11)} ${n(lip + 7)} ${n(mx + 19)} ${n(lip - 4)}`, INK, 3.4) +
    [-1, 1].map((s) => [0, 1].map((i) => ellipse(mx + s * (15 + i * 6), my + 1 + i * 5, 1.5, 1.5, `fill="${INK}" opacity=".5"`)).join('')).join('');

  const long = coat.fur === 'long';
  const tufts = long || shape === 'pricked'
    ? [-1, 1].map((s) => ({ d: `M${s * 52} -4L${s * (long ? 74 : 66)} 16L${s * 59} 19L${s * (long ? 68 : 61)} 36L${s * 47} 35L${s * (long ? 46 : 42)} ${long ? 54 : 46}L${s * 24} 40Z`, fill: markings.cheeks ?? coat.base }))
    : [];
  const crown = long ? [{ d: 'M-24 -48L-18 -66L-8 -55L0 -70L8 -55L20 -65L25 -47Z', fill: coat.base }] : [];
  const behind = shape === 'floppy' ? '' : ear(-1) + ear(1);
  return behind + inked([...tufts, ...crown, { d: skull, fill: coat.base }], 5) +
    `<clipPath id="${id}-skull"><path d="${skull}"/></clipPath>` + group(face, '', `clip-path="url(#${id}-skull)"`) +
    [-1, 1].map((s) => ellipse(s * 43 + lx * 0.7, 22, 9, 6, 'fill="#e8776a" opacity=".24"')).join('') + eye(-1) + eye(1) + brow(-1) + brow(1) + muzzle +
    (shape === 'floppy' ? ear(-1) + ear(1) : '');
}

/** Outline of a tail that is as wide as `width(s)` at share s of its length. */
function ribbon(points, width) {
  const count = points.length - 1;
  const sides = points.map((q, i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(count, i + 1)]];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const r = width(i / count) / 2;
    return [P(q.x - ((b.y - a.y) / len) * r, q.y + ((b.x - a.x) / len) * r), P(q.x + ((b.y - a.y) / len) * r, q.y - ((b.x - a.x) / len) * r)];
  });
  return curve([...sides.map((s) => s[0]), ...sides.reverse().map((s) => s[1])], true, 0.9);
}

const TAILS = {
  straight: { seg: 11, width: (s) => lerp(23, 11, s) },
  curled: { seg: 12.5, width: (s) => 24 + Math.sin(s * Math.PI) * 9 - s * 8 },
  plume: { seg: 12, width: (s) => lerp(20, 15, s) + Math.sin(s * Math.PI) * 26 },
  short: { seg: 4.5, width: (s) => lerp(24, 17, s) },
};

function tail(p, hip, look) {
  const { coat, markings = {} } = look;
  const { shape = 'straight', length = 1, thickness = 1 } = look.tail ?? {};
  const kind = TAILS[shape] ?? TAILS.straight;
  const low = Math.max(p.sit, p.loaf);
  // A worried dog holds its tail low and still; a glad one wags fast.
  const fear = clamp(Math.max(p.ears, p.crouch));
  const joy = clamp(0.35 + p.happy * 0.65 + p.tailUp * 0.3) * (1 - fear);
  const wag = p.time === null ? 0 : Math.sin(p.time * lerp(8, 14, p.happy)) * joy;
  const up = clamp(p.tailUp + 0.25 + p.happy * 0.2 - fear * 0.6);
  const curled = shape === 'curled' ? 1 - smooth(fear, 0.15, 0.6) : 0;
  let a = lerp(lerp(142, 236, up), 246, curled) - low * lerp(20, 4, curled) + wag * lerp(20, 9, curled);
  const pts = [P(hip.x - 26, hip.y - 18)];
  const count = 11;
  for (let i = 1; i <= count; i++) {
    a += lerp(lerp(3, 3.5, up), 24, curled) + wag * lerp(3.4, 1, curled) * (i / count);
    const last = pts[pts.length - 1];
    const next = P(last.x + Math.cos(rad(a)) * kind.seg * length, last.y + Math.sin(rad(a)) * kind.seg * length);
    pts.push(next.y > -13 ? P(next.x, lerp(next.y, -13, 0.85)) : next);
  }
  const width = (s) => kind.width(s) * thickness;
  const whole = ribbon(pts, width);
  const tip = ribbon(pts.slice(7), (s) => width(lerp(7 / count, 1, s)));
  return inked([{ d: whole, fill: coat.base }], 5) +
    (markings.tailTip ? path(tip, `fill="${markings.tailTip}"`) : '') +
    (shape === 'plume' || shape === 'curled' ? stroke(curve(pts.slice(2, 10)), coat.shade, 4, 'opacity=".45"') : '');
}

export const dog = { head, tail, build: { hip: 41, chest: 46, belly: 32, leg: 28, paw: 21, neck: 70 } };
