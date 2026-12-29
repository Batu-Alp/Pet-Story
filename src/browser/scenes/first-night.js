// Everyone is asleep; the pet jumps up and curls next to its person.
import { blink, clamp, cruise, lerp, pulse, smooth } from '../math.js';
import { P, group, n, stroke } from '../draw.js';
import { FLOOR, curtains, floorLamp, night, pictures, room, rug, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { petHeadPoint, drawPet } from '../characters/pet.js';
import { drawPerson } from '../characters/person.js';
import { jump, over, shadow } from './shared.js';

export const beats = ['quiet', 'jump', 'curl'];
const SOFA = 820;
const SEAT = FLOOR - 190;

export const prepare = () => ({
  room: room({ wall: '#a9b8b0', time: 'night', seed: 3 }) + pictures(250, 200) + windowView(620, 120, 420, 320, 'night') + windowFrame(620, 120, 420, 320) + curtains(620, 120, 420, 320, '#6c7fa6') +
    floorLamp(1370) + rug(860, 944, 560, 58, '#6a5a86') + sofa(SOFA, '#7c8fb0', 700) + sofaArms(SOFA, '#7c8fb0', 700),
  light: night(1130, 520),
});

function zzz(t, x, y, quiet) {
  return [0, 1, 2].map((i) => {
    const p = ((t * 0.32 + i / 3) % 1 + 1) % 1;
    const s = 10 + p * 15;
    return group(stroke(`M${n(-s / 2)} ${n(-s / 2)}H${n(s / 2)}L${n(-s / 2)} ${n(s / 2)}H${n(s / 2)}`, '#fff3d6', 5),
      `translate(${n(x + p * 70 + Math.sin(p * 6) * 8)} ${n(y - p * 110)}) rotate(${n(-10 + p * 16)})`, `opacity="${n(Math.sin(p * Math.PI) * 0.9 * quiet)}"`);
  }).join('');
}

export function times(b) {
  const land = b.jump.at(0.85);
  return { walk: [Math.max(0.1, b.quiet.at(0.1)), land - 0.75], leap: [land - 0.6, land], lie: [land + 0.35, Math.max(b.curl.at(0.3), land + 1.3)] };
}

export function render({ t, duration, beat: b, cast, still }) {
  const m = times(b);
  const moved = cruise(t, ...m.walk, 0.14) * 900;
  const leap = clamp((t - m.leap[0]) / (m.leap[1] - m.leap[0]));
  const lie = smooth(t, ...m.lie);
  const crouch = pulse(t, m.leap[0] - 0.32, m.leap[0] - 0.04, m.leap[0], m.leap[0] + 0.12) + pulse(t, m.leap[1] - 0.06, m.leap[1] + 0.02, m.leap[1] + 0.08, m.leap[1] + 0.32);
  const settled = smooth(t, m.lie[1], m.lie[1] + 0.6);
  const cat = {
    time: t,
    x: 2080 - moved - leap * 228 - lie * 12, y: jump(leap, FLOOR + 16, SEAT + 4, 120), scale: 0.95, facing: -1,
    travel: moved / 0.95, walk: pulse(t, m.walk[0], m.walk[0] + 0.1, m.walk[1] - 0.3, m.walk[1]),
    crouch: clamp(crouch) * 0.7, loaf: lie, breath: Math.sin(t * 1.9), headY: settled * 13, headTilt: settled * 8 - leap * (1 - leap) * 40,
    lookX: 0.7, lookY: -0.3 * (1 - settled), happy: settled, lid: Math.max(blink(t, 14), smooth(t, m.lie[0], m.lie[1]) * 0.6),
    ears: settled * 0.2, pupil: 1, tailUp: lerp(0.55, 0.05, lie), tailCurl: lerp(0.4, 0.9, lie), tailWave: t * lerp(2.6, 0.9, lie), tailSwing: lerp(0.3, 0.12, lie),
  };
  const px = SOFA - 150;
  // Half awake at the end: a smile and a hand on the pet.
  const wake = smooth(t, b.curl.at(0.45), b.curl.at(0.8));
  const rest = P(px + 74, FLOOR - 200);
  const stroking = petHeadPoint(cat, cast.pet, 14 + Math.sin(t * 1.6) * 10, -62);
  const breath = Math.sin(t * 1.5);
  const person = drawPerson({
    x: px, y: FLOOR + 14, scale: 0.95, seat: 1, indoor: true, lean: -3, breath: breath * 2, hand: over(rest, stroking, wake), reach: 1,
    farHand: P(px + 86, FLOOR - 190), headTilt: 15 + breath * 1.2 - wake * 5, lookX: 0.8, lookY: 0.6, lid: 1, smile: lerp(0.35, 1, wake),
  }, cast.person);
  const close = smooth(t, b.jump.at(0.3), b.curl.at(0.6));
  return {
    camera: { x: lerp(980, 850, close), y: lerp(540, 610, close), zoom: lerp(1.02, 1.42, close) + 0.03 * smooth(t, b.curl.start, duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'cat-back', depth: 1, svg: leap >= 1 ? '' : shadow(cat.x, FLOOR + 14, 120 * (1 - leap)) },
      { id: 'actors', depth: 1, svg: person.body + drawPet(cat, cast.pet) + person.arm },
      { id: 'light', depth: 1, svg: still.light },
      { id: 'zzz', depth: 1, svg: zzz(t, px + 78, FLOOR - 520, 1 - wake) },
    ],
  };
}

export const sounds = ({ beat: b, duration }) => {
  const m = times(b);
  return [{ name: 'land-soft', at: m.leap[1], gain: 0.8 }, { name: 'purr', at: m.lie[1] + 0.2, gain: 0.33, until: duration }];
};
