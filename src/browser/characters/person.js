// Person in a coat, hat and scarf, or indoors in a sweater. Set look.hairStyle to "short"
// for short hair and look.zip to a colour for a zipped top. Faces right, stands on y = 0, about 600 units tall.
import { TAU, clamp, lerp, mix, rad, smooth } from '../math.js';
import { INK, P, curve, ellipse, ellipsePath, group, inked, joint, limb, n, path, stroke } from '../draw.js';

export const PERSON_STRIDE = 270;

export const personPose = (pose = {}) => ({
  x: 0, y: 0, scale: 1, facing: 1,
  travel: 0, walk: 0,
  crouch: 0,
  seat: 0,          // sitting on something about 170 units high
  indoor: false,    // no hat, scarf or coat
  lean: 0,
  breath: 0,
  hand: null,       // world position the near hand reaches for
  farHand: null,
  reach: 0,         // 0 arm hangs, 1 hand on target
  headTilt: 0, lookX: 0.6, lookY: 0,
  lid: 0, smile: 0.4,
  scarfWave: 0,
  ...pose,
});

function step(travel, offset, amount) {
  const c = (((travel / PERSON_STRIDE + offset) % 1) + 1) % 1;
  const stance = 0.6;
  const reach = PERSON_STRIDE * stance;
  if (c < stance) return { x: (0.5 - c / stance) * reach * amount, y: 0, roll: 0 };
  const s = (c - stance) / (1 - stance);
  return {
    x: lerp(-0.5, 0.5, smooth(s, 0, 1)) * reach * amount,
    y: -Math.sin(s * Math.PI) * 34 * amount,
    roll: Math.sin(s * Math.PI) * 16 * amount,
  };
}

