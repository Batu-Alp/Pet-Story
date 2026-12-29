// Clean, ironed and folded: the perfect bed.
import { blink, clamp, cruise, hash, lerp, pulse, smooth } from '../math.js';
import { INK, P, box, curve, group, n, path, stroke, wobble } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, curtains, pictures, plant, room, rug, windowFrame, windowView } from '../backdrops/room.js';
import { petHeadPoint, drawPet } from '../characters/pet.js';
import { cozy, heart, jump, landing, shadow } from './shared.js';

export const beats = ['ironed', 'nap'];
const BOARD = 640;
const PILE = 1080;
const Y = FLOOR + 14;

const board = () => shadow(1130, Y + 6, 330) + stroke(`M960 ${BOARD + 20}L1270 ${Y}M1290 ${BOARD + 20}L980 ${Y}`, INK, 25) + stroke(`M960 ${BOARD + 20}L1270 ${Y}M1290 ${BOARD + 20}L980 ${Y}`, '#a9aebc', 14) +
  shape(curve([P(800, BOARD + 2), P(850, BOARD - 16), P(1460, BOARD - 16), P(1474, BOARD + 4), P(1460, BOARD + 26), P(850, BOARD + 26)], true, 0.5), '#8fb0c4', 5) + stroke(`M860 ${BOARD + 14}H1450`, '#fff', 4, 'opacity=".3" stroke-dasharray="26 18"');
const iron = (x, y) => shape(curve([P(x - 66, y), P(x - 48, y - 30), P(x - 4, y - 48), P(x + 58, y - 46), P(x + 62, y)], true, 0.5), '#d0584a', 5) + stroke(`M${x - 18} ${y - 48}q14 -34 66 -22v22`, INK, 20) + stroke(`M${x - 18} ${y - 48}q14 -34 66 -22v22`, '#4d4768', 10) + stroke(`M${x - 62} ${y - 4}H${x + 60}`, '#e6e8ee', 8);
const hanger = (x, y, color) => stroke(`M${x} ${y}q0 -22 14 -22t10 -16M${x - 62} ${y + 34}L${x} ${y}L${x + 62} ${y + 34}`, INK, 5) +
  shape(wobble([P(x - 26, y + 14), P(x + 26, y + 14), P(x + 76, y + 40), P(x + 112, y + 130), P(x + 78, y + 142), P(x + 62, y + 100), P(x + 64, y + 226), P(x - 64, y + 226), P(x - 62, y + 100), P(x - 78, y + 142), P(x - 112, y + 130), P(x - 76, y + 40)], x, 2), color, 5) +
  stroke(`M${x - 26} ${y + 14}L${x} ${y + 44}L${x + 26} ${y + 14}M${x} ${y + 44}V${y + 222}`, INK, 3.5, 'opacity=".5"');

export const prepare = () => ({
  room: room({ wall: '#dccdb0', time: 'day', seed: 14 }) + windowView(420, 120, 380, 300, 'day') + windowFrame(420, 120, 380, 300) + curtains(420, 120, 380, 300, '#e0b060') +
    stroke('M1210 214H1700', INK, 15) + stroke('M1210 214H1700', '#a86a4b', 7) + hanger(1320, 254, '#fbf3e2') + hanger(1560, 254, '#8fb0c4') + pictures(930, 150) + rug(1010, 960, 640, 54, '#c8675a') + plant(270) + board() + iron(1380, BOARD - 16),
});

const CLOTHES = ['#7c8fb0', '#fbf3e2', '#c8675a', '#8fb59a', '#f2dcb4'];
/** Folded clothes; `press` 0..1 is the weight on them. */
function pile(press) {
  let y = BOARD - 16;
  let out = '';
  CLOTHES.forEach((c, i) => {
    const h = lerp(25, i > 2 ? 14 : 19, press);
    const w = 150 - i * 4 + press * i * 3;
    out += shape(curve([P(PILE - w, y - 2), P(PILE - w - 3, y - h / 2), P(PILE - w + 4, y - h), P(PILE, y - h + press * (i + 1) * 1.6), P(PILE + w - 4, y - h), P(PILE + w, y - h / 2), P(PILE + w - 3, y - 2), P(PILE, y)], true, 0.6), c, 4.5) + stroke(`M${PILE - w + 12} ${n(y - h / 2)}H${PILE + w - 40}`, INK, 2.5, 'opacity=".25"');
    y -= h;
  });
  return { art: out, top: y };
}

