// Cat built from separately movable parts. It faces right, stands on y = 0,
// and is about 230 units tall. Colours and markings come from story.json:
// coat.pattern "fine" gives a brown tabby many thin stripes, banded legs and a ringed tail;
// markings can add patches, toes, chin, brows and bridge; headScale makes a kitten.
import { TAU, clamp, hash, lerp, mix, rad, smooth } from '../math.js';
import { INK, P, curve, ellipse, ellipsePath, group, inked, joint, limb, limbEnd, n, path, stroke } from '../draw.js';

export const CAT_STRIDE = 128;

export const catPose = (pose = {}) => ({
  x: 0, y: 0, scale: 1, facing: 1,
  travel: 0,        // distance walked, in cat units; drives the legs
  walk: 0,          // 0 standing, 1 walking
  sit: 0,
  crouch: 0,        // wary, low body
  loaf: 0,          // lying down, legs tucked in
  paw: null,        // point the near front paw reaches for, in cat units
  pawReach: 0,
  breath: 0,        // -1..1
  headX: 0, headY: 0, headTilt: 0,
  lookX: 0.5, lookY: 0,
  lid: 0,           // 0 open, 1 closed
  happy: 0,         // closed eyes curve upwards
  mouth: 0,         // 1 wide open, as in a meow
  pupil: 0.75,
  ears: 0,          // 0 upright, 1 folded back, negative pricked
  tailUp: 0.35, tailCurl: 0.4, tailWave: 0, // tailWave: phase in radians
  tailSwing: 0.25,
  time: null,       // scene time; adds small living movements such as ear flicks
  leap: 0,          // progress of a jump, 0..1; the body arcs and the legs reach and tuck
  squash: 0,        // 1 pressed down, as on landing
  knead: 0,         // front paws press in turn
  ...pose,
});

/** Paw position relative to its resting place; planted paws do not slide. */
function step(travel, offset, amount) {
  const c = (((travel / CAT_STRIDE + offset) % 1) + 1) % 1;
  const stance = 0.62;
  const reach = CAT_STRIDE * stance;
  if (c < stance) return P((0.5 - c / stance) * reach * amount, 0);
  const s = (c - stance) / (1 - stance);
  return P(lerp(-0.5, 0.5, smooth(s, 0, 1)) * reach * amount, -Math.sin(s * Math.PI) * 24 * amount);
}

/** Every few seconds one ear flicks twice. */
function earFlick(t, side) {
  if (t === null) return 0;
  const i = Math.floor(t / 2.3);
  const at = i * 2.3 + 0.3 + hash(i, 51) * 1.4;
  if ((hash(i, 52) > 0.5 ? 1 : -1) !== side || t < at || t > at + 0.42) return 0;
  return Math.abs(Math.sin(((t - at) / 0.42) * TAU)) * 17;
}

function skeleton(p) {
  const bob = Math.sin((p.travel / CAT_STRIDE) * TAU * 2) * 2.5 * p.walk;
  const low = p.crouch * 24;
  const hip = P(lerp(lerp(-68, -44, p.sit), -56, p.loaf), lerp(lerp(-98, -54, p.sit) + low, -47, p.loaf) + bob);
  const chest = P(
    lerp(lerp(52, 34, p.sit), 42, p.loaf),
    lerp(lerp(-100, -116, p.sit) + low, -45, p.loaf) - bob - p.breath * (0.8 + p.loaf * 0.8),
  );
  const head = P(
    chest.x + lerp(lerp(54, 34, p.sit), 48, p.loaf) + p.headX,
    chest.y - lerp(lerp(64, 76, p.sit) - p.crouch * 22, 34, p.loaf) + p.headY + bob * 0.6,
  );
  return { hip, chest, head };
}

/** World position of a point given relative to the head centre. Pass the look's headScale for kittens. */
export function catHeadPoint(pose, px = 0, py = 0, headScale = 1) {
  const [dx, dy] = [px * headScale, py * headScale];
  const p = catPose(pose);
  const { head } = skeleton(p);
  const a = rad(p.headTilt);
  return P(
    p.x + p.facing * p.scale * (head.x + dx * Math.cos(a) - dy * Math.sin(a)),
    p.y + p.scale * (head.y + dx * Math.sin(a) + dy * Math.cos(a)),
  );
}