function headArt(p, look) {
  const lx = p.lookX * 15;
  const ly = p.lookY * 9;
  const eye = (side) => {
    const x = lx + side * 21 + 3;
    const y = 4 + ly;
    return p.lid > 0.75
      ? stroke(`M${n(x - 7)} ${n(y)}Q${n(x)} ${n(y + 6)} ${n(x + 7)} ${n(y)}`, INK, 4)
      : ellipse(x, y, 5.6, 7.6 * (1 - p.lid), `fill="${INK}"`) + ellipse(x + 1.8, y - 2.6, 1.9, 2.1 * (1 - p.lid), 'fill="#fff"');
  };
  const face = curve([P(0, -56), P(40, -42), P(57, -4), P(47, 34), P(14, 56), P(-24, 50), P(-52, 22), P(-56, -10), P(-40, -42)], true);
  const short = look.hairStyle === 'short';
  const hairBack = short ? curve([P(-4, -66), P(-46, -52), P(-65, -10), P(-60, 22), P(-46, 38), P(-34, 22), P(-20, -20), P(20, -44)], true) : curve([P(-8, -62), P(-56, -44), P(-72, 0), P(-74, 46), P(-52, 66), P(-22, 60), P(-10, 20), P(20, -40)], true);
  const fringe = short ? curve([P(-60, -4), P(-54, -38), P(-10, -54), P(38, -46), P(54, -26), P(30, -31), P(6, -27), P(-16, -32), P(-36, -16), P(-42, 4), P(-50, 20), P(-60, 14)], true, 0.9) : curve([P(-60, 2), P(-54, -36), P(-10, -52), P(38, -44), P(55, -18), P(32, -24), P(6, -20), P(-14, -26), P(-34, -8), P(-42, 26), P(-60, 34)], true, 0.9);
  const hairTop = short ? curve([P(-64, 2), P(-66, -34), P(-42, -68), P(0, -82), P(46, -72), P(66, -44), P(58, -24), P(36, -36), P(4, -34), P(-28, -34), P(-48, -10)], true) : curve([P(-66, 14), P(-66, -30), P(-40, -66), P(4, -76), P(44, -60), P(62, -22), P(40, -34), P(6, -34), P(-24, -26), P(-46, 4)], true);
  const hat = curve([P(-62, -28), P(-58, -70), P(-14, -98), P(36, -86), P(58, -50), P(58, -28)], false);
  const brim = curve([P(-66, -30), P(-30, -44), P(20, -46), P(62, -34), P(60, -18), P(18, -28), P(-28, -26), P(-62, -12)], true);
  const mouth = p.smile;
  const dressed = p.indoor
    ? (short ? inked([{ d: ellipsePath(-44, 10, 9, 13), fill: look.skin }], 4) : inked([{ d: ellipsePath(-34, -78, 27, 25), fill: look.hair }], 4.5)) + path(hairTop, `fill="${look.hair}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`) +
      stroke('M-40 -50Q-10 -66 22 -58M-50 -34Q-30 -52 -8 -54', '#fff', 4, 'opacity=".13"')
    : inked([{ d: ellipsePath(-6, -101, 18, 17), fill: look.scarf }], 4.5) +
      inked([{ d: `${hat}Z`, fill: look.hat }], 4.5) +
      [-34, -6, 24].map((x) => stroke(`M${x} -48Q${n(x * 0.9 - 2)} -72 ${n(x * 0.5 - 4)} -88`, '#000', 4, 'opacity=".12"')).join('') +
      inked([{ d: brim, fill: look.hat }], 4.5) + path(brim, 'fill="#fff" opacity=".14"');
  return inked([{ d: hairBack, fill: look.hair }], 4.5) +
    inked([{ d: face, fill: look.skin }], 4.5) +
    ellipse(lx - 26, 22 + ly * 0.6, 10, 6.5, 'fill="#e5705f" opacity=".42"') + ellipse(lx + 33, 22 + ly * 0.6, 8.5, 6.5, 'fill="#e5705f" opacity=".42"') +
    path(fringe, `fill="${look.hair}"`) +
    eye(-1) + eye(1) +
    stroke(`M${n(lx - 26)} ${n(-13 + ly)}q8 -5 15 -1M${n(lx + 18)} ${n(-14 + ly)}q7 -4 13 1`, look.hair, 3.6) +
    stroke(`M${n(lx + 6)} ${n(12 + ly)}q6 4 1 8`, '#c98262', 3.4) +
    stroke(`M${n(lx - 9)} ${n(29 + ly * 0.7)}Q${n(lx + 5)} ${n(31 + mouth * 13 + ly * 0.7)} ${n(lx + 18)} ${n(28 + ly * 0.7)}`, INK, 3.8) + dressed;
}

