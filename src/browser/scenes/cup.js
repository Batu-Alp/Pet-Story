// Funny habit: pushing a cup off the table while keeping eye contact.
import { blink, clamp, lerp, pulse, smooth } from '../math.js';
import { INK, P, box, curve, ellipse, ellipsePath, group, n, path, stroke } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, curtains, pictures, plant, room, rug, shelf, windowFrame, windowView } from '../backdrops/room.js';
import { drawCat } from '../characters/cat.js';
import { shadow } from './shared.js';

export const beats = ['look', 'push', 'crash'];
export const TOP = 610;
const CAT = 950;
const EDGE = 1190;
const FALL = 0.42;

export const table = () => shadow(860, FLOOR + 14, 400) +
  [500, 1140].map((x) => shape(box(x, TOP + 26, 38, FLOOR - TOP - 14, x, 1.5), '#8a5a43', 5)).join('') +
  shape(box(452, TOP + 22, 776, 46, 4, 1.5), '#9c674b', 5) + shape(box(424, TOP, 806, 28, 5, 1.5), '#b97b58', 5) + stroke(`M470 ${TOP + 12}h240M800 ${TOP + 14}h190`, '#fff', 4, 'opacity=".2"');

export const prepare = () => ({
  room: room({ wall: '#d9b8a4', time: 'day', seed: 4 }) + windowView(640, 110, 420, 300, 'day') + windowFrame(640, 110, 420, 300) + curtains(640, 110, 420, 300, '#5f908d') +
    pictures(180, 200) + shelf(1380, 330) + rug(960, 950, 640, 56, '#e0b060', '#fff3d6') + plant(1770) + table(),
});

const cup = (x, y, turn) => group(
  stroke('M28 -46q32 -4 30 18t-32 18', INK, 17) + stroke('M28 -46q32 -4 30 18t-32 18', '#5f908d', 8) +
  shape(curve([P(-32, -66), P(32, -66), P(29, -14), P(20, 0), P(-20, 0), P(-29, -14)], true, 0.5), '#74a5a0', 5) + path(ellipsePath(0, -66, 32, 8), `fill="#6b4637" stroke="${INK}" stroke-width="4.5"`) +
  path('M0 -20C-20 -34 -12 -50 0 -40C12 -50 20 -34 0 -20Z', 'fill="#fbeccd"'), `translate(${n(x)} ${n(y)}) rotate(${n(turn)} 0 -33)`);

function pieces(p) {
  if (p <= 0) return '';
  const fly = clamp(p / 0.45);
  const spill = smooth(p, 0, 0.5);
  const shards = [[-120, -18, 200, '#74a5a0'], [-62, 6, -140, '#74a5a0'], [18, 14, 90, '#fbeccd'], [74, -6, 260, '#74a5a0'], [138, 10, -200, '#5f908d']];
  return ellipse(1262, FLOOR + 24, 140 * spill, 17 * spill, 'fill="#6b4637" opacity=".75"') +
    shards.map(([dx, dy, turn, c], i) => group(path('M-22 8L-12 -14L10 -18L24 4L4 14Z', `fill="${c}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`),
      `translate(${n(1262 + dx * fly)} ${n(FLOOR + 14 + dy * fly - Math.sin(fly * Math.PI) * (70 + i * 14))}) rotate(${n(turn * fly)})`)).join('') +
    (p < 0.35 ? group([0, 1, 2, 3, 4].map((i) => stroke(`M${n(Math.cos(3.5 + i * 0.6) * 70)} ${n(Math.sin(3.5 + i * 0.6) * 50)}L${n(Math.cos(3.5 + i * 0.6) * 118)} ${n(Math.sin(3.5 + i * 0.6) * 88)}`, '#fff6e0', 9)).join(''), `translate(1262 ${FLOOR})`, `opacity="${n(1 - p / 0.35)}"`) : '');
}

/** Three nudges; the last one tips the cup over the edge exactly at the crash. */
const fallAt = (b) => b.crash.start - FALL;
function nudges(t, b) {
  const drop = fallAt(b);
  const start = b.push.start - 0.1;
  const step = (drop - start) / 3;
  let moved = 0;
  let paw = 0;
  for (let i = 0; i < 3; i++) {
    const at = start + step * i;
    moved += smooth(t, at + step * 0.45, at + step * 0.95) / 3;
    paw = Math.max(paw, pulse(t, at + step * 0.1, at + step * 0.45, at + step * 0.96, at + step * 1.3));
  }
  return { moved, paw };
}

export function render({ t, duration, beat: b, cast, still }) {
  const { moved, paw } = nudges(t, b);
  const x = lerp(1122, EDGE + 14, moved);
  const drop = clamp((t - fallAt(b)) / FALL);
  const hit = t - b.crash.start;
  const innocent = smooth(hit, 0.1, 0.5);
  const cupGlance = pulse(t, b.look.at(0.2), b.look.at(0.32), b.look.at(0.6), b.look.at(0.72));
  const start = pulse(hit, -0.02, 0.06, 0.16, 0.5);
  const cat = {
    time: t,
    x: CAT, y: TOP + 6, scale: 1.08, sit: 1, breath: Math.sin(t * 2.2),
    // Looks at the cup, then at us, and keeps looking while pushing.
    lookX: clamp(cupGlance * 1.0 - innocent * pulse(hit, 0.7, 0.9, 1.7, 2) * 1), lookY: cupGlance * 0.7 - innocent * pulse(hit, 0.7, 0.9, 1.7, 2) * 0.9,
    headTilt: cupGlance * 9 + innocent * 7 * pulse(hit, 2, 2.3, 9, 10), headY: -start * 10,
    paw: P((x - 34 - CAT) / 1.08, -46), pawReach: paw, ears: start * 0.7, pupil: lerp(0.62, 1, start),
    lid: Math.max(blink(t, 6, 4), pulse(t, b.push.start - 0.2, b.push.start + 0.1, b.crash.start - 0.3, b.crash.start - 0.1) * 0.38), happy: pulse(hit, 2.1, 2.3, 9, 10),
    tailUp: 0.1, tailCurl: 0.6, tailWave: t * 3, tailSwing: 0.4,
  };
  const near = smooth(t, b.look.at(0.5), b.push.at(0.6));
  const back = smooth(hit, -0.35, 0.15);
  const shake = hit > 0 ? Math.sin(hit * 60) * 7 * Math.exp(-hit * 7) : 0;
  const zoom = lerp(lerp(1.08, 1.42, near), 1.2, back);
  return {
    camera: { x: lerp(lerp(940, 960, near), 1010, back), y: lerp(lerp(560, 520, near), 640, back) + shake, zoom: zoom + 0.03 * smooth(t, b.crash.start, duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      {
        id: 'actors', depth: 1,
        svg: shadow(CAT + 10, TOP + 6, 96, 0.22) + (drop < 1 ? cup(x + drop * 58, TOP + 8 + drop * drop * (FLOOR - TOP + 6), smooth(t, fallAt(b) - 0.15, b.crash.start) * 128) : '') + drawCat(cat, cast.pet, 'pet') + pieces(hit),
      },
    ],
  };
}

export const sounds = ({ beat: b }) => {
  const start = b.push.start - 0.1;
  const step = (fallAt(b) - start) / 3;
  return [...[0, 1].map((i) => ({ name: 'slide', at: start + step * (i + 0.45), gain: 0.6 })), { name: 'crash', at: b.crash.start, gain: 0.85 }, { name: 'meow-short', at: b.crash.start + 1.9, gain: 0.38 }];
};
