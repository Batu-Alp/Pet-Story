// Two crimes: scratching the sofa, then emptying the sewing basket.
import { blink, clamp, cruise, hash, lerp, pulse, smooth } from '../math.js';
import { INK, P, box, curve, ellipse, ellipsePath, group, n, path, stroke, wobble } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, curtains, pictures, plant, room, rug, shelf, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { drawCat } from '../characters/cat.js';
import { burst, cozy, landing, shadow, turnRound } from './shared.js';

export const beats = ['proud', 'scratch', 'thread'];
const SOFA = 520;
const ARM = P(838, 690);
const BASKET = 1440;
const Y = FLOOR + 14;
const COLOR = '#c98a7a';

export const prepare = () => ({
  room: room({ wall: '#bfc9b8', time: 'day', seed: 13 }) + windowView(920, 120, 400, 300, 'day') + windowFrame(920, 120, 400, 300) + curtains(920, 120, 400, 300, '#7d6a94') +
    pictures(330, 180) + shelf(1480, 330) + rug(1130, 962, 640, 56, '#7c8fb0') + plant(1850) + sofa(SOFA, COLOR) + sofaArms(SOFA, COLOR),
});

const STROKES = 6;
function scratching(t, b) {
  const from = b.scratch.start - 0.2;
  const to = b.thread.start - 0.7;
  const p = clamp((t - from) / (to - from));
  return { p, on: pulse(t, from - 0.35, from, to, to + 0.25), swipe: (p * STROKES) % 1 };
}

const damage = (p) => Array.from({ length: STROKES }, (_, i) => {
  const q = clamp(p * STROKES - i);
  return [0, 1, 2].map((k) => {
    const x = ARM.x - 12 + k * 13 - i * 3;
    const y = ARM.y - 50 + (i % 3) * 26;
    return q > 0.2 ? stroke(`M${x} ${y}q-5 ${n(24 * q)} 2 ${n(52 * q)}`, '#fbeccd', 6) + stroke(`M${x} ${y}q-5 ${n(24 * q)} 2 ${n(52 * q)}`, INK, 2, 'opacity=".55"') : '';
  }).join('');
}).join('');

const fluff = (t, b) => Array.from({ length: 12 }, (_, i) => {
  const age = t - (b.scratch.start + i * 0.32);
  if (age <= 0 || age > 2.6 || t > b.thread.start + 1) return '';
  const x = ARM.x + 8 + age * (hash(i, 4) - 0.35) * 70;
  const y = Math.min(Y - 4, ARM.y - 20 - age * 60 * hash(i, 5) + age * age * 48);
  return ellipse(x, y, 9 + hash(i, 6) * 5, 7, `fill="#fff6e2" stroke="${INK}" stroke-width="2.5" opacity="${n(1 - smooth(age, 1.9, 2.6))}"`);
}).join('');

const SPOOLS = [['#d0584a', 1660, 8, 0.05], ['#e0a83c', 1236, 40, 0.28], ['#4f8f8b', 1752, 48, 0.42], ['#7d6a94', 1352, 66, 0.6]];
const spool = (x, y, turn, color) => group(shape(box(-17, -20, 34, 40, 3, 1), color, 4) + stroke('M-14 -9L14 -13M-14 0L14 -4M-14 9L14 5', '#fff', 2.5, 'opacity=".35"') + shape(box(-22, -27, 44, 11, 4, 1), '#ecd0a0', 4) + shape(box(-22, 17, 44, 11, 5, 1), '#ecd0a0', 4), `translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(1.1)`);

const hitAt = (b) => Math.max(b.thread.at(0.42), b.thread.start + 1.45);

/** Spools hop out of the basket and roll away; each thread is as long as the way its spool has come. */
function threads(t, b) {
  const hit = hitAt(b);
  let lines = '';
  let rolls = '';
  SPOOLS.forEach(([color, to, dy, late], i) => {
    const p = clamp((t - hit - late) / 1.7);
    const e = 1 - (1 - p) ** 2.4;
    const at = (q) => {
      const hop = clamp(q / 0.3);
      return P(lerp(BASKET, to, q), lerp(Y - 88, Y + dy - 24, hop) - Math.sin(hop * Math.PI) * 74);
    };
    const now = at(e);
    if (p > 0) {
      const pts = Array.from({ length: 15 }, (_, k) => {
        const q = (e * k) / 14;
        const a = at(q);
        const loose = Math.sin(k * 1.9 + i * 2) * 44 * smooth(q, 0.3, 0.5) * (1 - k / 14);
        return P(a.x + loose, Math.min(a.y + 18 * smooth(q, 0.25, 0.4) + Math.cos(k * 1.9 + i) * 17 * smooth(q, 0.3, 0.5), 1010));
      });
      lines += stroke(curve(pts), color, 5);
    }
    rolls += spool(p > 0 ? now.x : BASKET - 36 + i * 24, p > 0 ? now.y : Y - 92 - (i % 2) * 14, e * (to - BASKET) * 2.3 + (p > 0 ? 0 : -14 + i * 9), color);
  });
  return { lines, rolls };
}

