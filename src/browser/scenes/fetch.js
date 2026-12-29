// A ball in the park: waiting for it, racing after it and bringing it back.
import { blink, clamp, cruise, lerp, pulse, smooth } from '../math.js';
import { INK, P, ellipse, group, n, stroke } from '../draw.js';
import { PARK_GROUND, park } from '../backdrops/park.js';
import { drawPet, petHeadPoint } from '../characters/pet.js';
import { drawPerson } from '../characters/person.js';
import { heart, jump, shadow, turnRound } from './shared.js';

export const beats = ['ready', 'chase', 'back'];
export const prepare = () => park();

const Y = PARK_GROUND;
const PERSON = 560;
const NEAR = 890;     // the pet beside its person
const BOUND = 262;    // ground covered in one leap
const FAR = NEAR + BOUND * 5;
const S = 1.05;

const times = (b) => {
  const thrown = b.chase.start - 0.35;
  const start = thrown + 0.45;
  const caught = Math.max(b.chase.end - 0.1, start + 2.1);
  const home = [caught + 0.75, Math.max(b.back.at(0.5), caught + 2.9)];
  return { thrown, start, caught, home };
};

const ballArt = (x, y, turn, color) => group(ellipse(0, 0, 19, 19, `fill="${color}" stroke="${INK}" stroke-width="4.5"`) + stroke('M-14 -9Q0 0 -14 10M14 -9Q0 0 14 10', '#fffaf0', 3.6) + ellipse(-5, -9, 5, 3.4, 'fill="#fff" opacity=".6"'), `translate(${n(x)} ${n(y)}) rotate(${n(turn)})`);

/** Flies in an arc, then bounces lower and lower to a stop. */
function flying(p, from) {
  const x = lerp(from.x, FAR + 104, 1 - (1 - p) ** 1.5);
  const floor = Y - 17;
  if (p < 0.5) return P(x, jump(p / 0.5, from.y, floor, 330));
  if (p < 0.74) return P(x, floor - Math.sin(((p - 0.5) / 0.24) * Math.PI) * 120);
  if (p < 0.9) return P(x, floor - Math.sin(((p - 0.74) / 0.16) * Math.PI) * 44);
  return P(x, floor);
}

