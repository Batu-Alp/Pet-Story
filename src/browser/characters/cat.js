// Cat: head and tail for the shared body in animal.js.
// coat.pattern "fine" gives a brown tabby many thin stripes, banded legs and a ringed tail;
// markings can add patches, toes, chin, brows and bridge; headScale makes a kitten.
import { clamp, lerp, mix, rad } from '../math.js';
import { INK, P, curve, ellipse, group, inked, n, path, stroke } from '../draw.js';
import { earFlick } from './animal.js';

function tailPoints(p, hip, tail) {
  const count = 12;
  const seg = (15 * (tail.length ?? 1));
  let a = lerp(168, 258, p.tailUp) - Math.max(p.sit, p.loaf) * 22; // degrees; 180 points back, 270 points up
  const pts = [P(hip.x - 30, hip.y - 16)];
  for (let i = 1; i <= count; i++) {
    const s = i / count;
    const wave = Math.sin(p.tailWave - s * 2.6) * p.tailSwing * 13 * s;
    const curl = lerp(9, -7, p.tailUp) * p.tailCurl * (0.4 + s * 1.3);
    a += wave + curl;
    const last = pts[pts.length - 1];
    let next = P(last.x + Math.cos(rad(a)) * seg, last.y + Math.sin(rad(a)) * seg);
    if (next.y > -14) next = P(next.x, lerp(next.y, -14, 0.85)); // rest on the ground
    pts.push(next);
  }
  return pts;
}