function bodyPath(hip, chest, sit, breath) {
  const dx = chest.x - hip.x;
  const dy = chest.y - hip.y;
  const len = Math.hypot(dx, dy) || 1;
  const u = P(dx / len, dy / len);
  const v = P(u.y, -u.x); // points to the back (up)
  const rh = lerp(43, 50, sit);
  const rc = 41 + breath * 1.2;
  const on = (c, a, b) => P(c.x + u.x * a + v.x * b, c.y + u.y * a + v.y * b);
  const mid = mix(hip, chest, 0.5);
  return {
    on: (s, h) => on(mix(hip, chest, s), 0, h * lerp(rh, rc, s)),
    d: curve([
      on(chest, rc, 0), on(chest, rc * 0.7, rc * 0.72), on(chest, 0, rc),
      on(mid, 0, 38), on(hip, 0, rh), on(hip, -rh * 0.72, rh * 0.7), on(hip, -rh, 0),
      on(hip, -rh * 0.7, -rh * 0.72), on(hip, 0, -rh), on(mid, 0, -37 - breath * 1.5),
      on(chest, 0, -rc), on(chest, rc * 0.72, -rc * 0.7),
    ], true),
  };
}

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

/** @param look  character settings from story.json */
export function drawCat(pose, look, id = 'cat') {
  const p = catPose(pose);
  const { coat, markings = {}, tail = {} } = look;
  const { hip, chest, head } = skeleton(p);
  const body = bodyPath(hip, chest, p.sit, p.breath);
  const w = p.walk;
  const fine = coat.stripes && coat.pattern === 'fine';

  // Walking order of a cat: hind, front, other hind, other front.
  const paw = (restX, sitX, offset) => {
    const s = step(p.travel, offset, w);
    const front = restX > 0;
    const air = Math.sin(clamp(p.leap) * Math.PI);
    // Jumping: front legs reach out, hind legs push off and tuck in for the landing.
    const fly = front ? P(36 * air, -34 * air * (1 - p.leap * 0.6)) : P(air * lerp(-52, 34, p.leap), -28 * air * p.leap);
    const press = front && p.knead ? Math.max(0, Math.sin((p.time ?? 0) * 8 + (offset > 0.5 ? Math.PI : 0))) * 20 * p.knead : 0;
    return P(lerp(restX + s.x, sitX, p.sit) + fly.x, s.y + fly.y - press);
  };
  const leg = (kind, far) => {
    const front = kind === 'front';
    const top = front ? P(chest.x + (far ? 14 : -4), chest.y + 24) : P(hip.x + (far ? 12 : -8), hip.y + 18);
    const rest = front
      ? paw(far ? 70 : 46, far ? 62 : 40, far ? 0.75 : 0.25)
      : paw(far ? -58 : -84, far ? 6 : -10, far ? 0.5 : 0);
    const foot = front && !far && p.paw ? mix(rest, p.paw, p.pawReach) : rest;
    const ankle = P(foot.x - 3, foot.y - 15);
    const reach = Math.hypot(ankle.x - top.x, ankle.y - top.y);
    const bone = front ? 33 : 35;
    const k = joint(top, ankle, Math.max(bone, reach / 2 + 0.2), Math.max(bone, reach / 2 + 0.2), front ? 1 : -1);
    const fill = far ? coat.shade : coat.base;
    return {
      shapes: [
        { d: limb(top, k, ankle), stroke: fill, width: front ? 25 : 27 },
        { d: ellipsePath(foot.x + 5, foot.y - 10, 19, 11.5), fill: markings.socks ?? markings.toes ?? fill },
      ],
      sock: markings.socks
        ? path(limbEnd(top, k, ankle, 0.4), `stroke="${markings.socks}" stroke-width="${front ? 25 : 27}" fill="none"`) +
          ellipse(ankle.x, ankle.y, front ? 12.5 : 13.5, front ? 12.5 : 13.5, `fill="${markings.socks}"`) +
          ellipse(foot.x + 5, foot.y - 10, 19, 11.5, `fill="${markings.socks}"`)
        : '',
      shade: far && markings.socks
        ? group(path(limbEnd(top, k, ankle, 0.4), `stroke="${coat.shade}" stroke-width="${front ? 25 : 27}" fill="none"`) +
          ellipse(ankle.x, ankle.y, front ? 12.5 : 13.5, front ? 12.5 : 13.5, `fill="${coat.shade}"`) +
          ellipse(foot.x + 5, foot.y - 10, 19, 11.5, `fill="${coat.shade}"`), '', 'opacity=".26"')
        : '',
      bands: fine ? [0.22, 0.45, 0.68, 0.9].map((s) => {
        const [a, b, u] = s < 0.5 ? [top, k, s * 2] : [k, ankle, s * 2 - 1];
        const c = mix(a, b, u);
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const v = P((-(b.y - a.y) / len) * 11, ((b.x - a.x) / len) * 11);
        if (!front && (s < 0.4 || p.sit > 0.98)) return '';
        return stroke(`M${n(c.x - v.x)} ${n(c.y - v.y)}Q${n(c.x + 2)} ${n(c.y + 5)} ${n(c.x + v.x * 0.75)} ${n(c.y + v.y * 0.75)}`, coat.stripes, 4.6, `opacity="${n((far ? 0.6 : 0.9) * (front ? 1 : 1 - p.sit))}"`);
      }).join('') : '',
      toes: stroke(`M${n(foot.x + 11)} ${n(foot.y - 9)}v5M${n(foot.x + 18)} ${n(foot.y - 10)}v4`, INK, 2.4, 'opacity=".7"'),
    };
  };
  const drawLeg = (l) => inked(l.shapes, 5) + l.sock + l.shade + l.bands + l.toes;

  const tp = tailPoints(p, hip, tail);
  const tw = 21 * (tail.thickness ?? 1);
  const tailLine = (from, to, color, cap = 'round') =>
    path(curve(tp.slice(from, to)), `fill="none" stroke="${color}" stroke-width="${n(tw)}" stroke-linecap="${cap}" stroke-linejoin="round"`);
  const tailArt = inked([{ d: curve(tp), stroke: coat.base, width: tw }], 5) +
    (coat.stripes ? (fine ? [2, 4, 6, 8] : [3, 5, 7]).map((i) => {
      const m = mix(tp[i], tp[i + 1], 0.45);
      return path(`M${n(tp[i].x)} ${n(tp[i].y)}L${n(m.x)} ${n(m.y)}`, `stroke="${coat.stripes}" stroke-width="${n(tw)}"`);
    }).join('') : '') +
    (markings.tailTip ? tailLine(10, 13, markings.tailTip) : '');

  // Lying down, only the front paws show.
  const lying = p.loaf > 0.6;
  const tucked = [30, 4].map((dx, i) => {
    const [x, y] = [chest.x + dx, -12];
    const fill = markings.socks ?? markings.toes ?? coat.base;
    return inked([{ d: ellipsePath(x, y, 22, 12), fill }], 5) +
      (i === 0 ? ellipse(x, y, 22, 12, `fill="${coat.shade}" opacity=".26"`) : '') +
      stroke(`M${n(x + 8)} ${n(y)}v5M${n(x + 15)} ${n(y - 1)}v4`, INK, 2.4, 'opacity=".7"');
  }).join('');
  const nothing = { shapes: [], sock: '', bands: '', toes: '' };
  const near = lying ? { hind: nothing, front: nothing } : { hind: leg('hind', false), front: leg('front', false) };
  const thigh = P(hip.x + lerp(-4, 6, p.sit), hip.y + lerp(14, 10, p.loaf));
  const neck = { d: `M${n(chest.x + 4)} ${n(chest.y - 6)}L${n(head.x - 8)} ${n(head.y + 14)}`, stroke: coat.base, width: 64 };

  const clip = `${id}-body`;
  const stripe = (s, len, lean, thick = 0.1) => {
    const [a, b, c] = [body.on(s, 1.15), body.on(s + lean, 0.55), body.on(s + lean * 0.4, 1 - len)];
    const [a2, b2] = [body.on(s + thick, 1.15), body.on(s + lean + thick * 0.55, 0.5)];
    return path(`M${n(a.x)} ${n(a.y)}Q${n(b.x)} ${n(b.y)} ${n(c.x)} ${n(c.y)}Q${n(b2.x)} ${n(b2.y)} ${n(a2.x)} ${n(a2.y)}Z`, `fill="${coat.stripes}"`);
  };
  const belly = body.on(0.45, -1.05);
  const back = body.on(0.42, 0.98);
  const lean = (Math.atan2(chest.y - hip.y, chest.x - hip.x) * 180) / Math.PI;
  const under = P(head.x - 12, head.y + 44); // the head shades the shoulder
  const hairs = Array.from({ length: 16 }, (_, i) => {
    const q = body.on(-0.25 + hash(i, 61) * 1.3, -0.7 + hash(i, 62) * 1.4);
    return `M${n(q.x)} ${n(q.y)}q-7 1 -12 ${n(4 + hash(i, 63) * 4)}`;
  }).join('');
  const bodyMarks = group(
    ellipse(belly.x, belly.y, 78, 24, `fill="${coat.shade}" opacity=".45"`) +
    group(ellipse(0, 0, 84, 15, 'fill="#fff4d8" opacity=".2"'), `translate(${n(back.x)} ${n(back.y)}) rotate(${n(lean)})`) +
    (markings.patches ?? []).map((m) => {
      const c = body.on(m.at, m.height ?? 0.5);
      const [a, b] = [m.width ?? 20, m.length ?? 26];
      return group(path(curve([P(-a, -b * 0.3), P(-a * 0.3, -b), P(a * 0.8, -b * 0.7), P(a, b * 0.1), P(a * 0.35, b), P(-a * 0.6, b * 0.6)], true), `fill="${m.color}" opacity="${m.opacity ?? 0.85}"`), `translate(${n(c.x)} ${n(c.y)}) rotate(${n(lean + (m.turn ?? 12))})`);
    }).join('') +
    (fine ? group([-0.14, 0.05, 0.19, 0.37, 0.53, 0.7, 0.86].map((s, i) => stripe(s, [1.25, 0.8, 1.45, 1, 1.5, 0.85, 1.3][i], [-0.09, -0.03, -0.1, -0.05, -0.02, -0.08, -0.04][i], [0.07, 0.05, 0.075, 0.05, 0.07, 0.05, 0.07][i])).join(''), '', 'opacity=".72"') : coat.stripes ? stripe(0.02, 0.95, -0.05) + stripe(0.26, 1.15, -0.04) + stripe(0.5, 1.05, -0.03) + stripe(0.74, 0.9, -0.02) : '') +
    stroke(hairs, coat.shade, 2.6, 'opacity=".5"') + ellipse(under.x, under.y, 50, 24, `fill="${coat.shade}" opacity=".42"`),
    '', `clip-path="url(#${clip})"`);
  // Dark necklaces across the chest of a tabby.
  const necklace = fine && p.loaf < 0.6 ? group([-20, 0, 19].map((dy, i) => {
    const [x, y] = [chest.x + lerp(20, 16, p.sit), chest.y + dy];
    return stroke(`M${n(x - 12 + i * 3)} ${n(y - 7)}Q${n(x + 6)} ${n(y + 7)} ${n(x + 25)} ${n(y - 1)}`, coat.stripes, 4.8);
  }).join(''), '', `clip-path="url(#${clip})" opacity="${n(0.85 * (1 - p.loaf / 0.6))}"`) : '';
  const bib = markings.bib
    ? path(curve([
        P(head.x - 4, head.y + 34), P(head.x + 18, head.y + 40), P(chest.x + 36, chest.y - 4), P(chest.x + 33, chest.y + 22),
        P(chest.x + 15, chest.y + 36), P(chest.x + 6, chest.y + 12), P(chest.x + 10, chest.y - 16),
      ], true), `fill="${markings.bib}"`)
    : '';

  const art =
    tailArt +
    (lying ? '' : drawLeg(leg('hind', true)) + drawLeg(leg('front', true))) +
    inked([
      { d: body.d, fill: coat.base }, neck,
      { d: ellipsePath(thigh.x, thigh.y, 38, lerp(lerp(38, 36, p.sit), 30, p.loaf)), fill: coat.base },
      ...near.hind.shapes, ...near.front.shapes,
    ], 5) +
    `<clipPath id="${clip}"><path d="${body.d}"/></clipPath>` + bodyMarks + bib + necklace +
    near.hind.sock + near.front.sock + near.hind.bands + near.front.bands + near.hind.toes + near.front.toes +
    stroke(`M${n(thigh.x + 22)} ${n(thigh.y - 26)}Q${n(thigh.x + 44)} ${n(thigh.y - 2)} ${n(thigh.x + 29)} ${n(thigh.y + 22)}`, INK, 3.4, 'opacity=".6"') +
    (lying ? tucked : '');
  const face = (depth) => group(headArt({ ...p, lookX: p.lookX * Math.min(1, Math.abs(p.facing)) }, look, id), `translate(${n(head.x * depth)} ${n(head.y)}) rotate(${n(p.headTilt)}) scale(${look.headScale ?? 1})`);

  const air = Math.sin(clamp(p.leap) * Math.PI);
  const pitch = -22 * Math.cos(clamp(p.leap) * Math.PI) * Math.min(1, air * 1.6);
  const wide = 1 + air * 0.07 + p.squash * 0.08;
  const tall = 1 - air * 0.04 - p.squash * 0.13;
  const moved = air || p.squash ? `rotate(${n(pitch)} 0 -80) scale(${wide.toFixed(4)} ${tall.toFixed(4)})` : '';
  // Halfway round, the body is seen from the end while the head keeps its size.
  const side = p.facing < 0 ? -1 : 1;
  const depth = lerp(0.42, 1, Math.abs(p.facing));
  return group(group(art, `scale(${depth.toFixed(4)} 1)`) + face(depth), `translate(${n(p.x)} ${n(p.y)}) scale(${(p.scale * side).toFixed(4)} ${n(p.scale)}) ${moved}`);
}