export function render({ t, duration, beat: b, cast, config, still }) {
  const m = times(b);
  const out = cruise(t, m.start, m.caught, 0.16) * (FAR - NEAR);
  const back = cruise(t, ...m.home, 0.14) * (FAR - NEAR);
  const racing = t > m.start && t < m.caught;
  const stride = (out / BOUND) % 1;
  const sat = Math.max(1 - smooth(t, m.thrown - 0.25, m.thrown + 0.1), smooth(t, m.home[1], m.home[1] + 0.4));
  const eager = 1 - smooth(t, m.thrown, m.thrown + 0.2);
  const love = smooth(t, m.home[1] + 0.35, m.home[1] + 1);
  const grab = pulse(t, m.caught - 0.15, m.caught + 0.1, m.caught + 0.2, m.caught + 0.5);
  const trot = pulse(t, m.home[0], m.home[0] + 0.15, m.home[1] - 0.3, m.home[1]);
  const facing = t < m.caught ? turnRound(t, m.thrown + 0.05, -1, 1) : turnRound(t, m.caught + 0.35, 1, -1);
  const pet = {
    time: t,
    x: NEAR + out - back, y: Y - (racing ? Math.sin(stride * Math.PI) * 30 : 0), scale: S, facing, sit: sat, travel: back / S, walk: trot,
    leap: racing ? stride : 0, squash: eager * Math.max(0, Math.sin(t * 6)) * 0.25,
    headX: grab * 30, headY: grab * 88 + love * 4, headTilt: grab * 22 + eager * Math.sin(t * 1.9) * 9 + love * (5 + Math.sin(t * 2.3) * 5),
    lookX: lerp(0.65, 0.4, love), lookY: -0.8 * eager, lid: blink(t, 14), happy: love, pupil: 1, breath: Math.sin(t * 5),
    mouth: racing || (t < m.thrown && b.ready.at(0.3) < t) ? 0.7 : 0, ears: racing ? 0.55 : -0.2 * eager, tailUp: 0.85, tailCurl: 0.5, tailWave: t * 6, tailSwing: 0.5,
  };
  const wind = pulse(t, m.thrown - 0.9, m.thrown - 0.35, m.thrown - 0.12, m.thrown + 0.02);
  const throwing = smooth(t, m.thrown - 0.12, m.thrown + 0.1) * (1 - smooth(t, m.thrown + 0.7, m.thrown + 1.2));
  const kneel = smooth(t, m.home[1] - 0.7, m.home[1] + 0.2);
  const held = P(PERSON + 118 - wind * 26 + throwing * 40, Y - 436 - wind * 84 - throwing * 20 + Math.sin(t * 3) * 7 * eager);
  const s = (Math.sin(t * 2.3) + 1) / 2;
  const head = petHeadPoint(pet, cast.pet, lerp(6, 30, s), lerp(-58, -48, s));
  const hand = P(lerp(held.x, head.x, kneel) - Math.sin(kneel * Math.PI) * 20, lerp(held.y, head.y, kneel) - Math.sin(kneel * Math.PI) * 60);
  const person = drawPerson({
    x: PERSON, y: Y + 8, scale: 0.98, facing: 1, crouch: kneel, hand, reach: Math.max(1 - smooth(t, m.thrown + 0.6, m.thrown + 1.2), smooth(t, m.home[1] - 0.2, m.home[1] + 0.4)),
    lean: throwing * 10 - wind * 8, lookX: 0.85, lookY: lerp(lerp(0.45, 0, smooth(t, m.thrown, m.thrown + 0.4)), 0.8, kneel), lid: blink(t, 41, 3.6), smile: 1, breath: Math.sin(t * 1.7), scarfWave: t * 2, headTilt: love * 5,
  }, cast.person);

  const color = config.ball ?? '#e5605a';
  const mouth = petHeadPoint(pet, cast.pet, 24, 44);
  const flight = clamp((t - m.thrown) / Math.max(1.7, m.caught - m.thrown - 0.35));
  const palm = P(held.x + 4, held.y - 24);
  const air = flight > 0 ? flying(flight, palm) : palm;
  const ball = t < m.caught + 0.05 ? air : mouth;
  // Tufts of grass fly up behind the paws.
  const dust = racing ? [0, 1, 2].map((i) => {
    const p = (stride + i / 3) % 1;
    return stroke(`M${n(pet.x - 110 - p * 80 - i * 16)} ${n(Y - 4 - Math.sin(p * Math.PI) * (26 + i * 10))}l-7 -9`, i % 2 ? '#5f8a4c' : '#b99a62', 5, `opacity="${n(1 - p)}"`);
  }).join('') : '';
  const lag = NEAR + cruise(t - 0.1, m.start, m.caught, 0.16) * (FAR - NEAR) - cruise(t - 0.1, ...m.home, 0.14) * (FAR - NEAR);
  const away = smooth(lag, NEAR, NEAR + 520);
  const zoom = lerp(lerp(1.24, 1.1, smooth(t, m.thrown, m.start + 0.6)), 1.5, smooth(t, m.home[1] - 0.9, m.home[1] + 0.8)) + 0.03 * smooth(t, m.home[1], duration);
  return {
    camera: { x: lerp(780, lag + 90, away), y: lerp(610, 672, smooth(t, m.home[1] - 0.9, m.home[1] + 0.8)), zoom },
    layers: [
      { id: 'sky', depth: 0.25, svg: still.sky },
      { id: 'trees', depth: 0.7, svg: still.trees },
      { id: 'ground', depth: 1, svg: still.ground },
      {
        id: 'actors', depth: 1,
        svg: shadow(PERSON + kneel * 14, Y + 8, 92 + kneel * 48) + shadow(pet.x + 4, Y, racing ? 96 : 116, 0.26) + (t < m.caught ? shadow(ball.x, Y - 2, 20, flight > 0 ? 0.24 : 0) : '') +
          dust + person.body + drawPet(pet, cast.pet) + person.arm + ballArt(ball.x, ball.y, t > m.thrown && t < m.caught ? flight * 1100 : 0, color) +
          heart(t, m.home[1] + 0.9, petHeadPoint(pet, cast.pet, 40, -90)) + heart(t, m.home[1] + 1.7, petHeadPoint(pet, cast.pet, 60, -70)),
      },
    ],
  };
}

export const sounds = ({ beat: b }) => {
  const m = times(b);
  return [
    { name: 'meow', at: b.ready.at(0.35), gain: 0.26 }, { name: 'leaves', at: m.start + 0.1, gain: 0.5 }, { name: 'leaves', at: m.start + 1.2, gain: 0.45 },
    { name: 'land-soft', at: m.caught, gain: 0.4 }, { name: 'meow-short', at: m.home[1] + 0.9, gain: 0.2 },
  ];
};