function headArt(p, look, id) {
  const { coat, markings = {}, eyes, nose, ears = {} } = look;
  const lx = p.lookX * 16;
  const quiver = p.time === null ? 0 : Math.sin(p.time * 3.1) * 2.4;
  const ly = p.lookY * 6;
  const skull = curve([
    P(0, -52), P(34, -46), P(59, -18), P(63, 12), P(44, 38), P(4, 48), P(-42, 39), P(-61, 12), P(-58, -18), P(-34, -46),
  ], true);

  const ear = (side) => {
    const s = ears.size ?? 1;
    const back = clamp(p.ears, -0.4, 1);
    const turn = side * (8 + back * 34 + earFlick(p.time, side)) - p.lookX * 3;
    const base = P(side * 36 - p.lookX * 5, -34);
    const outer = curve([P(-23, 8), P(-15, -26), P(side * 5, -50 + back * 12), P(16, -25), P(23, 8)], false, 0.85);
    const inner = curve([P(-12, 4), P(-8, -18), P(side * 4, -36 + back * 9), P(9, -17), P(12, 4)], false, 0.85);
    return group(
      inked([{ d: `${outer}Z`, fill: coat.base }], 4.5) + path(`${inner}Z`, `fill="${ears.inner ?? '#eeb09a'}"`) +
        (ears.tuft ? stroke(`M${side * -8} 4Q${side * -7} -12 ${side * -1} -25M${side * -4} 5Q${side * -2} -8 ${side * 3} -18M${side * 0} 6Q${side * 2} -4 ${side * 6} -11`, ears.tuft, 2.8, 'opacity=".9"') : ''),
      `translate(${n(base.x)} ${n(base.y)}) rotate(${n(turn)}) scale(${s})`,
    );
  };

  const eye = (side) => {
    // The far eye narrows a little as the head turns.
    const narrow = 1 - Math.max(0, side * p.lookX) * 0.16;
    const cx = side * 26 + lx;
    const cy = 3 + ly;
    const rx = 13.5 * narrow;
    const lid = clamp(Math.max(p.lid, p.happy));
    if (lid > 0.82) {
      const up = p.happy > 0.5 ? -9 : 6;
      return stroke(`M${n(cx - rx)} ${n(cy + 3)}Q${n(cx)} ${n(cy + 3 + up)} ${n(cx + rx)} ${n(cy + 3)}`, INK, 5);
    }
    const ry = 15.5 * (1 - lid * 0.85);
    const pr = lerp(4, 10.5, p.pupil) * narrow;
    const clip = `${id}-eye${side}`;
    return `<clipPath id="${clip}"><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath>` +
      ellipse(cx, cy, rx + 3.4, ry + 3.4, `fill="${INK}"`) +
      group(
        ellipse(cx, cy, rx, 15.5, `fill="${eyes}"`) + ellipse(cx, cy + 9, rx * 0.95, 9, 'fill="#fff3b8" opacity=".38"') + ellipse(cx, cy - 13, rx * 1.1, 8, `fill="${INK}" opacity=".3"`) +
        ellipse(cx + p.lookX * 3.4, cy + p.lookY * 3 + 0.5, pr, 12, 'fill="#2b1b1a"') +
        ellipse(cx + p.lookX * 2.6 + 4, cy - 5.5, 3.9, 4.6, 'fill="#fffaf0"') +
        ellipse(cx + p.lookX * 2.6 - 3.5, cy + 6, 1.8, 2, 'fill="#fffaf0" opacity=".85"'),
        '', `clip-path="url(#${clip})"`);
  };

  const line = (d, w) => stroke(d, coat.stripes, w);
  const fineStripes = () => {
    const q = lx * 0.55;
    return [-1, 1].map((s) =>
      line(`M${s * 5 + q * 0.6} -58Q${s * 7 + q} -44 ${s * 5 + q} -30`, 4.6) + line(`M${s * 15 + q * 0.6} -56Q${s * 18 + q} -42 ${s * 15 + q} -26`, 5) +
      line(`M${s * 27 + q * 0.6} -52Q${s * 30 + q} -42 ${s * 28 + q} -33`, 4.4) +
      line(`M${s * 43 + lx * 0.8} 6Q${s * 54 + lx * 0.4} 5 ${s * 66} 14`, 4.8) + line(`M${s * 41 + lx * 0.8} 17Q${s * 51 + lx * 0.4} 19 ${s * 60} 28`, 4.4)).join('');
  };
  const at = (x, y, w, h, color, o = 1) => ellipse(x, y, w, h, `fill="${color}" opacity="${o}"`);
  const light = markings.brow
    ? [-1, 1].map((s) => at(s * 23 + lx * 0.9, -16 + ly, 12, 9, markings.brow) + at(s * 40 + lx * 0.85, 26, 18, 12, markings.brow, 0.75)).join('')
    : '';
  const bridge = markings.bridge
    ? path(curve([P(lx - 7, -16 + ly), P(lx + 7, -16 + ly), P(lx * 1.12 + 11, 8 + ly), P(lx * 1.12 + 10, 20 + ly), P(lx * 1.12 - 10, 20 + ly), P(lx * 1.12 - 11, 8 + ly)], true), `fill="${markings.bridge}"`)
    : '';
  const chin = markings.chin
    ? path(curve([P(lx * 1.12, 19 + ly), P(lx * 1.12 + 17, 19 + ly), P(lx * 1.12 + 27, 29 + ly), P(lx * 1.12 + 18, 43), P(lx * 1.12, 52), P(lx * 1.12 - 18, 43), P(lx * 1.12 - 27, 29 + ly), P(lx * 1.12 - 17, 19 + ly)], true), `fill="${markings.chin}"`)
    : '';
  const stripes = coat.stripes ? coat.pattern === 'fine' ? fineStripes() : group(
    [-15, 0, 15].map((x) => stroke(`M${n(x * 0.7 + lx * 0.5)} -56L${n(x + lx * 0.6)} ${x ? -29 : -25}`, coat.stripes, 7)).join('') +
    [-1, 1].map((s) => stroke(`M${s * 66} -2Q${s * 54} 1 ${s * 48 + lx * 0.3} 7`, coat.stripes, 6) +
      stroke(`M${s * 64} 14Q${s * 54} 16 ${s * 47 + lx * 0.3} 20`, coat.stripes, 6)).join(''),
  ) : '';

  const mx = lx * 1.12;
  const my = ly;
  const muzzle = markings.muzzle
    ? path(curve([P(mx, -14 + my), P(mx + 11, 8 + my), P(mx + 28, 22 + my), P(mx + 22, 42), P(mx, 52), P(mx - 22, 42), P(mx - 28, 22 + my), P(mx - 11, 8 + my)], true), `fill="${markings.muzzle}"`)
    : '';
  const face =
    (p.mouth > 0.02 ? path(curve([P(mx - 9, 30 + my), P(mx, 28 + my), P(mx + 9, 30 + my), P(mx + 7, 31 + 13 * p.mouth + my), P(mx, 31 + 17 * p.mouth + my), P(mx - 7, 31 + 13 * p.mouth + my)], true), `fill="#8f3f46" stroke="${INK}" stroke-width="3"`) : '') +
    path(`M${n(mx - 7)} ${n(15 + my)}Q${n(mx)} ${n(12 + my)} ${n(mx + 7)} ${n(15 + my)}Q${n(mx + 5)} ${n(22 + my)} ${n(mx)} ${n(23 + my)}Q${n(mx - 5)} ${n(22 + my)} ${n(mx - 7)} ${n(15 + my)}Z`, `fill="${nose}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`) +
    stroke(`M${n(mx - 13)} ${n(28 + my)}Q${n(mx - 7)} ${n(35 + my)} ${n(mx)} ${n(27 + my)}Q${n(mx + 7)} ${n(35 + my)} ${n(mx + 13)} ${n(28 + my)}`, INK, 3.4) +
    [-1, 1].map((s) => [0, 1].map((i) =>
      stroke(`M${n(mx + s * 27)} ${n(24 + i * 8 + my)}Q${n(mx + s * 48)} ${n(20 + i * 10 + my)} ${n(mx + s * 72)} ${n(20 + i * 15 + my + quiver * (i ? 1 : 0.6))}`, INK, 2, 'opacity=".55"')).join('')).join('');

  const cheeks = [-1, 1].map((s) => ellipse(s * 42 + lx * 0.8, 25, 10, 6.5, 'fill="#e8776a" opacity=".28"')).join('');
  const fluff = [-1, 1].map((s) => ({ d: `M${s * 56} 10L${s * 68} 22L${s * 57} 24L${s * 60} 35L${s * 44} 35L${s * 34} 40Z`, fill: coat.base }));
  return ear(-1) + ear(1) + inked([...fluff, { d: skull, fill: coat.base }], 5) +
    `<clipPath id="${id}-skull"><path d="${skull}"/></clipPath>` +
    group(ellipse(-4, 46, 66, 24, `fill="${coat.shade}" opacity=".3"`) + ellipse(8, -44, 46, 17, 'fill="#fff4d8" opacity=".16"') + light + stripes + bridge + muzzle + chin, '', `clip-path="url(#${id}-skull)"`) + cheeks + eye(-1) + eye(1) + face;
}

function tailArt(p, hip, look) {
  const { coat, markings = {}, tail = {} } = look;
  const fine = coat.stripes && coat.pattern === 'fine';
  const tp = tailPoints(p, hip, tail);
  const tw = 21 * (tail.thickness ?? 1);
  const tailLine = (from, to, color, cap = 'round') =>
    path(curve(tp.slice(from, to)), `fill="none" stroke="${color}" stroke-width="${n(tw)}" stroke-linecap="${cap}" stroke-linejoin="round"`);
  return inked([{ d: curve(tp), stroke: coat.base, width: tw }], 5) +
    (coat.stripes ? (fine ? [2, 4, 6, 8] : [3, 5, 7]).map((i) => {
      const m = mix(tp[i], tp[i + 1], 0.45);
      return path(`M${n(tp[i].x)} ${n(tp[i].y)}L${n(m.x)} ${n(m.y)}`, `stroke="${coat.stripes}" stroke-width="${n(tw)}"`);
    }).join('') : '') +
    (markings.tailTip ? tailLine(10, 13, markings.tailTip) : '');
}

export const cat = { head: headArt, tail: tailArt, build: { hip: 43, chest: 41, belly: 37, leg: 25, paw: 19, neck: 64 } };