const basket = (tilt) => group(shape(wobble([P(-88, -86), P(88, -86), P(70, 0), P(-70, 0)], 5, 2), '#b9834f', 5) + stroke('M-80 -58H80M-76 -32H76M-50 -82L-42 -4M-18 -84L-14 -3M18 -84L14 -3M50 -82L42 -4', INK, 3, 'opacity=".35"') + shape(box(-94, -98, 188, 20, 6, 2), '#cf9d66', 5), `translate(${BASKET} ${Y}) rotate(${n(tilt)} -60 0)`);

function draw({ t, duration, beat: b, cast, still }) {
  const s = scratching(t, b);
  const hit = hitAt(b);
  const go = [b.thread.start - 0.45, hit - 0.9];
  const moved = cruise(t, ...go, 0.2) * 284;
  const turned = t > go[0] - 0.05;
  const wiggle = pulse(t, hit - 0.95, hit - 0.8, hit - 0.45, hit - 0.35);
  const swat = pulse(t, hit - 0.35, hit - 0.05, hit + 0.12, hit + 0.45);
  const proud = pulse(t, b.proud.at(0.3), b.proud.at(0.45), b.proud.at(0.85), b.proud.end);
  const done = smooth(t, hit + 1, hit + 1.6);
  const up = s.swipe < 0.45 ? smooth(s.swipe, 0, 0.45) : 1 - smooth(s.swipe, 0.45, 1);
  const cat = {
    time: t,
    x: 1016 + moved + wiggle * Math.sin(t * 26) * 4, y: Y + 4, scale: 1.05, facing: turnRound(t, go[0] - 0.25, -1, 1), squash: landing(t, hit) * 0.35 + wiggle * 0.3, travel: moved / 1.05, walk: pulse(t, go[0], go[0] + 0.12, go[1] - 0.3, go[1]),
    sit: Math.max(1 - smooth(t, go[0] - 0.3, go[0]), smooth(t, go[1] - 0.1, go[1] + 0.2)), breath: Math.sin(t * 2.4),
    paw: turned ? P(104, -96 + swat * 20) : P(142, lerp(-104, -172, up)), pawReach: Math.max(s.on, swat),
    lookX: turned ? lerp(lerp(0.8, 0.95, smooth(t, hit, hit + 0.3)), 0.05, done) : lerp(0.05, 0.8, s.on), lookY: s.on * -0.35 + swat * 0.4, headTilt: proud * 9 + done * 8 + s.on * Math.sin(s.p * STROKES * Math.PI * 2) * 3,
    headX: s.on * -10, lid: Math.max(blink(t, 12), proud * 0.42), pupil: lerp(0.65, 1, Math.max(s.on, swat)), ears: s.on * 0.35 + proud * 0.25, happy: pulse(t, hit + 1.5, hit + 1.8, duration + 1, duration + 2),
    tailUp: lerp(0.15, 0.6, pulse(t, go[0], go[0] + 0.3, go[1], go[1] + 0.3)), tailCurl: 0.6, tailWave: t * lerp(4.4, 3, done), tailSwing: 0.5,
  };
  const { lines, rolls } = threads(t, b);
  const first = smooth(t, b.proud.at(0.7), b.scratch.at(0.3));
  const near = smooth(t, go[0], hit + 0.4);
  return {
    camera: { x: lerp(lerp(960, 900, first), 1390, near), y: lerp(lerp(620, 690, first), 700, near), zoom: lerp(lerp(1.3, 1.6, first), 1.42, near) + 0.03 * smooth(t, hit, duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'marks', depth: 1, svg: damage(s.p) },
      { id: 'actors', depth: 1, svg: shadow(BASKET, Y + 6, 110) + shadow(cat.x + 6, Y + 4, 118) + lines + basket(swat * 11) + rolls + fluff(t, b) + drawCat(cat, cast.pet, 'pet') + burst(t, hit, P(BASKET, Y - 120), [-140, -115, -90, -65, -40], 40, 0.45) },
    ],
  };
}

export const render = cozy(draw, { sun: [920, 120, 400, 300], near: 'right' });

export const sounds = ({ beat: b }) => {
  const from = b.scratch.start - 0.2;
  const step = (b.thread.start - 0.7 - from) / STROKES;
  return [
    { name: 'meow', at: b.proud.at(0.4), gain: 0.22 }, ...Array.from({ length: STROKES }, (_, i) => ({ name: 'slide', at: from + step * (i + 0.4), gain: 0.5 })),
    { name: 'thud', at: hitAt(b), gain: 0.5 }, { name: 'slide', at: hitAt(b) + 0.5, gain: 0.3 },
  ];
};
