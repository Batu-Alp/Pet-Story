// A parcel arrives. The box belongs to the pet.
import { blink, clamp, cruise, lerp, pulse, smooth } from '../math.js';
import { INK, P, group, path, wobble } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, door, pictures, plant, room, rug, shelf } from '../backdrops/room.js';
import { petHeadPoint, drawPet } from '../characters/pet.js';
import { drawPerson } from '../characters/person.js';
import { carton, wobbleAt } from './box.js';
import { burst, cozy, heart, jump, landing, shadow } from './shared.js';

export const beats = ['arrive', 'claim'];
const Y = FLOOR + 14;
const BOX = 1010;
const HOLD = 0.8; // size of the box

export const prepare = () => ({ room: room({ wall: '#c9cdb8', seed: 15 }) + door(330) + pictures(760, 190) + shelf(1230, 330) + rug(1080, 960, 660, 56, '#c8675a') + plant(1770) });

const lids = (x, y, open) => group(
  shape(wobble([P(-184, -150), P(0, -150), P(0, -172), P(-176, -170)], 41, 1.5), '#dcae78', 5) + shape(wobble([P(184, -150), P(0, -150), P(0, -172), P(176, -170)], 42, 1.5), '#dcae78', 5) +
  path(wobble([P(-24, -172), P(24, -172), P(24, -148), P(-24, -148)], 43, 1), `fill="#e8c795" stroke="${INK}" stroke-width="3"`), `translate(${x} ${y}) scale(${HOLD})`, `opacity="${1 - open}"`);

export function times(b) {
  const down = Math.max(b.arrive.at(0.75), 2.3);
  const land = Math.max(b.claim.at(0.4), down + 1.6);
  return { walk: [0.1, down - 0.7], down: [down - 0.7, down], open: [down + 0.15, down + 0.45], run: [land - 1.7, land - 0.62], leap: [land - 0.56, land] };
}

function draw({ t, duration, beat: b, cast, still }) {
  const m = times(b);
  const walked = cruise(t, ...m.walk, 0.16) * 330;
  const lower = smooth(t, ...m.down);
  const stand = smooth(t, m.open[1], m.open[1] + 0.8);
  const crouch = lower * (1 - stand);
  const px = 420 + walked;
  const bx = lerp(px + 168, BOX, lower);
  const by = lerp(Y - 170, Y, lower ** 1.3) - Math.abs(Math.sin((walked / 0.95 / 270) * Math.PI * 2)) * 6 * (1 - lower);
  const open = smooth(t, ...m.open);
  const run = cruise(t, ...m.run, 0.14) * 620;
  const leap = clamp((t - m.leap[0]) / (m.leap[1] - m.leap[0]));
  const inside = smooth(t, m.leap[1] - 0.02, m.leap[1] + 0.3);
  // Ducks out of sight, then pops up again.
  const duck = pulse(t, m.leap[1] + 0.45, m.leap[1] + 0.7, m.leap[1] + 1.15, m.leap[1] + 1.35);
  const joy = smooth(t, m.leap[1] + 1.4, m.leap[1] + 1.7);
  const pop = pulse(t, m.leap[1], m.leap[1] + 0.1, m.leap[1] + 0.35, m.leap[1] + 0.75);
  const cat = {
    time: t,
    x: 1960 - run - leap * (1340 - BOX - 14), y: jump(leap, Y + 12, Y - 10, 190) + pop * 60 + duck * 112, scale: 0.98, leap: leap < 1 ? leap : 0, squash: landing(t, m.leap[1] + 1.35) * -0.5, facing: -1, travel: run / 0.98, walk: pulse(t, m.run[0], m.run[0] + 0.1, m.run[1] - 0.2, m.run[1]),
    sit: inside, crouch: pulse(t, m.leap[0] - 0.25, m.leap[0] - 0.04, m.leap[0], m.leap[0] + 0.1) * 0.7, lookX: lerp(0.8, 0, joy), headTilt: joy * Math.sin(t * 1.9) * 8, happy: joy, lid: blink(t, 18), pupil: 1,
    breath: Math.sin(t * 2.2), tailUp: lerp(0.7, 0.92, inside), tailCurl: 0.5, tailWave: t * 3, tailSwing: 0.35,
  };
  const hands = P(bx - 96, by - 74);
  const surprise = smooth(t, m.leap[1] - 0.1, m.leap[1] + 0.4);
  const person = drawPerson({
    x: px, y: Y, scale: 0.95, indoor: true, travel: walked / 0.95, walk: pulse(t, m.walk[0], m.walk[0] + 0.1, m.walk[1] - 0.3, m.walk[1]), crouch, hand: hands, farHand: P(bx - 40, by - 30), reach: 1 - stand,
    lookX: 0.85, lookY: lerp(0.35, 0.8, lower), lid: blink(t, 27, 3.6), smile: lerp(0.4, 1, surprise), breath: Math.sin(t * 1.7), headTilt: surprise * 9,
  }, cast.person);
  const turn = wobbleAt(t, m.leap[1]) + duck * Math.sin(t * 24) * 1.2;
  const boxed = t > m.leap[0] + 0.3;
  const top = Y - 150 * HOLD;
  const clip = `<clipPath id="in-parcel"><rect x="-300" y="-400" width="2600" height="${top + 400}"/><rect x="${BOX - 172 * HOLD}" y="${top - 40}" width="${344 * HOLD}" height="152"/></clipPath>`;
  const part = (which) => group(carton(which, turn, 0, 0, open > 0.5), `translate(${bx} ${by}) scale(${HOLD})`);
  const animal = drawPet(cat, cast.pet);
  const near = smooth(t, m.down[0], m.leap[1] + 0.4);
  return {
    camera: { x: lerp(820, 1010, near), y: lerp(580, 640, near), zoom: lerp(1.16, 1.4, near) + 0.03 * smooth(t, m.leap[1], duration) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      {
        id: 'actors', depth: 1,
        svg: shadow(px, Y, 96) + shadow(bx, Y + 6, 176 * lerp(0.5, 1, lower)) + (boxed ? '' : shadow(cat.x, Y + 12, 116 * (1 - leap))) + person.body + part('back') +
          (boxed ? clip + group(animal, '', 'clip-path="url(#in-parcel)"') + part('front') : part('front') + (open < 1 ? lids(bx, by, open) : '')) + person.arm + (boxed ? '' : animal) +
          burst(t, m.leap[1] + 1.3, petHeadPoint(cat, cast.pet, 0, -10), [-150, -120, -90, -60, -30], 84, 0.5) + heart(t, m.leap[1] + 1.8, petHeadPoint(cat, cast.pet, 70, -80)),
      },
    ],
  };
}

export const render = cozy(draw, { near: 'right' });

export const sounds = ({ beat: b, duration }) => {
  const m = times(b);
  return [{ name: 'latch', at: 0.1, gain: 0.4 }, ...[0.6, 1.1].map((at) => ({ name: 'step', at, gain: 0.4 })), { name: 'thud', at: m.down[1] - 0.05, gain: 0.45 }, { name: 'carton', at: m.open[0], gain: 0.4 }, { name: 'carton', at: m.leap[1] - 0.02, gain: 0.75 }, { name: 'meow-short', at: m.leap[1] + 1.35, gain: 0.22 }, { name: 'purr', at: m.leap[1] + 1.9, gain: 0.33, until: duration }];
};
