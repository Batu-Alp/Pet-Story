// A person meets the pet on the street.
// Every moment is tied to a narration line ("beat"), never to a fixed second,
// so a different recording moves the action with it.
import { TAU, blink, clamp, cruise, hash, lerp, mix, pulse, smooth } from '../math.js';
import { P, group } from '../draw.js';
import { leaf } from '../backdrops/parts.js';
import { STREET_GROUND, street } from '../backdrops/street.js';
import { petHeadPoint, drawPet } from '../characters/pet.js';
import { drawPerson } from '../characters/person.js';
import { heart, shadow } from './shared.js';

const CAT = 1.12;
const PERSON = 0.98;

export const beats = ['settle', 'wander', 'reach', 'approach', 'bond'];

export function prepare() {
  return street();
}

function catAt(t, b, duration) {
  const start = -340;
  const stop = 660;
  const near = 938;
  const y = STREET_GROUND;

  const walk1 = [b.wander.start - 1.3, b.wander.end];
  const walk2 = [b.approach.at(0.5), b.approach.end + 0.35];
  const d1 = cruise(t, ...walk1) * (stop - start);
  const d2 = cruise(t, walk2[0], walk2[1], 0.25) * (near - stop);
  const walking = Math.max(
    pulse(t, walk1[0], walk1[0] + 0.1, walk1[1] - 0.35, walk1[1]),
    pulse(t, walk2[0], walk2[0] + 0.25, walk2[1] - 0.35, walk2[1]));

  // Wary while the stranger comes, curious once the hand is out.
  const alert = pulse(t, b.reach.start - 0.5, b.reach.start, b.approach.start, b.approach.at(0.5));
  const wary = pulse(t, b.reach.at(0.3), b.reach.at(0.5), b.approach.at(0.05), b.approach.at(0.45));
  const think = pulse(t, b.approach.at(0.08), b.approach.at(0.22), b.approach.at(0.42), b.approach.at(0.55));
  const sniff = pulse(t, walk2[1] - 0.2, walk2[1] + 0.1, b.bond.at(0.12), b.bond.at(0.3));
  const love = smooth(t, b.bond.at(0.12), b.bond.at(0.36));
  const rub = (t - b.bond.at(0.12)) * 2.3;
  const glance = pulse(t, b.wander.at(0.3), b.wander.at(0.42), b.wander.at(0.62), b.wander.at(0.74));

  return {
    x: start + d1 + d2, y, scale: CAT, facing: 1,
    travel: (d1 + d2) / CAT, walk: walking,
    crouch: wary * 0.62 + sniff * 0.12,
    breath: Math.sin(t * TAU * 0.42),
    headX: sniff * 13 + love * (8 + Math.sin(rub) * 5) - wary * 10,
    headY: sniff * (8 + Math.sin(t * 17) * 1.4) + love * (Math.cos(rub * 1.0) * 5 - 5),
    headTilt: think * 13 + love * (8 + Math.sin(rub) * 8) - glance * 5,
    lookX: clamp(lerp(0.55, 0.95, Math.max(alert, sniff)) - glance * 1.15 - love * 0.25, -1, 1),
    lookY: -0.75 * alert * (1 - smooth(t, b.reach.at(0.6), b.reach.end)) + sniff * 0.2,
    lid: Math.max(blink(t, 5), sniff * 0.12),
    happy: love,
    pupil: clamp(0.72 + alert * 0.28),
    ears: wary * 0.8 - think * 0.25 + love * 0.22 + (blink(t + 0.7, 9, 2.7) * 0.2),
    tailUp: clamp(0.3 + 0.28 * pulse(t, walk1[0], walk1[0] + 0.5, walk1[1], walk1[1] + 0.6) - wary * 0.3 + smooth(t, walk2[0], walk2[1]) * 0.62),
    tailCurl: 0.5 + love * 0.5,
    tailWave: t * lerp(2.6, 3.6, love),
    tailSwing: 0.32 + think * 0.45 + love * 0.1,
    duration,
  };
}

