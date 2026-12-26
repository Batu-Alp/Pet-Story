// First day: the pet hides behind the sofa until it smells the food.
import { blink, clamp, cruise, lerp, pulse, smooth } from '../math.js';
import { INK, P, box, group, path, stroke } from '../draw.js';
import { shape } from '../backdrops/parts.js';
import { FLOOR, bowl, bowlFront, curtains, pictures, plant, room, rug, shelf, sofa, sofaArms, windowFrame, windowView } from '../backdrops/room.js';
import { CAT_STRIDE, drawCat } from '../characters/cat.js';
import { drawPerson } from '../characters/person.js';
import { shadow } from './shared.js';

export const beats = ['hide', 'food'];
const SOFA = 640;
const BOWL = 1370;

export const prepare = () => ({
  room: room({ wall: '#cfd0b4', time: 'day', seed: 2 }) + windowView(440, 130, 400, 300, 'day') + windowFrame(440, 130, 400, 300) + curtains(440, 130, 400, 300, '#d9a256') +
    shelf(1080, 300) + pictures(1500, 170) + rug(640, 940, 520, 58, '#5f908d') + plant(1790),
  sofa: sofa(SOFA) + sofaArms(SOFA),
});

const book = (x, y) => shape(box(x - 6, y - 58, 78, 84, 3, 1.5), '#c8675a', 4.5) + path(box(x + 66, y - 52, 8, 72, 4, 1), 'fill="#fff6e0"') + stroke(`M${x + 14} ${y - 34}h36M${x + 14} ${y - 18}h24`, '#fbeccd', 4) + stroke(`M${x + 6} ${y - 56}v80`, INK, 3, 'opacity=".35"');

export function render({ t, beat: b, cast, still }) {
  const sneak = [b.food.at(0.05), Math.max(b.food.at(0.62), b.food.at(0.05) + 2.2)];
  // Two peeks from behind the armrest, then out along the floor.
  const peek = pulse(t, b.hide.at(0.12), b.hide.at(0.26), b.hide.at(0.48), b.hide.at(0.54)) * 108 + smooth(t, b.hide.at(0.72), b.hide.at(0.9)) * 122;
  const moved = cruise(t, ...sneak, 0.2) * 372;
  const walk = pulse(t, sneak[0], sneak[0] + 0.15, sneak[1] - 0.35, sneak[1]);
  const eat = smooth(t, sneak[1] - 0.1, sneak[1] + 0.45);
  const chew = Math.sin((t - sneak[1]) * 11) * eat;
  const shy = 1 - smooth(t, sneak[0], sneak[1]);
  const cat = {
    time: t,
    x: 752 + peek + moved, y: FLOOR + lerp(-16, 12, smooth(t, sneak[0], sneak[0] + 0.7)), scale: 1,
    travel: peek + moved + CAT_STRIDE * 0.1, walk,
    crouch: lerp(0.35, 0.72, shy) + eat * 0.25, headX: eat * 34, headY: eat * (62 + chew * 3.5), headTilt: eat * 7 + (1 - eat) * pulse(t, b.hide.at(0.2), b.hide.at(0.3), b.hide.at(0.4), b.hide.at(0.48)) * -9,
    lookX: lerp(0.7, 0.25, pulse(t, b.hide.at(0.75), b.hide.at(0.82), b.hide.at(0.92), b.hide.end)), lookY: eat * 0.8,
    ears: shy * 0.45 + eat * 0.15, pupil: lerp(0.65, 1, shy), lid: Math.max(blink(t, 8), eat * 0.35), breath: Math.sin(t * 2.8),
    tailUp: lerp(0.1, 0.55, 1 - shy), tailWave: t * 2.8, tailSwing: 0.3,
  };
  const notice = smooth(t, b.food.at(0.4), b.food.at(0.6));
  const hands = P(SOFA + 60, FLOOR - 268);
  const person = drawPerson({
    x: SOFA - 80, y: FLOOR + 14, scale: 0.92, seat: 1, indoor: true, hand: P(hands.x, hands.y + 14), farHand: P(hands.x + 34, hands.y), reach: 1,
    lookX: lerp(0.6, 0.95, notice), lookY: lerp(0.8, 0.35, notice), smile: lerp(0.35, 1, notice), lid: blink(t, 31, 3.5), breath: Math.sin(t * 1.6), headTilt: notice * 4,
  }, cast.person);
  const c = cat.x > 860;
  const animal = shadow(cat.x + 10, cat.y, c ? 120 : 0) + drawCat(cat, cast.pet, 'pet');
  const near = smooth(t, b.food.at(0.1), b.food.at(0.8));
  return {
    camera: { x: lerp(900, 1130, near), y: lerp(560, 650, near), zoom: lerp(1.1, 1.36, near) },
    layers: [
      { id: 'room', depth: 1, svg: still.room },
      { id: 'behind', depth: 1, svg: bowl(BOWL, FLOOR + 18, clamp(1 - eat * 0.15)) + animal },
      { id: 'sofa', depth: 1, svg: still.sofa },
      {
        id: 'actors', depth: 1,
        svg: person.body + group(book(hands.x, hands.y)) + person.arm + bowlFront(BOWL, FLOOR + 18),
      },
    ],
  };
}

export const sounds = ({ beat: b, duration }) => {
  const arrive = Math.max(b.food.at(0.62), b.food.at(0.05) + 2.2);
  const bites = [];
  for (let t = arrive + 0.5, i = 0; t < duration - 0.6; t += 0.62, i++) bites.push({ name: `crunch-${(i % 3) + 1}`, at: t, gain: 0.65 });
  return bites;
};
