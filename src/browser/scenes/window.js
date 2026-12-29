// Today: evening at the window, together.
import { blink, lerp, pulse, smooth } from '../math.js';
import { INK, P, box, curve, group, n, path, stroke } from '../draw.js';
import { leaf, shape } from '../backdrops/parts.js';
import { FLOOR, curtains, floorLamp, plant, room, shelf, windowFrame, windowView } from '../backdrops/room.js';
import { petHeadPoint, drawPet } from '../characters/pet.js';
import { drawPerson } from '../characters/person.js';
import { heart, over, shadow } from './shared.js';

export const beats = ['window', 'together'];
const [X, Y, W, H] = [470, 96, 860, 500];
const SEAT = FLOOR - 186;

const bench = () => shadow(900, FLOOR + 16, 560) + shape(box(400, SEAT + 22, 1000, 190, 3, 2), '#f0dfba', 5) +
  [0, 1, 2].map((i) => shape(box(430 + i * 320, SEAT + 58, 300, 132, i + 4, 1.5), '#e6d0a4', 4) + stroke(`M${560 + i * 320} ${SEAT + 78}h40`, INK, 8)).join('') +
  shape(box(384, SEAT - 6, 1032, 38, 7, 2), '#c8675a', 5) + path(box(390, SEAT - 2, 1020, 12, 8, 1), 'fill="#fff" opacity=".18"') +
  shape(curve([P(424, SEAT - 4), P(416, SEAT - 86), P(470, SEAT - 108), P(528, SEAT - 92), P(530, SEAT - 4)], true, 0.7), '#e0b060', 5);

export const prepare = () => ({
  room: room({ wall: '#dcc6a2', seed: 6 }) + shelf(60, 330) + windowView(X, Y, W, H, 'evening'),
  frame: windowFrame(X, Y, W, H, 3) + curtains(X, Y, W, H, '#5f908d') + floorLamp(1640) + plant(1850, 1.1) + bench(),
});

const bird = (x, y, flap) => stroke(`M${n(x - 24)} ${n(y - 13 * flap)}Q${n(x - 11)} ${n(y - 6)} ${n(x)} ${n(y)}Q${n(x + 11)} ${n(y - 6)} ${n(x + 24)} ${n(y - 13 * flap)}`, '#4a3560', 6);

function outside(t, b) {
  const p = (t - b.window.start - 0.3) / 4.2;
  const flock = [0, 1, 2].map((i) => bird(X - 60 + (p - i * 0.07) * (W + 160), Y + 120 + i * 34 + Math.sin(t * 2 + i) * 9, Math.sin(t * 11 + i * 2))).join('');
  const leaves = Array.from({ length: 7 }, (_, i) => {
    const life = (t / 7.5 + i * 0.37) % 1;
    return leaf(X + ((i * 173) % W) + life * 120, Y - 30 + life * (H + 60), t * 70 + i * 50, 0.8, i, 0.4 + 0.5 * Math.abs(Math.sin(t * 1.6 + i)));
  }).join('');
  return `<clipPath id="pane"><rect x="${X}" y="${Y}" width="${W}" height="${H}"/></clipPath>` + group(flock + leaves, '', 'clip-path="url(#pane)"');
}

const tea = (x, y, t) => [0, 1].map((i) => stroke(`M${n(x + i * 14 - 6)} ${n(y - 52)}q${n(Math.sin(t * 2 + i) * 9)} -16 0 -32t0 -26`, '#fff', 5, 'opacity=".4"')).join('') +
  shape(curve([P(x - 26, y - 44), P(x + 26, y - 44), P(x + 22, y + 4), P(x - 22, y + 4)], true, 0.45), '#fbeccd', 4.5) + stroke(`M${x - 24} ${y - 22}H${x + 24}`, '#c8675a', 7);

export function render({ t, duration, beat: b, cast, still }) {
  const birds = pulse(t, b.window.at(0.15), b.window.at(0.35), b.window.at(0.95), b.together.start);
  const love = smooth(t, b.together.at(0.1), b.together.at(0.4));
  const cat = {
    time: t,
    x: 942, y: SEAT + 4, scale: 1.12, facing: -1, sit: 1, breath: Math.sin(t * 2), headX: love * 6,
    lookX: lerp(0.35, 0.6, love), lookY: -birds * 0.85, headTilt: Math.sin(t * 1.2) * 3 + love * (6 + Math.sin(t * 2) * 5), ears: -birds * 0.3 + love * 0.2,
    pupil: lerp(0.65, 1, birds), lid: blink(t, 23), happy: love, tailUp: 0.06, tailCurl: 0.7, tailWave: t * lerp(3.4, 1.7, love), tailSwing: 0.4,
  };
  const px = 690;
  const glass = P(px + 74, SEAT - 92 - pulse(t, b.window.at(0.3), b.window.at(0.5), b.window.at(0.7), b.window.at(0.9)) * 14);
  const lap = P(px + 90, SEAT - 40);
  const petting = petHeadPoint(cat, cast.pet, 20 + Math.sin(t * 2) * 9, -66);
  const person = drawPerson({
    x: px, y: FLOOR + 14, scale: 0.96, seat: 1, indoor: true, hand: over(lap, petting, love, 34, 0), farHand: glass, reach: 1, breath: Math.sin(t * 1.6),
    lookX: lerp(0.2, 0.9, love), lookY: lerp(-0.4, 0.35, love), lid: blink(t, 41, 3.4), smile: lerp(0.7, 1, love), headTilt: love * 7,
  }, cast.person);
  const close = smooth(t, b.window.at(0.7), b.together.at(0.7));
  return {
    camera: { x: lerp(930, 900, close), y: lerp(530, 580, close), zoom: lerp(1.04, 1.36, close) + 0.03 * smooth(t, b.together.start, duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'outside', depth: 1, svg: outside(t, b) },
      { id: 'frame', depth: 1, svg: still.frame },
      { id: 'actors', depth: 1, svg: person.body + tea(glass.x + 10, glass.y - 4, t) + drawPet(cat, cast.pet) + person.arm + heart(t, b.together.at(0.5), petHeadPoint(cat, cast.pet, 30, -100)) },
    ],
  };
}

export const sounds = ({ beat: b, duration }) => [{ name: 'purr', at: b.together.at(0.3), gain: 0.33, until: duration }];
