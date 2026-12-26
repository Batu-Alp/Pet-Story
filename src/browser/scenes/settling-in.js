// Only for a few days: the pet keeps to its end of the sofa, then moves closer and stays.
import { blink, cruise, lerp, pulse, smooth } from '../math.js';
import { P, box, path } from '../draw.js';
import { FLOOR, curtains, floorLamp, pictures, plant, room, rug, shelf, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { shape } from '../backdrops/parts.js';
import { catHeadPoint, drawCat } from '../characters/cat.js';
import { drawPerson } from '../characters/person.js';
import { cozy, heart, over, shadow } from './shared.js';

export const beats = ['stay', 'close', 'family'];
const SOFA = 960;
const SEAT = FLOOR - 184;
const COLOR = '#8a86ad';

export const prepare = () => ({
  room: room({ wall: '#d8c4a6', seed: 12 }) + windowView(740, 100, 440, 290, 'evening') + windowFrame(740, 100, 440, 290) + curtains(740, 100, 440, 290, '#c8675a') +
    shelf(170, 330) + pictures(1330, 170) + rug(960, 956, 660, 56, '#5f908d') + floorLamp(1640) + plant(300) + sofa(SOFA, COLOR, 820),
  arms: sofaArms(SOFA, COLOR, 820),
});

const cushion = () => shape(box(1200, SEAT - 104, 104, 108, 3, 5), '#e0b060', 5) + path(box(1210, SEAT - 94, 84, 26, 4, 3), 'fill="#fff" opacity=".18"');

function draw({ t, duration, beat: b, cast, still }) {
  const k = cast.pet.headScale ?? 1;
  const go = [b.close.start - 0.1, Math.max(b.close.at(0.8), b.close.start + 1.7)];
  const moved = cruise(t, ...go, 0.22) * 104;
  const lie = smooth(t, b.family.start - 0.35, b.family.start + 0.35);
  const love = smooth(t, b.family.at(0.25), b.family.at(0.6));
  const shy = 1 - smooth(t, go[0], go[1]);
  const walk = pulse(t, go[0], go[0] + 0.15, go[1] - 0.35, go[1]);
  const sit = Math.max(1 - smooth(t, go[0] - 0.35, go[0]), smooth(t, go[1] - 0.1, go[1] + 0.3) * (1 - lie));
  const peek = pulse(t, b.stay.at(0.35), b.stay.at(0.5), b.stay.at(0.75), b.stay.at(0.9));
  const cat = {
    time: t,
    x: 1130 - moved - lie * 6, y: SEAT + 2, scale: 0.7, facing: -1, travel: moved / 0.7, walk, sit, loaf: lie,
    breath: Math.sin(t * 2.2), headX: love * 5, headY: love * 5, headTilt: peek * 8 + love * (6 + Math.sin(t * 1.8) * 4),
    lookX: lerp(0.2, 0.75, Math.max(peek, 1 - shy)), lookY: -0.35 * peek * shy, pupil: 1, lid: blink(t, 9), happy: love, ears: shy * 0.3 + love * 0.15,
    tailUp: lerp(0.6, 0.1, Math.max(sit, lie)), tailCurl: 0.7, tailWave: t * 2.4, tailSwing: 0.3,
  };
  const px = 800;
  // Pats the seat: come closer.
  const pat = pulse(t, b.stay.at(0.55), b.stay.at(0.65), b.close.at(0.1), b.close.at(0.3));
  const lap = P(px + 92 + pat * 34, SEAT - 6 - pat * Math.abs(Math.sin(t * 7)) * 24);
  const petting = catHeadPoint(cat, -6 + Math.sin(t * 1.8) * 7, -60, k);
  const person = drawPerson({
    x: px, y: FLOOR + 14, scale: 0.92, seat: 1, indoor: true, hand: over(lap, petting, love, 20, 40), farHand: P(px + 110, SEAT - 4), reach: 1, breath: Math.sin(t * 1.6),
    lookX: 0.85, lookY: lerp(0.55, 0.75, love), lid: blink(t, 33, 3.5), smile: lerp(0.35, 1, 1 - shy), headTilt: lerp(3, 10, love),
  }, cast.person);
  const close = smooth(t, b.close.at(0.3), b.family.at(0.6));
  return {
    camera: { x: lerp(960, 935, close), y: lerp(585, 620, close), zoom: lerp(1.16, 1.55, close) + 0.03 * smooth(t, b.family.start, duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'actors', depth: 1, svg: cushion() + person.body + shadow(cat.x, SEAT + 2, 62, 0.2) + drawCat(cat, cast.pet, 'pet') + person.arm + heart(t, b.family.at(0.5), catHeadPoint(cat, -70, -70, k)) + heart(t, b.family.at(0.95), catHeadPoint(cat, -80, -50, k)) },
      { id: 'arms', depth: 1, svg: still.arms },
    ],
  };
}

export const render = cozy(draw, { near: 'right' });

export const sounds = ({ beat: b, duration }) => [{ name: 'meow-short', at: b.stay.at(0.3), gain: 0.2 }, { name: 'purr', at: b.family.at(0.3), gain: 0.33, until: duration }];
