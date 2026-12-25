// Curled up on a blanket at night, fast asleep.
import { hash, smooth, lerp } from '../math.js';
import { INK, P, curve, group, n, path, stroke } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, curtains, night, pictures, plant, room, shelf, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { drawCurledCat } from '../characters/cat.js';
import { shadow } from './shared.js';

export const beats = ['asleep'];
const X = 960;
const SEAT = FLOOR - 190;
const COLOR = '#8a86ad';

const blanket = (color = '#cf4450') => {
  let fringe = '';
  for (let x = X - 226; x <= X + 226; x += 22) fringe += `M${x} ${SEAT + 104}l${n((hash(x, 5) - 0.5) * 8)} 24`;
  return stroke(fringe, INK, 12) + stroke(fringe, color, 6) + shape(curve([P(X - 236, SEAT + 100), P(X - 244, SEAT + 10), P(X - 200, SEAT - 22), P(X - 60, SEAT - 14), P(X + 80, SEAT - 24), P(X + 210, SEAT - 16), P(X + 244, SEAT + 14), P(X + 236, SEAT + 102), P(X, SEAT + 110)], true, 0.75), color, 5) +
    stroke(`M${X - 190} ${SEAT + 24}q14 40 -4 70M${X - 60} ${SEAT + 34}q-16 34 2 66M${X + 90} ${SEAT + 30}q16 36 0 68M${X + 190} ${SEAT + 20}q-14 40 6 74`, INK, 4, 'opacity=".25"');
};

export const prepare = (scene) => ({
  room: room({ wall: '#cdbda6', time: 'night', seed: 18 }) + windowView(740, 90, 440, 280, 'night') + windowFrame(740, 90, 440, 280) + curtains(740, 90, 440, 280, '#5f908d') + shelf(180, 330) + pictures(1380, 180) + plant(1700) + sofa(X, COLOR, 820) + sofaArms(X, COLOR, 820) + blanket(scene.blanket),
  light: night(X, SEAT - 40),
});

const zzz = (t, x, y) => [0, 1, 2].map((i) => {
  const p = (t / 3.4 + i / 3) % 1;
  const s = 0.6 + p * 0.8;
  return group(stroke('M-13 -15H13L-13 15H13', INK, 12) + stroke('M-13 -15H13L-13 15H13', '#fff6e0', 6), `translate(${n(x + p * 74 + Math.sin(p * 9) * 9)} ${n(y - p * 130)}) scale(${n(s)}) rotate(${n(-8 + p * 14)})`, `opacity="${n(smooth(p, 0, 0.15) * (1 - smooth(p, 0.7, 1)))}"`);
}).join('');

export function render({ t, duration, cast, still }) {
  const close = smooth(t, 0, duration);
  return {
    camera: { x: lerp(960, 985, close), y: lerp(560, 640, close), zoom: lerp(1.3, 1.95, close) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'actors', depth: 1, svg: shadow(X, SEAT + 6, 150, 0.25) + drawCurledCat({ x: X, y: SEAT + 8, scale: 1.15, breath: Math.sin(t * 1.7) }, cast.pet, 'pet') },
      { id: 'light', depth: 1, svg: still.light },
      { id: 'zzz', depth: 1, svg: zzz(t, X + 130, SEAT - 150) },
    ],
  };
}

export const sounds = ({ duration }) => [{ name: 'purr', at: 0.4, gain: 0.33, until: duration }];
