// A small voice from below the balcony. A person comes out, leans over and finds the pet.
import { blink, cruise, lerp, pulse, smooth } from '../math.js';
import { P, ellipse, n } from '../draw.js';
import { BALCONY, RAIL, YARD, apartment, twinkle } from '../backdrops/apartment.js';
import { catHeadPoint, drawCat } from '../characters/cat.js';
import { drawPerson } from '../characters/person.js';
import { burst, heart, shadow } from './shared.js';

export const beats = ['settle', 'call', 'meow', 'name'];
export const prepare = () => apartment();
const CAT = P(1120, YARD + 10);

/** Warm breath in the cold air. */
const breath = (t, from, at) => [0, 1, 2].map((i) => {
  const p = (t - from - i * 0.12) / 1.5;
  return p <= 0 || p >= 1 ? '' : ellipse(at.x - p * (46 + i * 16), at.y - p * (30 + i * 12), 9 + p * 17, 7 + p * 13, `fill="#eef0ff" opacity="${n(0.42 * smooth(p, 0, 0.15) * (1 - p))}"`);
}).join('');

export function render({ t, duration, beat: b, cast, still }) {
  const head = cast.pet.headScale ?? 1;
  const calls = [b.call.at(0.15), b.meow.start];
  const mouth = Math.max(...calls.map((c, i) => pulse(t, c, c + 0.12, c + (i ? 0.75 : 0.35), c + (i ? 1 : 0.55))));
  const met = smooth(t, b.name.start - 0.2, b.name.at(0.35));
  // It slips out from behind the parked car.
  const go = [Math.max(0.6, b.call.start - 2.5), b.call.start - 0.25];
  const left = (1 - cruise(t, ...go, 0.2)) * 330;
  const seated = smooth(t, go[1] - 0.05, go[1] + 0.3);
  const cat = {
    time: t,
    x: CAT.x + left, y: CAT.y - Math.min(1, left / 200) * 14, scale: 0.62, facing: -1, sit: seated, travel: -left / 0.62, walk: pulse(t, go[0], go[0] + 0.12, go[1] - 0.25, go[1]), crouch: (1 - seated) * 0.25, breath: Math.sin(t * 2.6), mouth,
    lookX: lerp(lerp(0.7, 0.25, seated), 0, met), lookY: lerp(-0.95 * seated, 0.1, met), headTilt: lerp(-10 * seated, 7, met) - mouth * 7, headY: -mouth * 7, pupil: 1,
    lid: Math.max(blink(t, 6), mouth * 0.55), ears: mouth * 0.25, happy: pulse(t, b.name.at(0.55), b.name.at(0.7), duration + 1, duration + 2),
    tailUp: lerp(0.6, 0.12, seated), tailCurl: 0.6, tailWave: t * 3, tailSwing: 0.4,
  };
  const out = [b.call.at(0.35), Math.max(b.call.end, b.call.at(0.35) + 1.3)];
  const walked = cruise(t, ...out, 0.2) * 100;
  const look = smooth(t, out[1] - 0.2, out[1] + 0.5);
  const rail = P(1052, RAIL - 6);
  const person = drawPerson({
    x: 905 + walked, y: BALCONY - 4, scale: 0.6, indoor: true, travel: walked / 0.6, walk: pulse(t, out[0], out[0] + 0.1, out[1] - 0.3, out[1]),
    lean: look * 13, hand: rail, farHand: P(rail.x + 44, rail.y), reach: look, headTilt: look * 13, lookX: 0.8, lookY: look, breath: Math.sin(t * 1.7),
    lid: blink(t, 22, 3.6), smile: lerp(0.3, 1, smooth(t, b.meow.at(0.4), b.name.start)),
  }, cast.person);
  const seen = smooth(t, out[0], out[0] + 0.4);
  const down = smooth(t, 0.6, Math.max(b.settle.end, 3.6));
  const close = smooth(t, b.meow.end - 0.1, b.name.at(0.5));
  return {
    camera: {
      x: lerp(lerp(1040, 1010, down), 1080, close), y: lerp(lerp(-1350, 618, down), 730, close),
      zoom: lerp(lerp(0.72, 1.3, down), 1.85, close) + 0.04 * smooth(t, b.name.start, duration),
    },
    layers: [
      { id: 'sky', depth: 0.45, svg: still.sky },
      { id: 'stars', depth: 0.45, svg: twinkle(t) },
      { id: 'building', depth: 1, svg: still.building },
      { id: 'person', depth: 1, svg: seen > 0 ? `<g opacity="${n(seen)}">${person.body}${person.arm}</g>` : '' },
      { id: 'rail', depth: 1, svg: still.rail },
      { id: 'cat', depth: 1, svg: shadow(cat.x, cat.y, 74) + drawCat(cat, cast.pet, 'pet') + calls.map((c) => burst(t, c, catHeadPoint(cat, 0, 0, head), [-160, -135, -110], 58, 0.9) + breath(t, c + 0.1, catHeadPoint(cat, 70, 34, head))).join('') + heart(t, b.name.at(0.6), catHeadPoint(cat, 60, -70, head)) },
      { id: 'car', depth: 1, svg: still.car },
      { id: 'light', depth: 1, svg: still.light },
    ],
  };
}

export const sounds = ({ beat: b }) => [{ name: 'meow-short', at: b.call.at(0.15), gain: 0.2 }, { name: 'latch', at: b.call.at(0.35), gain: 0.35 }, { name: 'meow-soft', at: b.meow.start, gain: 0.36 }];
