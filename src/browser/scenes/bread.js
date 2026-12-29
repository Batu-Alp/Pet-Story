// On the table, where no pet should be, nibbling the bread.
import { blink, clamp, hash, lerp, pulse, smooth } from '../math.js';
import { INK, P, box, curve, ellipse, n, path, stroke } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { curtains, pictures, plant, room, rug, shelf, windowFrame, windowView } from '../backdrops/room.js';
import { petHeadPoint, drawPet } from '../characters/pet.js';
import { TOP, table } from './cup.js';
import { burst, cozy, shadow } from './shared.js';

export const beats = ['nibble'];
const CAT = 720;
const BREAD = 965;

export const prepare = () => ({
  room: room({ wall: '#cdb9c4', time: 'day', seed: 16 }) + windowView(660, 110, 420, 300, 'day') + windowFrame(660, 110, 420, 300) + curtains(660, 110, 420, 300, '#e0b060') +
    pictures(200, 200) + shelf(1370, 330) + rug(900, 950, 640, 56, '#5f908d') + plant(1770) + table(),
});

/** The loaf loses a bite at its left end each time. */
function loaf(bites) {
  const y = TOP - 12;
  const bite = Array.from({ length: bites }, (_, i) => ellipse(BREAD - 128 + i * 15, y - 44 + (i % 2) * 22, 25, 21, 'fill="#f7e2b4"')).join('');
  const d = curve([P(BREAD - 132, y - 6), P(BREAD - 136, y - 48), P(BREAD - 88, y - 84), P(BREAD, y - 94), P(BREAD + 92, y - 84), P(BREAD + 138, y - 46), P(BREAD + 130, y - 6), P(BREAD, y)], true, 0.8);
  return shape(box(BREAD - 170, TOP - 14, 350, 20, 7, 1.5), '#dcae78', 4.5) + shape(d, '#c9843f', 5) + `<clipPath id="crust"><path d="${d}"/></clipPath><g clip-path="url(#crust)">` + ellipse(BREAD, y - 78, 120, 20, 'fill="#e6a85c" opacity=".8"') + bite + '</g>' +
    path(d, `fill="none" stroke="${INK}" stroke-width="5"`) + [-40, 14, 68].map((x) => stroke(`M${BREAD + x - 12} ${y - 34}q4 -28 26 -42`, '#f7e2b4', 8)).join('');
}

const COUNT = 4;
const biteAt = (b, i) => b.nibble.at(0.3) + i * 0.62;

function draw({ t, duration, beat: b, cast, still }) {
  const from = b.nibble.at(0.3) - 0.45;
  const last = biteAt(b, COUNT - 1);
  const at = smooth(t, from, from + 0.35) * (1 - smooth(t, last + 0.35, last + 0.7));
  let peck = 0;
  for (let i = 0; i < COUNT; i++) peck = Math.max(peck, pulse(t, biteAt(b, i) - 0.17, biteAt(b, i), biteAt(b, i) + 0.06, biteAt(b, i) + 0.3));
  const check = pulse(t, 0.5, 0.75, from - 0.25, from);
  const caught = smooth(t, last + 0.55, last + 0.8);
  const cat = {
    time: t,
    x: CAT, y: TOP + 6, scale: 1.05, crouch: 0.25 + at * 0.4, breath: Math.sin(t * 2.4), headX: at * 26 + peck * 25, headY: at * 38 + peck * 15, headTilt: at * 6 + peck * 7 + caught * 5,
    lookX: lerp(at > 0.5 ? 0.9 : 0.6, 0, Math.max(check * (0.5 + 0.5 * Math.sin(t * 5)), caught)), lookY: at * 0.6, lid: Math.max(blink(t, 24), peck * 0.6), ears: check * -0.25 + caught * 0.45, pupil: lerp(0.7, 1, Math.max(at, caught)),
    mouth: at * (1 - peck) * 0.35, tailUp: 0.62, tailCurl: 0.6, tailWave: t * 3.4, tailSwing: 0.4,
  };
  const crumbs = Array.from({ length: COUNT * 4 }, (_, i) => {
    const age = t - biteAt(b, Math.floor(i / 4));
    if (age <= 0) return '';
    const x = BREAD - 134 + (hash(i, 2) - 0.7) * 260 * clamp(age / 0.45);
    const y = Math.min(TOP - 2 + hash(i, 7) * 14, TOP - 60 - age * 190 * hash(i, 3) + age * age * 620);
    return ellipse(x, y, 5 + hash(i, 4) * 3, 4.5, `fill="#e6b872" stroke="${INK}" stroke-width="2"`);
  }).join('');
  const bites = Array.from({ length: COUNT }, (_, i) => t > biteAt(b, i)).filter(Boolean).length;
  const near = smooth(t, 0.2, b.nibble.at(0.5));
  return {
    camera: { x: lerp(880, 890, near), y: lerp(560, 560, near), zoom: lerp(1.15, 1.6, near) + 0.03 * smooth(t, last, duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'actors', depth: 1, svg: shadow(CAT + 6, TOP + 6, 118, 0.2) + loaf(bites) + crumbs + drawPet(cat, cast.pet) + burst(t, last + 0.65, petHeadPoint(cat, cast.pet), [-130, -105, -75, -50], 84, 0.7) },
    ],
  };
}

export const render = cozy(draw, { sun: [660, 110, 420, 300] });

export const sounds = ({ beat: b }) => Array.from({ length: COUNT }, (_, i) => ({ name: `crunch-${(i % 3) + 1}`, at: biteAt(b, i), gain: 0.65 }));
