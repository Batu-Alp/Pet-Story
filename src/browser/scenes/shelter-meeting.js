// At the shelter: a pet waits behind its gate, someone stops, and the gate opens.
import { TAU, blink, cruise, lerp, pulse, random, smooth } from '../math.js';
import { INK, P, box, curve, ellipse, group, n, path, stroke } from '../draw.js';
import { brush, shape } from '../backdrops/parts.js';
import { FLOOR, bowl, bowlFront, plant, room } from '../backdrops/room.js';
import { drawCurledPet, drawPet, petHeadPoint } from '../characters/pet.js';
import { drawPerson } from '../characters/person.js';
import { heart, shadow } from './shared.js';

export const beats = ['wait', 'look', 'choose'];
const [TOP, BOTTOM, WIDE] = [420, 850, 400];
const BAYS = [130, 600, 1070];
const X = BAYS[1]; // the pet of the story
const Y = FLOOR + 12;
const INSIDE = BOTTOM - 14;
const PERSON = 1430;
const NEAR = PERSON - 372;

const PAW = '<path d="M0 12C-22 12 -20 -9 0 -9C20 -9 22 12 0 12Z"/><circle cx="-20" cy="-14" r="8"/><circle cx="-7" cy="-24" r="8"/><circle cx="7" cy="-24" r="8"/><circle cx="20" cy="-14" r="8"/>';
// Other animals that still wait for someone.
const NEIGHBOUR = { type: 'dog', size: 0.8, coat: { base: '#8f8794', shade: '#6f6776' }, markings: { muzzle: '#e9e2dc', belly: '#e9e2dc', toes: '#e9e2dc' }, ears: { shape: 'floppy' }, tail: { shape: 'straight' } };

const blanket = (x, color) => shape(curve([P(x - 150, INSIDE + 2), P(x - 158, INSIDE - 24), P(x - 60, INSIDE - 34), P(x + 60, INSIDE - 30), P(x + 156, INSIDE - 24), P(x + 150, INSIDE + 2)], true, 0.7), color, 4.5) + stroke(`M${x - 110} ${INSIDE - 20}q30 8 60 0M${x + 10} ${INSIDE - 18}q34 9 70 -1`, '#fff', 4, 'opacity=".35"');

const bars = (x, w) => {
  let d = '';
  for (let i = 0; i <= 8; i++) d += `M${n(x + (i / 8) * w)} ${TOP + 6}V${BOTTOM - 4}`;
  const rails = `M${n(x)} ${TOP + 10}H${n(x + w)}M${n(x)} ${BOTTOM - 8}H${n(x + w)}M${n(x)} ${TOP + 210}H${n(x + w)}`;
  return stroke(d + rails, INK, 12) + stroke(d + rails, '#a9b7bf', 5.5);
};

export function prepare() {
  const r = random(910);
  const bay = (x) => shape(box(x - 16, TOP - 18, WIDE + 32, BOTTOM - TOP + 26, x, 2), '#f2dcb4', 5) + path(box(x, TOP, WIDE, BOTTOM - TOP, x + 1, 1), `fill="#7b8c8b" stroke="${INK}" stroke-width="4"`) +
    path(`M${x} ${BOTTOM}V${BOTTOM - 70}L${x + 40} ${BOTTOM - 104}H${x + WIDE - 40}L${x + WIDE} ${BOTTOM - 70}V${BOTTOM}Z`, 'fill="#a68f78"') + stroke(`M${x + 40} ${TOP}V${BOTTOM - 104}H${x + WIDE - 40}V${TOP}`, INK, 3, 'opacity=".35"') + brush(r, x + 50, TOP + 20, WIDE - 160, 220, '#4f6266', 9, 0.25);
  return {
    room: room({ wall: '#bcd0bd', seed: 31 }) + BAYS.map(bay).join('') +
      // A name plate with a paw above every gate.
      BAYS.map((x, i) => shape(box(x + WIDE / 2 - 62, TOP - 98, 124, 60, i + 2, 2), ['#e0b060', '#c8675a', '#5f908d'][i], 4.5) + group(PAW, `translate(${x + WIDE / 2} ${TOP - 63}) scale(1)`, 'fill="#fffaf0"')).join('') +
      blanket(BAYS[0] + 200, '#7d6a94') + blanket(X + 150, '#c8675a') + blanket(BAYS[2] + 170, '#5f908d') + bowl(X + 335, INSIDE + 2, 1) + bowlFront(X + 335, INSIDE + 2) + ellipse(BAYS[2] + 310, INSIDE - 16, 18, 18, `fill="#e0b060" stroke="${INK}" stroke-width="4"`) + plant(1760),
    front: bars(BAYS[0], WIDE) + bars(BAYS[2], WIDE),
    frame: stroke(`M${X} ${TOP}V${BOTTOM}M${X + WIDE} ${TOP}V${BOTTOM}`, INK, 14) + stroke(`M${X} ${TOP}V${BOTTOM}M${X + WIDE} ${TOP}V${BOTTOM}`, '#8d9ca5', 7),
  };
}

const times = (b) => {
  const arrive = b.look.at(0.45);
  const open = [b.choose.start - 0.2, b.choose.start + 0.6];
  return { enter: Math.max(0.2, arrive - 2.9), arrive, rise: [b.look.at(0.4), b.look.at(0.65)], open, go: [open[1] + 0.05, Math.max(b.choose.at(0.55), open[1] + 1.4)] };
};