export function times(b) {
  const land = Math.max(b.nap.at(0.3), b.nap.start + 0.7);
  return { walk: [0.1, Math.max(b.ironed.at(0.6), 2)], leap: [land - 0.62, land], knead: [land + 0.3, land + 1.7], lie: [land + 1.75, land + 2.35] };
}

function draw({ t, duration, beat: b, cast, still }) {
  const m = times(b);
  const moved = cruise(t, ...m.walk, 0.16) * 860;
  const leap = clamp((t - m.leap[0]) / (m.leap[1] - m.leap[0]));
  const bounce = t > m.leap[1] ? Math.sin((t - m.leap[1]) * 15) * 0.25 * Math.exp(-(t - m.leap[1]) * 4) : 0;
  const press = smooth(t, m.leap[1] - 0.03, m.leap[1] + 0.14) * 0.9 + bounce;
  const { art, top } = pile(press + pulse(t, m.knead[0], m.knead[0] + 0.15, m.knead[1] - 0.15, m.knead[1]) * Math.sin(t * 16) * 0.05);
  const lie = smooth(t, ...m.lie);
  const knead = pulse(t, m.knead[0], m.knead[0] + 0.15, m.knead[1] - 0.15, m.knead[1]);
  const cosy = smooth(t, m.lie[1], m.lie[1] + 0.6);
  const crouch = pulse(t, m.leap[0] - 0.36, m.leap[0] - 0.05, m.leap[0], m.leap[0] + 0.12) + pulse(t, m.leap[1] - 0.05, m.leap[1] + 0.03, m.leap[1] + 0.12, m.leap[1] + 0.4);
  const wish = pulse(t, m.walk[1] - 0.2, m.walk[1] + 0.2, m.leap[0] - 0.1, m.leap[0] + 0.1);
  const cat = {
    time: t,
    x: -160 + moved + leap * (PILE - 712), y: jump(leap, Y + 6, (t < m.leap[1] ? BOARD - 141 : top) + 12, 90), scale: 1.05, leap: leap < 1 ? leap : 0, squash: landing(t, m.leap[1]) * 0.9, knead, travel: moved / 1.05, walk: pulse(t, m.walk[0], m.walk[0] + 0.1, m.walk[1] - 0.3, m.walk[1]),
    crouch: clamp(crouch) * 0.75, loaf: lie, breath: Math.sin(t * 2), headY: cosy * 8, headTilt: wish * Math.sin(t * 3) * 5 + cosy * 7, lookX: lerp(0.8, 0.15, lie), lookY: -wish * 0.9 + knead * 0.7,
    pupil: lerp(0.65, 1, wish), happy: Math.max(cosy, knead), lid: Math.max(blink(t, 19), lie * 0.4), tailUp: lerp(0.7, 0.05, lie), tailCurl: lerp(0.4, 0.9, lie), tailWave: t * 2.4, tailSwing: 0.3,
  };
  const hairs = Array.from({ length: 9 }, (_, i) => {
    const age = t - m.lie[0] - i * 0.12;
    if (age <= 0 || age > 2.2) return '';
    return stroke(`M${n(PILE - 140 + hash(i, 2) * 280 + age * 14)} ${n(top - 30 - Math.sin(age * 1.4) * 60 * hash(i, 3))}q7 -7 15 -2`, cast.pet.coat.shade, 3.5, `opacity="${n(1 - age / 2.2)}"`);
  }).join('');
  const near = smooth(t, m.walk[1] - 0.6, m.lie[1]);
  return {
    camera: { x: lerp(900, 1100, near), y: lerp(610, 560, near), zoom: lerp(1.14, 1.5, near) + 0.03 * smooth(t, m.lie[1], duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'actors', depth: 1, svg: (leap < 1 ? shadow(cat.x, Y + 8, 122 * (1 - leap)) : '') + art + drawPet(cat, cast.pet) + group(hairs) + heart(t, m.lie[1] + 0.4, petHeadPoint(cat, cast.pet, 60, -80)) },
    ],
  };
}

export const render = cozy(draw, { sun: [420, 120, 380, 300] });

export const sounds = ({ beat: b, duration }) => {
  const m = times(b);
  return [{ name: 'land-soft', at: m.leap[1], gain: 0.8 }, { name: 'purr', at: m.lie[1] + 0.2, gain: 0.33, until: duration }];
};
