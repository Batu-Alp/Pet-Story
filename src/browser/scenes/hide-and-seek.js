// Hide and seek behind the sofa, a playful fight with a hand, then peace.
import { TAU, blink, cruise, lerp, pulse, smooth } from '../math.js';
import { P, n, stroke } from '../draw.js';
import { FLOOR, curtains, pictures, plant, room, rug, shelf, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { petHeadPoint, drawPet } from '../characters/pet.js';
import { drawPerson } from '../characters/person.js';
import { cozy, heart, shadow } from './shared.js';

export const beats = ['hide', 'bite', 'love'];
const SOFA = 640;
const Y = FLOOR + 12;
const NEAR = 1120;
const PERSON = 1500;
const COLOR = '#8a86ad';

export const prepare = () => ({
  room: room({ wall: '#d3c7a4', time: 'day', seed: 17 }) + windowView(440, 130, 400, 300, 'day') + windowFrame(440, 130, 400, 300) + curtains(440, 130, 400, 300, '#5f908d') + shelf(1000, 300) + pictures(1500, 170) + rug(1180, 956, 560, 56, '#c8675a') + plant(1840),
  sofa: sofa(SOFA, COLOR) + sofaArms(SOFA, COLOR),
});

function draw({ t, duration, beat: b, cast, still }) {
  const go = [b.bite.start - 0.75, Math.max(b.bite.at(0.2), b.bite.start + 0.6)];
  const peek = pulse(t, b.hide.at(0.1), b.hide.at(0.2), b.hide.at(0.36), b.hide.at(0.42)) * 116 + pulse(t, b.hide.at(0.62), b.hide.at(0.74), duration + 1, duration + 2) * 116;
  // The wiggle before the pounce.
  const wiggle = pulse(t, go[0] - 0.9, go[0] - 0.7, go[0] - 0.1, go[0]);
  const run = cruise(t, ...go, 0.2) * (NEAR - 868);
  const fight = pulse(t, go[1] - 0.1, go[1] + 0.15, b.love.start - 0.2, b.love.start + 0.15);
  const love = smooth(t, b.love.at(0.15), b.love.at(0.45));
  const beat = (t - go[1]) * 2.1;
  // Alternates between a slap with the paw and a careful bite.
  const phase = ((beat % 2) + 2) % 2;
  const slap = fight * pulse(phase, 0.05, 0.35, 0.5, 0.85);
  const bite = fight * pulse(phase, 1, 1.3, 1.7, 1.98);
  const offered = P(PERSON - 142, Y - 134);
  const jerk = bite * Math.sin(t * 38) * 3 + slap * 9;
  const cat = {
    time: t,
    x: 752 + peek + run + wiggle * Math.sin(t * 25) * 5, squash: wiggle * 0.45 + slap * 0.2, y: lerp(FLOOR - 16, Y, smooth(t, go[0], go[0] + 0.5)), scale: 1.08, travel: (peek + run) / 1.08, walk: pulse(t, go[0], go[0] + 0.12, go[1] - 0.25, go[1]),
    crouch: lerp(0.65, 0.1, smooth(t, go[0], go[1])) + fight * 0.15, breath: Math.sin(t * 2.6), paw: P((offered.x - 34 - NEAR) / 1.08, -112), pawReach: slap,
    headX: bite * 34 + love * (10 + Math.sin(t * 2.3) * 5), headY: bite * 8 - love * 4, headTilt: bite * (10 + Math.sin(t * 24) * 4) + love * (8 + Math.sin(t * 2.3) * 7) + (1 - smooth(t, go[0], go[1])) * 7 * Math.sin(t * 1.7),
    lookX: lerp(0.75, 0.5, love), lookY: -0.2 * fight, ears: fight * 0.6 + (1 - smooth(t, go[0], go[1])) * 0.2, lid: Math.max(blink(t, 25), bite * 0.4), pupil: 1, happy: love, mouth: Math.max(0, bite * 0.8),
    tailUp: lerp(0.4, 0.9, love), tailCurl: 0.6, tailWave: t * lerp(5, 2.6, love), tailSwing: lerp(0.5, 0.3, love),
  };
  const down = smooth(t, b.bite.start - 0.7, b.bite.start + 0.1);
  const search = 1 - down;
  const s = (Math.sin(t * 2.3) + 1) / 2;
  const onHead = petHeadPoint(cat, cast.pet, lerp(6, 32, s), lerp(-56, -47, s));
  const hand = P(lerp(offered.x + jerk, onHead.x, love) + Math.sin(love * Math.PI) * 30, lerp(offered.y + Math.sin(t * 7) * 6 * fight, onHead.y, love) - Math.sin(love * Math.PI) * 90);
  const person = drawPerson({
    x: PERSON, y: Y + 8, scale: 0.98, facing: -1, indoor: true, crouch: down, hand: P(lerp(PERSON - 62, hand.x, down), lerp(Y - 446, hand.y, down)), reach: Math.max(smooth(t, 0.3, 0.8) * search, down),
    // Looks everywhere but at the sofa's edge.
    lookX: lerp(Math.sin(t * 1.5) * 0.9 - 0.1, 0.8, down), lookY: lerp(-0.25 + Math.sin(t * 0.9) * 0.3, 0.7, down), headTilt: search * Math.sin(t * 1.5) * 5 + love * 5, lid: blink(t, 37, 3.6), smile: lerp(0.6, 1, Math.max(love, fight)), breath: Math.sin(t * TAU * 0.27),
  }, cast.person);
  const pow = slap > 0.6 ? [-60, -20, 20].map((a) => {
    const [c, q] = [Math.cos((a * Math.PI) / 180 - 1.2), Math.sin((a * Math.PI) / 180 - 1.2)];
    return stroke(`M${n(offered.x - 16 + c * 34)} ${n(offered.y - 6 + q * 34)}L${n(offered.x - 16 + c * 56)} ${n(offered.y - 6 + q * 56)}`, '#fff6e0', 7);
  }).join('') : '';
  const near = smooth(t, b.bite.start - 0.6, b.bite.at(0.5));
  return {
    camera: { x: lerp(1080, 1255, near), y: lerp(580, 672, near), zoom: lerp(1.14, 1.5, near) + 0.03 * smooth(t, b.love.start, duration) },
    // The cat stays behind the sofa's layer throughout, so it can slip out without jumping forward.
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'behind', depth: 1, svg: (t < go[0] ? '' : shadow(cat.x + 6, Y, 124)) + drawPet(cat, cast.pet) },
      { id: 'sofa', depth: 1, svg: still.sofa },
      { id: 'actors', depth: 1, svg: shadow(PERSON - down * 14, Y, 92 + down * 48) + person.body + person.arm + pow + heart(t, b.love.at(0.4), petHeadPoint(cat, cast.pet, -50, -100)) + heart(t, b.love.at(0.75), petHeadPoint(cat, cast.pet, -60, -80)) },
    ],
  };
}

export const render = cozy(draw, { sun: [440, 130, 400, 300] });

export const sounds = ({ beat: b, duration }) => [
  { name: 'step', at: 0.6, gain: 0.3 }, { name: 'step', at: 1.3, gain: 0.3 }, { name: 'meow-short', at: Math.max(b.bite.at(0.2), b.bite.start + 0.6) + 0.1, gain: 0.22 }, { name: 'land-soft', at: b.bite.at(0.6), gain: 0.4 }, { name: 'purr', at: b.love.at(0.25), gain: 0.33, until: duration },
];