function personAt(t, b, cat, cast) {
  const from = 2180;
  const to = 1318;
  const arrive = b.reach.at(0.24);
  const enter = Math.min(b.wander.at(0.45), arrive - 2.6);
  const walked = cruise(t, enter, arrive, 0.14) * (from - to);
  const walk = pulse(t, enter, enter + 0.1, arrive - 0.4, arrive);
  const crouch = smooth(t, b.reach.at(0.36), b.reach.at(0.7));
  const reach = smooth(t, b.reach.at(0.66), b.reach.at(0.98));
  const love = smooth(t, b.bond.at(0.12), b.bond.at(0.36));

  // Offered palm first; later the hand rests on the cat's head and strokes it.
  const offered = P(1188, STREET_GROUND - 146 + Math.sin(t * 1.9) * 1.5);
  const s = (Math.sin((t - b.bond.at(0.12)) * 2.3) + 1) / 2;
  const onHead = petHeadPoint(cat, cast.pet, lerp(8, 36, s), lerp(-56, -46, s));
  // Travel in an arc above the face, not across the eyes.
  const hand = mix(offered, onHead, love);
  hand.y -= Math.sin(love * Math.PI) * 95;
  hand.x += Math.sin(love * Math.PI) * 34;
  return {
    x: from - walked, y: STREET_GROUND + 8, scale: PERSON, facing: -1,
    travel: walked / PERSON, walk, crouch,
    breath: Math.sin(t * TAU * 0.27 + 1),
    hand, reach,
    headTilt: love * 5 + pulse(t, b.reach.at(0.24), b.reach.at(0.34), b.reach.at(0.9), b.reach.end) * 4,
    lookX: 0.75, lookY: lerp(0.35, 0.8, smooth(t, b.reach.at(0.2), b.reach.at(0.34))),
    lid: blink(t, 21, 3.7),
    smile: lerp(0.3, 1, smooth(t, b.approach.at(0.6), b.bond.at(0.2))),
    scarfWave: t * 1.7 + (walked / PERSON) * 0.03,
  };
}

function fallingLeaves(t, front) {
  let out = '';
  const count = front ? 5 : 11;
  for (let i = 0; i < count; i++) {
    const seed = front ? 300 : 200;
    const period = lerp(8, 13, hash(i, seed));
    const life = ((t / period + hash(i, seed + 1)) % 1 + 1) % 1;
    // Leaves in front stay near the edges, clear of faces.
    const from = front ? lerp(i % 2 ? 1560 : -40, i % 2 ? 1760 : 190, hash(i, seed + 2)) : lerp(-60, 1750, hash(i, seed + 2));
    const x = from + life * (front ? 120 : 330) + Math.sin(life * 15 + i) * 42;
    const y = lerp(-80, front ? 1180 : 900, life);
    out += leaf(x, y, life * 520 + i * 60 + Math.sin(life * 18) * 40, front ? 1.7 : 0.85, i, 0.45 + 0.5 * Math.abs(Math.sin(life * 16 + i)));
  }
  return group(out, '', front ? 'opacity=".9"' : '');
}

/** Layers from back to front. `still` layers never change within the scene. */
export function render({ t, duration, beat: b, cast, still }) {
  const cat = catAt(t, b, duration);
  const person = personAt(t, b, cat, cast);
  const close = smooth(t, b.reach.at(0.45), b.approach.end);
  const drift = smooth(t, 0, b.reach.start);
  const camera = {
    x: lerp(lerp(900, 960, drift), 1062, close),
    y: lerp(lerp(500, 540, drift), 664, close),
    zoom: lerp(lerp(1.03, 1.08, drift), 1.5 + 0.05 * smooth(t, b.bond.start, duration), close),
  };
  const human = drawPerson(person, cast.person);
  const top = petHeadPoint(cat, cast.pet, -52, -112);
  return {
    camera,
    layers: [
      { id: 'sky', depth: 0.35, still: true, svg: still.sky },
      { id: 'houses', depth: 0.86, still: true, svg: still.houses },
      { id: 'ground', depth: 1, still: true, svg: still.ground },
      {
        id: 'actors', depth: 1,
        svg: fallingLeaves(t, false) +
          shadow(person.x + person.crouch * 14, STREET_GROUND, 92 + person.crouch * 48) + shadow(cat.x + 6, STREET_GROUND, 128) +
          human.body + drawPet(cat, cast.pet) + human.arm + heart(t, b.bond.at(0.45), top),
      },
      { id: 'front', depth: 1.18, svg: fallingLeaves(t, true) },
    ],
  };
}

export const sounds = ({ beat: b, duration }) => {
  const arrive = b.reach.at(0.24);
  const steps = [];
  for (let t = Math.min(b.wander.at(0.45), arrive - 2.6) + 0.5; t < arrive; t += 0.5) steps.push({ name: 'step', at: t, gain: 0.5 });
  return [
    { name: 'leaves', at: 0.8, gain: 0.6 }, { name: 'leaves', at: b.wander.at(0.2), gain: 0.6 }, ...steps,
    { name: 'meow-soft', at: b.approach.at(0.18), gain: 0.4 }, { name: 'purr', at: b.bond.at(0.25), gain: 0.33, until: duration },
  ];
};