/** Returns the body and the near arm apart, so a pet can stand between them. */
export function drawPerson(pose, look) {
  const p = personPose(pose);
  const c = p.crouch;
  const s0 = p.seat;
  const cloth = p.indoor ? look.sweater ?? look.coat : look.coat;
  const bob = Math.abs(Math.sin((p.travel / PERSON_STRIDE) * TAU)) * 7 * p.walk;
  const hip = P(lerp(0, -46, c), lerp(lerp(-243, -118, c), -186, s0) - bob);
  const lean = rad(p.lean + c * 21 - s0 * 5);
  const torso = lerp(172, 158, c);
  const chest = P(hip.x + Math.sin(lean) * torso, hip.y - Math.cos(lean) * torso - p.breath * 1.2);
  const neck = P(chest.x + Math.sin(lean) * 34 + c * 6, chest.y - Math.cos(lean) * 34);
  const head = P(neck.x + 8 + c * 12, neck.y - 65);

  const leg = (far) => {
    const s = step(p.travel, far ? 0.5 : 0, p.walk);
    const rest = far ? 14 : -12;
    const foot = P(lerp(lerp(rest + s.x, far ? 66 : -128, c), far ? 128 : 100, s0), s.y);
    const kneeling = far ? 0 : c;
    // The kneeling foot stands on its toes, heel lifted.
    const ankle = P(foot.x + lerp(-4, 32, kneeling), foot.y - lerp(30, 48, kneeling));
    const start = P(hip.x + (far ? 10 : -6), hip.y + 6);
    const k = joint(start, ankle, 108, 104, -1);
    const boot = p.indoor
      ? curve([P(-24, -26), P(10, -30), P(46, -20), P(48, 0), P(-24, 0)], true, 0.7)
      : curve([P(-22, -44), P(18, -46), P(22, -24), P(46, -16), P(47, 0), P(-22, 0)], true, 0.7);
    const shoe = p.indoor ? look.slippers ?? look.hat : look.boots;
    return inked([{ d: limb(start, k, ankle), stroke: look.trousers, width: 46 }], 5) +
      (far ? stroke(limb(start, k, ankle), '#000', 46, 'opacity=".16"') : '') +
      group(inked([{ d: boot, fill: shoe }], 5) + stroke('M-20 -5L44 -5', INK, 3, 'opacity=".5"') +
        (far ? path(boot, 'fill="#000" opacity=".14"') : ''),
      `translate(${n(foot.x)} ${n(foot.y)}) rotate(${n(s.roll)} -10 -10) rotate(${n(kneeling * 45)} 40 0)`);
  };

  const toLocal = (w) => P((w.x - p.x) / (p.scale * p.facing), (w.y - p.y) / p.scale);
  const arm = (far) => {
    const shoulder = P(chest.x + (far ? 20 : -8), chest.y + 14);
    const swing = Math.sin((p.travel / PERSON_STRIDE) * TAU) * 34 * p.walk * (far ? -1 : 1);
    const hang = P(shoulder.x + swing + lerp(10, 76, c), shoulder.y + lerp(176, 118, c) - Math.abs(swing) * 0.12);
    const goal = far ? p.farHand : p.hand;
    const target = goal ? toLocal(goal) : null;
    const hand = target ? mix(hang, target, p.reach) : hang;
    // Keep the arm attached: the hand cannot leave its reach.
    const d = Math.hypot(hand.x - shoulder.x, hand.y - shoulder.y);
    const max = 186;
    const h = d > max ? mix(shoulder, hand, max / d) : hand;
    const k = joint(shoulder, h, 95, 95, 1);
    const cuff = mix(k, h, 0.82);
    const a = (Math.atan2(h.y - k.y, h.x - k.x) * 180) / Math.PI;
    const open = target ? p.reach : 0;
    const handArt = group(
      inked([
        { d: ellipsePath(6, 0, 17, 13), fill: look.skin },
        { d: `M8 -3L${n(lerp(20, 36, open))} ${n(lerp(3, -2, open))}`, stroke: look.skin, width: 10 },
        { d: `M8 5L${n(lerp(18, 33, open))} ${n(lerp(8, 8, open))}`, stroke: look.skin, width: 10 },
        { d: `M2 -8L${n(lerp(12, 18, open))} ${n(lerp(-11, -17, open))}`, stroke: look.skin, width: 9 },
      ], 4),
      `translate(${n(h.x)} ${n(h.y)}) rotate(${n(a)})`);
    return handArt +
      inked([{ d: limb(shoulder, k, cuff), stroke: cloth, width: 45 }], 5) +
      (far ? stroke(limb(shoulder, k, cuff), '#000', 45, 'opacity=".16"') : '') +
      stroke(`M${n(cuff.x + Math.sin(rad(a)) * 21)} ${n(cuff.y - Math.cos(rad(a)) * 21)}L${n(cuff.x - Math.sin(rad(a)) * 21)} ${n(cuff.y + Math.cos(rad(a)) * 21)}`, INK, 3, 'opacity=".45"');
  };

  // Coat: shoulders to hem; the hem spreads over the thighs when crouching.
  const side = (o, s, w) => P(o.x + Math.cos(lean) * w * s, o.y + Math.sin(lean) * w * s);
  const hemY = p.indoor ? lerp(20, 30, Math.max(c, s0)) : lerp(56, 34, c);
  const coat = curve([
    side(chest, -1, 50), P(chest.x + Math.sin(lean) * 26, chest.y - 26), side(chest, 1, 52),
    side(mix(chest, hip, 0.55), 1, 60),
    P(hip.x + lerp(p.indoor ? 62 : 72, 92, c), hip.y + hemY - lerp(0, 34, Math.max(c, s0))), P(hip.x, hip.y + hemY + 8), P(hip.x - lerp(p.indoor ? 60 : 70, 56, c), hip.y + hemY),
    side(mix(chest, hip, 0.55), -1, lerp(60, 55, c)),
  ], true);
  const front = curve([side(chest, 1, 22), side(mix(chest, hip, 0.5), 1, 30), P(hip.x + lerp(34, 48, c), hip.y + hemY - c * 6)]);
  const buttons = [0.3, 0.58, 0.86].map((s) => {
    const b = side(mix(chest, hip, s), 1, 44);
    return ellipse(b.x, b.y, 5.5, 5.5, `fill="${look.scarf}" stroke="${INK}" stroke-width="2.5"`);
  }).join('');

  const zipFrom = side(chest, 1, 24);
  const zip = p.indoor && look.zip
    ? stroke(`M${n(neck.x + 16)} ${n(neck.y + 28)}Q${n(zipFrom.x)} ${n(zipFrom.y)} ${n(side(mix(chest, hip, 0.5), 1, 32).x)} ${n(mix(chest, hip, 0.5).y)}T${n(hip.x + lerp(34, 50, c))} ${n(hip.y + hemY - c * 6 - s0 * 8)}`, look.zip, 5) + ellipse(neck.x + 17, neck.y + 40, 4.5, 8, `fill="${look.zip}" stroke="${INK}" stroke-width="2"`)
    : '';

  const sway = Math.sin(p.scarfWave) * 7;
  const scarfEnd = curve([P(neck.x - 30, neck.y + 6), P(neck.x - 48, neck.y + 46), P(neck.x - 50 + sway, neck.y + 100)]);
  const stripe = (t) => P(neck.x - 49 + sway * t, neck.y + 46 + 54 * t);
  const scarf =
    inked([{ d: scarfEnd, stroke: look.scarf, width: 28 }], 4.5) +
    [0.35, 0.75].map((t) => { const s = stripe(t); return stroke(`M${n(s.x - 13)} ${n(s.y)}h26`, look.hat, 6); }).join('') +
    inked([{ d: curve([P(neck.x - 46, neck.y - 8), P(neck.x, neck.y - 20), P(neck.x + 44, neck.y - 6), P(neck.x + 42, neck.y + 20), P(neck.x, neck.y + 30), P(neck.x - 46, neck.y + 20)], true), fill: look.scarf }], 4.5) +
    stroke(`M${n(neck.x - 30)} ${n(neck.y - 2)}q32 20 66 6`, INK, 3, 'opacity=".35"');

  const collar = inked([{ d: curve([P(neck.x - 34, neck.y + 2), P(neck.x, neck.y - 8), P(neck.x + 34, neck.y + 4), P(neck.x + 32, neck.y + 24), P(neck.x, neck.y + 32), P(neck.x - 34, neck.y + 22)], true), fill: cloth }], 4.5) +
    path(curve([P(neck.x - 34, neck.y + 2), P(neck.x, neck.y - 8), P(neck.x + 34, neck.y + 4), P(neck.x + 32, neck.y + 24), P(neck.x, neck.y + 32), P(neck.x - 34, neck.y + 22)], true), 'fill="#fff" opacity=".14"');

  const art = arm(true) + leg(true) + leg(false) +
    inked([{ d: coat, fill: cloth }], 5) +
    (p.indoor ? '' : stroke(front, INK, 3, 'opacity=".4"') + buttons) +
    group(headArt(p, look), `translate(${n(head.x)} ${n(head.y)}) rotate(${n(p.headTilt + c * 8)})`) +
    (p.indoor ? collar : scarf) + zip;
  const place = (part) => group(part, `translate(${n(p.x)} ${n(p.y)}) scale(${n(p.scale * p.facing)} ${n(p.scale)})`);
  return { body: place(art), arm: place(arm(false)) };
}
