// Curled up on a blanket at night, fast asleep.
import { hash, smooth, lerp } from '../math.js';
import { INK, P, box, curve, ellipse, group, n, path, stroke, wobble } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, curtains, night, pictures, plant, room, shelf, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { drawCurledPet } from '../characters/pet.js';
import { cozy, shadow } from './shared.js';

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

/** What it dreams of; each picture gives way to the next. */
const DREAMS = {
  bread: () => shape(curve([P(-52, 22), P(-54, -4), P(-34, -24), P(0, -29), P(36, -24), P(54, -4), P(50, 22), P(0, 26)], true, 0.8), '#c9843f', 5) + stroke('M-26 6q3 -16 16 -22M2 5q3 -17 16 -23M28 6q2 -14 13 -18', '#f7e2b4', 6),
  thread: () => stroke('M20 26Q54 40 66 12T92 20', '#d0584a', 5) + shape(box(-24, -26, 48, 52, 3, 1), '#d0584a', 4.5) + stroke('M-20 -12L20 -18M-20 2L20 -4M-20 16L20 10', '#fff', 3.5, 'opacity=".4"') + shape(box(-32, -36, 64, 14, 4, 1), '#ecd0a0', 4.5) + shape(box(-32, 24, 64, 14, 5, 1), '#ecd0a0', 4.5),
  ball: () => ellipse(0, 0, 36, 36, `fill="#e5605a" stroke="${INK}" stroke-width="5"`) + stroke('M-27 -17Q0 0 -27 19M27 -17Q0 0 27 19', '#fffaf0', 6),
  bone: () => shape('M-34 -9C-40 -30 -66 -26 -62 -8C-74 0 -66 22 -48 16C-42 14 -38 11 -34 9H34C38 11 42 14 48 16C66 22 74 0 62 -8C66 -26 40 -30 34 -9Z', '#fff3dc', 5),
  box: () => shape(wobble([P(-46, -22), P(46, -22), P(42, 32), P(-42, 32)], 5, 1.5), '#c99560', 5) + shape(wobble([P(-46, -22), P(0, -22), P(-14, -42), P(-64, -38)], 6, 1.5), '#dcae78', 4.5) + shape(wobble([P(46, -22), P(0, -22), P(14, -42), P(64, -38)], 7, 1.5), '#dcae78', 4.5),
};
function dream(t, at, to, list, end) {
  const open = smooth(t, 1.1, 1.9);
  if (!open) return '';
  const puff = (x, y, r) => ellipse(x, y, r, r * 0.86, `fill="#fffaf0" stroke="${INK}" stroke-width="4.5"`);
  const trail = [0.2, 0.45].map((k, i) => (smooth(t, 0.7 + i * 0.25, 1 + i * 0.25) ? puff(lerp(at.x, to.x, k), lerp(at.y, to.y, k) + Math.sin(t * 2 + i) * 3, (8 + i * 6) * smooth(t, 0.7 + i * 0.25, 1 + i * 0.25)) : '')).join('');
  const every = (end - 1.7) / list.length;
  const i = Math.min(list.length - 1, Math.max(0, Math.floor((t - 1.7) / every)));
  const p = (t - 1.7) / every - i;
  const s = smooth(p, 0, 0.16) * (1 - smooth(p, 0.86, 1));
  const cloud = curve([P(-104, 8), P(-92, -42), P(-46, -58), P(-8, -76), P(44, -62), P(92, -46), P(108, 2), P(88, 46), P(38, 62), P(-10, 70), P(-58, 58), P(-94, 44)], true, 1.15);
  return trail + group(path(cloud, `fill="#fffaf0" stroke="${INK}" stroke-width="5"`) + group(DREAMS[list[i]](), `translate(0 ${n(Math.sin(t * 2) * 4)}) rotate(${n(Math.sin(t * 1.6) * 6)}) scale(${n(s)})`), `translate(${to.x} ${n(to.y + Math.sin(t * 1.3) * 5)}) scale(${n(open)})`);
}

function draw({ t, duration, cast, config, still }) {
  const close = smooth(t, 0, duration);
  return {
    camera: { x: lerp(960, 985, close), y: lerp(560, 640, close), zoom: lerp(1.3, 1.95, close) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'actors', depth: 1, svg: shadow(X, SEAT + 6, 150, 0.25) + drawCurledPet({ x: X, y: SEAT + 8, scale: 1.15, breath: Math.sin(t * 1.7), time: t }, cast.pet) },
      { id: 'light', depth: 1, svg: still.light },
      { id: 'zzz', depth: 1, svg: zzz(t, X - 60, SEAT - 150) + dream(t, P(X + 130, SEAT - 130), P(X + 292, SEAT - 216), config.dreams ?? (cast.pet.type === 'dog' ? ['ball', 'bone', 'box'] : ['bread', 'thread', 'box']), duration) },
    ],
  };
}

export const render = cozy(draw, { sun: [740, 90, 440, 280], color: '#b9c4ff', near: 'right' });

export const sounds = ({ duration }) => [{ name: 'purr', at: 0.4, gain: 0.33, until: duration }];