/** Fast asleep, curled into a ball about 260 units wide, tail wrapped around the front. */
export function drawCurledCat({ x, y, scale = 1, facing = 1, breath = 0, time = null }, look, id = 'cat') {
  const { coat, markings = {} } = look;
  const top = -128 - breath * 3;
  const d = curve([P(-128, -46), P(-104, -98), P(-40, top), P(36, top + 4), P(102, -92), P(126, -44), P(96, -6), P(0, 0), P(-96, -6)], true);
  const fine = coat.pattern === 'fine';
  const stripes = coat.stripes ? (fine ? [-98, -70, -42, -14, 14, 42] : [-84, -44, -4, 36]).map((sx, i) =>
    path(`M${sx - 5} -150L${sx + 7} -150Q${n(sx * 0.95 + 14)} -92 ${n(sx * 0.8 + 4)} ${i % 2 ? -62 : -46}Q${n(sx * 0.95 - 2)} -92 ${sx - 5} -150Z`, `fill="${coat.stripes}"`)).join('') : '';
  const patches = (markings.patches ?? []).map((m) => ellipse(lerp(-96, 84, m.at), lerp(-60, -112, m.height ?? 0.5), (m.width ?? 20) * 1.3, m.length ?? 26, `fill="${m.color}" opacity="${m.opacity ?? 0.85}"`, 14)).join('');
  const tail = [P(-120, -52), P(-122, -26), P(-88, -10), P(-40, -5), P(8, -7), P(44, -13)];
  const tw = 25 * (look.tail?.thickness ?? 1);
  const ring = (cx, cy) => stroke(`M${cx - 2} ${n(cy - tw / 2 + 3)}L${cx + 2} ${n(cy + tw / 2 - 3)}`, coat.stripes, 6.5);
  const paw = inked([{ d: ellipsePath(110, -11, 24, 12), fill: markings.socks ?? markings.toes ?? coat.base }], 5) + stroke('M118 -12v5M125 -13v4', INK, 2.4, 'opacity=".7"');
  const pose = catPose({ lid: 1, lookX: 0.15, ears: 0.15, time });
  return group(
    inked([{ d, fill: coat.base }], 5) + `<clipPath id="${id}-curl"><path d="${d}"/></clipPath>` +
    group(ellipse(0, -8, 120, 34, `fill="${coat.shade}" opacity=".4"`) + patches + group(stripes, '', fine ? 'opacity=".72"' : ''), '', `clip-path="url(#${id}-curl)"`) +
    stroke('M-84 -34Q-78 -78 -36 -80Q0 -78 6 -46', INK, 3.4, 'opacity=".5"') +
    inked([{ d: curve(tail), stroke: coat.base, width: tw }], 5) +
    (coat.stripes ? ring(-82, -9) + ring(-56, -6) + ring(-30, -5) : '') +
    (markings.tailTip ? path(curve(tail.slice(4)), `fill="none" stroke="${markings.tailTip}" stroke-width="${n(tw)}" stroke-linecap="round"`) : '') + paw +
    group(headArt(pose, look, id), `translate(66 ${n(-55 - breath * 1.6)}) rotate(13) scale(${look.headScale ?? 1})`),
    `translate(${n(x)} ${n(y)}) scale(${n(scale * facing)} ${n(scale)})`);
}
