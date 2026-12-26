// Funny habit: a new bed, but the cardboard box wins.
import { blink, clamp, cruise, lerp, pulse, smooth } from '../math.js';
import { INK, P, curve, ellipse, ellipsePath, group, n, path, stroke, wobble } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, curtains, pictures, plant, room, rug, shelf, windowFrame, windowView } from '../backdrops/room.js';
import { catHeadPoint, drawCat } from '../characters/cat.js';
import { heart, jump, shadow } from './shared.js';

export const beats = ['bed', 'box'];
const BED = 640;
const BOX = 1330;
const Y = FLOOR + 14;

const bed = () => shadow(BED, Y + 6, 200) + path(ellipsePath(BED, Y - 34, 186, 40), `fill="#c8675a" stroke="${INK}" stroke-width="5"`) + path(ellipsePath(BED, Y - 44, 142, 25), `fill="#fbeccd" stroke="${INK}" stroke-width="4"`) +
  shape(curve([P(BED - 186, Y - 34), P(BED - 120, Y - 18), P(BED, Y - 8), P(BED + 120, Y - 18), P(BED + 186, Y - 34), P(BED + 168, Y + 8), P(BED, Y + 22), P(BED - 168, Y + 8)], true, 0.8), '#d9786a', 5) +
  stroke(`M${BED - 90} ${Y - 46}q30 -12 60 0t60 0 60 0`, '#d9c3a0', 4) + group('<path d="M0 6C-12 6 -10 -5 0 -5C10 -5 12 6 0 6Z"/><circle cx="-11" cy="-8" r="4"/><circle cx="-4" cy="-13" r="4"/><circle cx="4" cy="-13" r="4"/><circle cx="11" cy="-8" r="4"/>', `translate(${BED} ${Y + 6})`, 'fill="#fbeccd"');

export const prepare = () => ({
  room: room({ wall: '#b9c4b4', time: 'day', seed: 5 }) + windowView(780, 120, 420, 310, 'day') + windowFrame(780, 120, 420, 310) + curtains(780, 120, 420, 310, '#c8675a') +
    shelf(300, 320) + pictures(1420, 180) + rug(980, 956, 700, 54, '#7c8fb0') + plant(1830) + bed(),
});

export const wobbleAt = (t, from) => (t > from ? Math.sin((t - from) * 17) * 4.5 * Math.exp(-(t - from) * 3) : 0);
export function carton(part, turn, x = BOX, y = Y, flaps = true) {
  const back = shape(wobble([P(-176, -168), P(176, -168), P(168, -10), P(-168, -10)], 31, 2), '#8f6248', 5);
  const front = shape(wobble([P(-184, -150), P(184, -150), P(176, 12), P(-176, 12)], 32, 2), '#cf9d66', 5) +
    (flaps ? shape(wobble([P(-184, -150), P(-250, -118), P(-236, -82), P(-180, -116)], 34, 2), '#dcae78', 5) + shape(wobble([P(184, -150), P(250, -122), P(238, -84), P(181, -116)], 35, 2), '#dcae78', 5) : '') +
    path(wobble([P(-24, -148), P(24, -148), P(23, 10), P(-23, 10)], 36, 1), 'fill="#e8c795"') + stroke('M64 -46h74M76 -26h48', INK, 4, 'opacity=".35"') +
    path('M-104 -40C-134 -62 -122 -88 -104 -72C-86 -88 -74 -62 -104 -40Z', 'fill="#c8675a" opacity=".8"');
  return group(part === 'back' ? back : front, `translate(${n(x)} ${n(y)}) rotate(${n(turn)})`);
}

export function times(b) {
  const land = Math.max(b.box.at(0.55), b.box.start + 1.9);
  return { arrive: [0.05, Math.max(b.bed.at(0.35), 1.6)], walk: [b.bed.at(0.85), land - 0.75], leap: [land - 0.58, land] };
}

export function render({ t, duration, beat: b, cast, still }) {
  const m = times(b);
  const first = cruise(t, ...m.arrive, 0.16) * 560;
  const second = cruise(t, ...m.walk, 0.16) * 680;
  const leap = clamp((t - m.leap[0]) / (m.leap[1] - m.leap[0]));
  const inside = smooth(t, m.leap[1] - 0.02, m.leap[1] + 0.3);
  const sniff = pulse(t, m.arrive[1] - 0.1, m.arrive[1] + 0.25, b.bed.at(0.62), b.bed.at(0.72));
  const no = pulse(t, b.bed.at(0.66), b.bed.at(0.74), b.bed.at(0.9), b.bed.end + 0.1);
  const joy = smooth(t, m.leap[1] + 0.9, m.leap[1] + 1.3);
  const walk = Math.max(pulse(t, m.arrive[0], m.arrive[0] + 0.1, m.arrive[1] - 0.35, m.arrive[1]), pulse(t, m.walk[0], m.walk[0] + 0.15, m.walk[1] - 0.3, m.walk[1]));
  const squash = pulse(t, m.leap[0] - 0.35, m.leap[0] - 0.05, m.leap[0], m.leap[0] + 0.1);
  const pop = pulse(t, m.leap[1], m.leap[1] + 0.1, m.leap[1] + 0.35, m.leap[1] + 0.75);
  const cat = {
    time: t,
    x: -210 + first + second + leap * (BOX - 1030 - 20), y: jump(leap, Y + 14, Y - 14, 210) + pop * 70, scale: 1.05,
    travel: (first + second) / 1.05, walk, crouch: squash * 0.8 + sniff * 0.35, sit: inside,
    headX: sniff * 22, headY: sniff * 44, headTilt: Math.sin(t * 13) * 9 * no + joy * Math.sin(t * 1.9) * 8, lookX: lerp(0.6, 0.1, Math.max(joy, no)), lookY: sniff * 0.7 - squash * 0.3,
    ears: no * 0.4, happy: joy, lid: Math.max(blink(t, 17), no * 0.45), pupil: lerp(0.7, 1, squash), breath: Math.sin(t * 2.1),
    tailUp: lerp(0.62, 0.9, inside), tailCurl: 0.5, tailWave: t * 3, tailSwing: 0.35,
  };
  const turn = wobbleAt(t, m.leap[1]);
  const near = smooth(t, m.walk[0], m.leap[1] + 0.5);
  const boxed = t > m.leap[0] + 0.32;
  // Inside, the pet shows only through the open top.
  const inBox = `<clipPath id="in-box"><rect x="-300" y="-400" width="2600" height="${Y - 150 + 400}"/><rect x="${BOX - 172}" y="${Y - 200}" width="344" height="194"/></clipPath>`;
  return {
    camera: { x: lerp(780, 1190, near), y: lerp(620, 640, near), zoom: lerp(1.22, 1.36, near) + 0.03 * smooth(t, m.leap[1], duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      {
        id: 'actors', depth: 1,
        svg: shadow(BOX, Y + 10, 215) + (boxed ? '' : shadow(cat.x + 8, Y + 14, 122 * (1 - leap))) + carton('back', turn) +
          (boxed ? inBox + group(drawCat(cat, cast.pet, 'pet'), '', 'clip-path="url(#in-box)"') + carton('front', turn) : carton('front', turn) + drawCat(cat, cast.pet, 'pet')) +
          heart(t, m.leap[1] + 1.1, catHeadPoint(cat, 70, -80)),
      },
    ],
  };
}

export const sounds = ({ beat: b, duration }) => {
  const m = times(b);
  return [{ name: 'carton', at: m.leap[1] - 0.02, gain: 0.75 }, { name: 'purr', at: m.leap[1] + 1, gain: 0.33, until: duration }];
};
