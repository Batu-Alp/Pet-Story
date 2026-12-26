// The person carries the pet home and opens the carrier.
import { TAU, blink, clamp, cruise, lerp, pulse, smooth } from '../math.js';
import { INK, P, box, curve, ellipse, group, n, path, stroke } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, curtains, door, pictures, plant, room, rug, shelf, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { drawCat } from '../characters/cat.js';
import { drawPerson } from '../characters/person.js';
import { shadow } from './shared.js';

export const beats = ['arrive', 'open', 'step'];
const Y = FLOOR + 12;
const STOP = 420;

export const prepare = () => ({
  room: room({ wall: '#dcc6a2' }) + door(60) + pictures(400, 170) + windowView(1010, 150, 400, 320) + windowFrame(1010, 150, 400, 320) + curtains(1010, 150, 400, 320) +
    shelf(1560, 330) + rug(1080, 944, 560, 58) + sofa(1500) + sofaArms(1500) + plant(1880),
});

const walkTimes = (b) => [Math.max(0.1, b.arrive.start - 1.1), b.arrive.at(0.75)];

function carrier(x, y, open, part) {
  if (part === 'back') return path(box(x - 146, y - 222, 292, 214, 3, 1), 'fill="#4a3a48"');
  const bars = (w) => Array.from({ length: 4 }, (_, i) => `M${n(x + 148 + w * (0.18 + i * 0.22))} ${y - 188}V${y - 34}`).join('');
  const w = lerp(8, 74, open);
  return shape(curve([P(x - 160, y - 4), P(x - 158, y - 196), P(x - 110, y - 236), P(x + 104, y - 236), P(x + 150, y - 204), P(x + 150, y - 4)], true, 0.45), '#5f908d', 5) +
    path(box(x - 156, y - 78, 304, 72, 4, 1.5), 'fill="#f4e2bd"') + stroke(`M${x - 158} ${y - 80}H${x + 150}`, INK, 4) + path(curve([P(x - 160, y - 4), P(x - 158, y - 196), P(x - 110, y - 236), P(x + 104, y - 236), P(x + 150, y - 204), P(x + 150, y - 4)], true, 0.45), `fill="none" stroke="${INK}" stroke-width="5"`) +
    [0, 1, 2].map((i) => stroke(`M${x - 96 + i * 62} ${y - 186}v62`, '#3d3140', 15)).join('') +
    stroke(`M${x - 44} ${y - 240}q4 -30 44 -30t44 30`, INK, 18) + stroke(`M${x - 44} ${y - 240}q4 -30 44 -30t44 30`, '#c8675a', 9) +
    path(`M${x + 148} ${y - 200}L${n(x + 148 + w)} ${n(y - 200 + open * 12)}V${n(y - 22 + open * 10)}L${x + 148} ${y - 26}Z`, `fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"`) + (open > 0.1 ? stroke(bars(w), INK, 4) : '');
}

export function render({ t, duration, beat: b, cast, still }) {
  const [from, to] = walkTimes(b);
  const moved = cruise(t, from, to, 0.14) * (STOP + 330);
  const px = -330 + moved;
  const walk = pulse(t, from, from + 0.1, to - 0.4, to);
  const down = smooth(t, to, to + 0.55);
  const kneel = smooth(t, to + 0.35, to + 1.3);
  const cx = px + 180;
  const cy = Y + 10 - lerp(20 + Math.sin((moved / 270) * TAU) * 4 * walk, 0, down);
  const open = smooth(t, b.open.at(0.05), b.open.at(0.4));

  // Head first, then a careful step, then a look around.
  const peek = smooth(t, b.open.at(0.35), b.open.at(0.85));
  const out = cruise(t, b.step.at(0.1), Math.max(b.step.end, b.step.at(0.1) + 2.2), 0.25);
  const walking = pulse(t, b.step.at(0.1), b.step.at(0.2), b.step.end - 0.3, b.step.end);
  const travel = peek * 95 + out * 330;
  const look = Math.sin((t - b.open.start) * 1.7);
  const low = lerp(0.95, 0.5, smooth(t, b.step.at(0.4), b.step.end));
  const cat = {
    time: t,
    x: cx - 52 + travel, y: Y + 4, scale: 1, travel, walk: Math.max(walking, pulse(t, b.open.at(0.35), b.open.at(0.45), b.open.at(0.75), b.open.at(0.85)) * 0.7),
    crouch: low, ears: lerp(0.65, 0.1, out), pupil: 1, lookX: clamp(0.5 + look * 0.5, -1, 1), lookY: -0.35 + 0.2 * look,
    lid: blink(t, 3), breath: Math.sin(t * 3.2), tailUp: lerp(0.02, 0.22, out), tailWave: t * 2.4, tailSwing: 0.25, headTilt: look * 5,
  };
  const edge = cx + 150;
  const person = drawPerson({
    x: px, y: Y, scale: 0.95, travel: moved / 0.95, walk, crouch: kneel, hand: P(cx - 4, cy - 256), reach: 1 - smooth(t, to + 0.45, to + 0.95),
    lookX: 0.8, lookY: lerp(0.1, 0.75, kneel), lid: blink(t, 12, 3.6), smile: 0.8, breath: Math.sin(t * 1.7), scarfWave: t * 1.7 + moved * 0.03,
  }, cast.person);
  const focus = smooth(t, b.open.start, b.step.at(0.5));
  return {
    camera: { x: lerp(960, 850, focus), y: lerp(540, 650, focus), zoom: lerp(1.02, 1.32, focus) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      {
        id: 'actors', depth: 1,
        svg: shadow(px, Y, 90) + shadow(cx, Y + 8, 165 * down) + person.body +
          `<clipPath id="inside"><rect x="${n(cx - 144)}" y="${n(cy - 220)}" width="296" height="230"/><rect x="${n(edge)}" y="0" width="1400" height="1200"/></clipPath>` +
          carrier(cx, cy, open, 'back') + (travel > 0 ? shadow(Math.max(cat.x, edge + 60), Y, 100 * smooth(t, b.step.at(0.2), b.step.at(0.7))) : '') +
          (t > to ? group(drawCat(cat, cast.pet, 'pet'), '', 'clip-path="url(#inside)"') : '') + carrier(cx, cy, open, 'front') + person.arm,
      },
    ],
  };
}

export const sounds = ({ beat: b }) => {
  const [from, to] = walkTimes(b);
  const steps = [];
  for (let t = from + 0.3; t < to - 0.1; t += 0.5) steps.push({ name: 'step', at: t, gain: 0.5 });
  return [...steps, { name: 'thud', at: to + 0.42, gain: 0.6 }, { name: 'latch', at: b.open.at(0.05), gain: 0.7 }, { name: 'meow-soft', at: b.open.at(0.8), gain: 0.4 }];
};
