// A four-legged body built from separately movable parts, shared by all pets. It faces right,
// stands on y = 0 and is about 230 units tall. Each kind of animal brings its own head, tail
// and build (see cat.js and dog.js); colours and markings come from story.json.
import { TAU, clamp, hash, lerp, mix, rad, smooth } from '../math.js';
import { INK, P, curve, ellipse, ellipsePath, group, inked, joint, limb, limbEnd, n, path, stroke } from '../draw.js';

export const STRIDE = 128;

export const petPose = (pose = {}) => ({
  x: 0, y: 0, scale: 1, facing: 1,
  travel: 0,        // distance walked, in the pet's units; drives the legs
  walk: 0,          // 0 standing, 1 walking
  sit: 0,
  crouch: 0,        // wary, low body
  loaf: 0,          // lying down, legs tucked in
  paw: null,        // point the near front paw reaches for, in the pet's units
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
  const c = (((travel / STRIDE + offset) % 1) + 1) % 1;
  const stance = 0.62;
  const reach = STRIDE * stance;
  if (c < stance) return P((0.5 - c / stance) * reach * amount, 0);
  const s = (c - stance) / (1 - stance);
  return P(lerp(-0.5, 0.5, smooth(s, 0, 1)) * reach * amount, -Math.sin(s * Math.PI) * 24 * amount);
}

/** Every few seconds one ear flicks twice. */
export function earFlick(t, side) {
  if (t === null) return 0;
  const i = Math.floor(t / 2.3);
  const at = i * 2.3 + 0.3 + hash(i, 51) * 1.4;
  if ((hash(i, 52) > 0.5 ? 1 : -1) !== side || t < at || t > at + 0.42) return 0;
  return Math.abs(Math.sin(((t - at) / 0.42) * TAU)) * 17;
}

function skeleton(p) {
  const bob = Math.sin((p.travel / STRIDE) * TAU * 2) * 2.5 * p.walk;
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

/** World position of a point given relative to the head centre. */
export function headPoint(pose, px = 0, py = 0, headScale = 1) {
  const [dx, dy] = [px * headScale, py * headScale];
  const p = petPose(pose);
  const { head } = skeleton(p);
  const a = rad(p.headTilt);
  return P(
    p.x + p.facing * p.scale * (head.x + dx * Math.cos(a) - dy * Math.sin(a)),
    p.y + p.scale * (head.y + dx * Math.sin(a) + dy * Math.cos(a)),
  );
}

function bodyPath(hip, chest, sit, breath, build) {
  const dx = chest.x - hip.x;
  const dy = chest.y - hip.y;
  const len = Math.hypot(dx, dy) || 1;
  const u = P(dx / len, dy / len);
  const v = P(u.y, -u.x); // points to the back (up)
  const rh = lerp(build.hip, build.hip + 7, sit);
  const rc = build.chest + breath * 1.2;
  const on = (c, a, b) => P(c.x + u.x * a + v.x * b, c.y + u.y * a + v.y * b);
  const mid = mix(hip, chest, 0.5);
  return {
    on: (s, h) => on(mix(hip, chest, s), 0, h * lerp(rh, rc, s)),
    d: curve([
      on(chest, rc, 0), on(chest, rc * 0.7, rc * 0.72), on(chest, 0, rc),
      on(mid, 0, 38), on(hip, 0, rh), on(hip, -rh * 0.72, rh * 0.7), on(hip, -rh, 0),
      on(hip, -rh * 0.7, -rh * 0.72), on(hip, 0, -rh), on(mid, 0, -build.belly - breath * 1.5),
      on(chest, 0, -rc), on(chest, rc * 0.72, -rc * 0.7),
    ], true),
  };
}

/** @param look  character settings from story.json  @param kind  { head, tail, build } of the animal */
export function drawAnimal(pose, look, id, kind) {
  const p = petPose(pose);
  const { coat, markings = {} } = look;
  const { build } = kind;
  const { hip, chest, head } = skeleton(p);
  const body = bodyPath(hip, chest, p.sit, p.breath, build);
  const w = p.walk;
  const fine = coat.stripes && coat.pattern === 'fine';

  // Walking order: hind, front, other hind, other front.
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
        { d: limb(top, k, ankle), stroke: fill, width: front ? build.leg : build.leg + 2 },
        { d: ellipsePath(foot.x + 5, foot.y - 10, build.paw, 11.5), fill: markings.socks ?? markings.toes ?? fill },
      ],
      sock: markings.socks
        ? path(limbEnd(top, k, ankle, 0.4), `stroke="${markings.socks}" stroke-width="${front ? build.leg : build.leg + 2}" fill="none"`) +
          ellipse(ankle.x, ankle.y, build.leg / 2 + (front ? 0 : 1), build.leg / 2 + (front ? 0 : 1), `fill="${markings.socks}"`) +
          ellipse(foot.x + 5, foot.y - 10, build.paw, 11.5, `fill="${markings.socks}"`)
        : '',
      shade: far && markings.socks
        ? group(path(limbEnd(top, k, ankle, 0.4), `stroke="${coat.shade}" stroke-width="${front ? build.leg : build.leg + 2}" fill="none"`) +
          ellipse(ankle.x, ankle.y, build.leg / 2 + (front ? 0 : 1), build.leg / 2 + (front ? 0 : 1), `fill="${coat.shade}"`) +
          ellipse(foot.x + 5, foot.y - 10, build.paw, 11.5, `fill="${coat.shade}"`), '', 'opacity=".26"')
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

  const tailArt = kind.tail(p, hip, look);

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
  const neck = { d: `M${n(chest.x + 4)} ${n(chest.y - 6)}L${n(head.x - 8)} ${n(head.y + 14)}`, stroke: coat.base, width: build.neck };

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
  // A dark back and a light underside, as many dogs have.
  const light = markings.belly ? path(curve([body.on(-0.5, -0.5), body.on(0.1, -0.42), body.on(0.6, -0.3), body.on(1.1, -0.1), body.on(1.6, 0.1), body.on(1.5, -1.5), body.on(0.5, -1.5), body.on(-0.5, -1.5)], true), `fill="${markings.belly}"`) : '';
  const saddle = markings.saddle ? path(curve([body.on(-0.75, 0.1), body.on(-0.3, -0.12), body.on(0.15, 0.12), body.on(0.55, -0.05), body.on(0.95, 0.2), body.on(1.2, 0.7), body.on(1, 1.6), body.on(-0.6, 1.6)], true), `fill="${markings.saddle}"`) : '';
  const bodyMarks = group(
    light + saddle +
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

  const collar = look.collar
    ? stroke(`M${n(head.x - 45)} ${n(head.y + 26)}Q${n(head.x - 12)} ${n(head.y + 72)} ${n(head.x + 34)} ${n(head.y + 44)}`, INK, 20) + stroke(`M${n(head.x - 45)} ${n(head.y + 26)}Q${n(head.x - 12)} ${n(head.y + 72)} ${n(head.x + 34)} ${n(head.y + 44)}`, look.collar, 12) +
      ellipse(head.x + 7, head.y + 69 + Math.abs(Math.sin((p.travel / STRIDE) * TAU)) * 3 * p.walk, 8.5, 9.5, `fill="#f0c75a" stroke="${INK}" stroke-width="3"`)
    : '';
  // Long fur hangs in locks from chest and belly.
  const locks = coat.fur === 'long' && !lying
    ? [{ d: `M${n(body.on(1.2, -0.6).x)} ${n(body.on(1.2, -0.6).y)}${[0.95, 0.74, 0.53, 0.32, 0.11, -0.1].map((at, i) => { const [a, b] = [body.on(at + 0.07, -1.34 + (i % 2) * 0.1), body.on(at, -0.95)]; return `L${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`; }).join('')}L${n(body.on(0.5, 0).x)} ${n(body.on(0.5, 0).y)}Z`, fill: markings.belly ?? coat.base }]
    : [];

  const art =
    tailArt +
    (lying ? '' : drawLeg(leg('hind', true)) + drawLeg(leg('front', true))) +
    inked([
      ...locks, { d: body.d, fill: coat.base }, neck,
      { d: ellipsePath(thigh.x, thigh.y, 38, lerp(lerp(38, 36, p.sit), 30, p.loaf)), fill: coat.base },
      ...near.hind.shapes, ...near.front.shapes,
    ], 5) +
    `<clipPath id="${clip}"><path d="${body.d}"/></clipPath>` + bodyMarks + bib + necklace + collar +
    near.hind.sock + near.front.sock + near.hind.bands + near.front.bands + near.hind.toes + near.front.toes +
    stroke(`M${n(thigh.x + 22)} ${n(thigh.y - 26)}Q${n(thigh.x + 44)} ${n(thigh.y - 2)} ${n(thigh.x + 29)} ${n(thigh.y + 22)}`, INK, 3.4, 'opacity=".6"') +
    (lying ? tucked : '');
  const face = (depth) => group(kind.head({ ...p, lookX: p.lookX * Math.min(1, Math.abs(p.facing)) }, look, id), `translate(${n(head.x * depth)} ${n(head.y)}) rotate(${n(p.headTilt)}) scale(${look.headScale ?? 1})`);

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
export function drawCurled({ x, y, scale = 1, facing = 1, breath = 0, time = null }, look, id, kind) {
  const { coat, markings = {} } = look;
  const top = -128 - breath * 3;
  const d = curve([P(-128, -46), P(-104, -98), P(-40, top), P(36, top + 4), P(102, -92), P(126, -44), P(96, -6), P(0, 0), P(-96, -6)], true);
  const fine = coat.pattern === 'fine';
  const stripes = coat.stripes ? (fine ? [-98, -70, -42, -14, 14, 42] : [-84, -44, -4, 36]).map((sx, i) =>
    path(`M${sx - 5} -150L${sx + 7} -150Q${n(sx * 0.95 + 14)} -92 ${n(sx * 0.8 + 4)} ${i % 2 ? -62 : -46}Q${n(sx * 0.95 - 2)} -92 ${sx - 5} -150Z`, `fill="${coat.stripes}"`)).join('') : '';
  const patches = (markings.patches ?? []).map((m) => ellipse(lerp(-96, 84, m.at), lerp(-60, -112, m.height ?? 0.5), (m.width ?? 20) * 1.3, m.length ?? 26, `fill="${m.color}" opacity="${m.opacity ?? 0.85}"`, 14)).join('');
  const tail = [P(-120, -52), P(-122, -26), P(-88, -10), P(-40, -5), P(8, -7), P(44, -13)];
  const tw = 25 * (look.tail?.thickness ?? 1);
  const stub = look.tail?.shape === 'short';
  const ring = (cx, cy) => stroke(`M${cx - 2} ${n(cy - tw / 2 + 3)}L${cx + 2} ${n(cy + tw / 2 - 3)}`, coat.stripes, 6.5);
  const paw = inked([{ d: ellipsePath(110, -11, 24, 12), fill: markings.socks ?? markings.toes ?? coat.base }], 5) + stroke('M118 -12v5M125 -13v4', INK, 2.4, 'opacity=".7"');
  const pose = petPose({ lid: 1, lookX: 0.15, ears: 0.15, time });
  return group(
    inked([{ d, fill: coat.base }], 5) + `<clipPath id="${id}-curl"><path d="${d}"/></clipPath>` +
    group(ellipse(0, -8, 120, 34, `fill="${coat.shade}" opacity=".4"`) + (markings.saddle ? ellipse(-22, -104, 92, 40, `fill="${markings.saddle}"`) : '') + (markings.belly ? ellipse(30, -6, 104, 30, `fill="${markings.belly}"`) : '') + patches + group(stripes, '', fine ? 'opacity=".72"' : ''), '', `clip-path="url(#${id}-curl)"`) +
    stroke('M-84 -34Q-78 -78 -36 -80Q0 -78 6 -46', INK, 3.4, 'opacity=".5"') +
    (stub ? '' : inked([{ d: curve(tail), stroke: coat.base, width: tw }], 5)) +
    (coat.stripes ? ring(-82, -9) + ring(-56, -6) + ring(-30, -5) : '') +
    (markings.tailTip && !stub ? path(curve(tail.slice(4)), `fill="none" stroke="${markings.tailTip}" stroke-width="${n(tw)}" stroke-linecap="round"`) : '') + paw +
    group(kind.head(pose, look, id), `translate(66 ${n(-55 - breath * 1.6)}) rotate(13) scale(${look.headScale ?? 1})`),
    `translate(${n(x)} ${n(y)}) scale(${n(scale * facing)} ${n(scale)})`);
}