export function render({ t, duration, beat: b, cast, still }) {
  const m = times(b);
  const walked = cruise(t, m.enter, m.arrive, 0.14) * (2200 - PERSON);
  const kneel = smooth(t, m.arrive + 0.2, m.arrive + 1.1);
  const lies = 1 - smooth(t, ...m.rise);
  const step = cruise(t, m.rise[1], m.rise[1] + 0.9, 0.25) * 50;
  const go = cruise(t, ...m.go, 0.2);
  const from = X + 140;
  const love = smooth(t, m.go[1] + 0.1, m.go[1] + 0.7);
  const hope = smooth(t, ...m.rise);
  const heard = smooth(t, m.enter + 0.9, m.enter + 1.4); // steps in the corridor
  const moved = step + go * (NEAR - from - 50);
  const sigh = pulse(t, b.wait.at(0.3), b.wait.at(0.5), b.wait.at(0.6), b.wait.at(0.85));
  const pet = {
    time: t,
    x: from + moved, y: lerp(INSIDE - 12, Y, go), scale: lerp(0.94, 1.08, go), loaf: lies, travel: moved, walk: Math.max(pulse(t, m.rise[1], m.rise[1] + 0.15, m.rise[1] + 0.7, m.rise[1] + 0.9), pulse(t, m.go[0], m.go[0] + 0.15, m.go[1] - 0.3, m.go[1])),
    headY: lerp(17, 0, heard) + sigh * 5 + love * 3, headX: love * 9, headTilt: hope * (1 - go) * Math.sin(t * 2.1) * 9 + love * (7 + Math.sin(t * 2.3) * 6),
    lookX: lerp(0.15, 0.85, heard) - love * 0.3, lookY: lerp(0.45, -0.55, hope) * (1 - love), lid: Math.max(blink(t, 6), lerp(0.35, 0, heard), sigh * 0.7), happy: love, pupil: 1,
    ears: lerp(0.6, -0.1, heard) + love * 0.1, breath: Math.sin(t * 2.2) + sigh, tailUp: lerp(0.02, 0.85, hope), tailCurl: 0.6, tailWave: t * lerp(1.5, 6, hope), tailSwing: hope * 0.5,
  };
  const offered = P(PERSON - 132, Y - 146);
  const s = (Math.sin(t * 2.3) + 1) / 2;
  const top = petHeadPoint(pet, cast.pet, lerp(8, 34, s), lerp(-56, -46, s));
  const reach = smooth(t, m.go[0] - 0.3, m.go[0] + 0.4);
  const person = drawPerson({
    x: 2200 - walked, y: Y + 8, scale: 0.98, facing: -1, travel: walked / 0.98, walk: pulse(t, m.enter, m.enter + 0.1, m.arrive - 0.4, m.arrive), crouch: kneel, reach,
    hand: P(lerp(offered.x, top.x, love) + Math.sin(love * Math.PI) * 32, lerp(offered.y, top.y, love) - Math.sin(love * Math.PI) * 92),
    lookX: 0.8, lookY: lerp(0.3, 0.75, smooth(t, m.arrive - 0.3, m.arrive + 0.4)), lid: blink(t, 23, 3.6), smile: lerp(0.4, 1, smooth(t, m.arrive, b.choose.start)), headTilt: kneel * 4 + love * 5, breath: Math.sin(t * TAU * 0.27), scarfWave: t * 1.7 + walked * 0.03,
  }, cast.person);
  const open = smooth(t, ...m.open);
  const free = open >= 1;
  const gate = bars(X, WIDE * lerp(1, 0.17, open));
  const close = smooth(t, b.look.start, b.look.end);
  const animal = shadow(pet.x + 6, pet.y, lerp(118, 126, go), 0.25) + drawPet(pet, cast.pet);
  return {
    camera: { x: lerp(lerp(800, 860, smooth(t, 0, b.look.start)), lerp(1050, 1160, go), close), y: lerp(534, 672, close), zoom: lerp(1.26, lerp(1.3, 1.46, go), close) + 0.03 * smooth(t, m.go[1], duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'others', depth: 1, svg: drawCurledPet({ x: BAYS[0] + 200, y: INSIDE - 20, breath: Math.sin(t * 1.5), time: t }, NEIGHBOUR, 'other') },
      { id: 'front', depth: 1, svg: still.front },
      {
        id: 'actors', depth: 1,
        svg: (free ? '' : animal) + still.frame + gate + (free ? animal : '') + shadow(2200 - walked - kneel * 14, Y, 92 + kneel * 48) + person.body + person.arm +
          heart(t, m.go[1] + 0.7, petHeadPoint(pet, cast.pet, -46, -96)) + heart(t, m.go[1] + 1.5, petHeadPoint(pet, cast.pet, -60, -80)),
      },
    ],
  };
}

export const sounds = ({ beat: b, duration }) => {
  const m = times(b);
  const steps = [];
  for (let t = m.enter + 0.3; t < m.arrive; t += 0.5) steps.push({ name: 'step', at: t, gain: 0.45 });
  return [...steps, { name: 'meow-soft', at: m.rise[1] + 0.3, gain: 0.34 }, { name: 'latch', at: m.open[0], gain: 0.7 }, { name: 'purr', at: m.go[1] + 0.4, gain: 0.33, until: duration }];
};
