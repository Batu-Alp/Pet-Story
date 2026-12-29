// The pet of a story, whatever animal it is. Scenes only use this file.
import { STRIDE, drawAnimal, drawCurled, headPoint } from './animal.js';
import { cat } from './cat.js';
import { dog } from './dog.js';

export const KINDS = { cat, dog };
export const PET_STRIDE = STRIDE;

const kindOf = (look) => {
  if (!KINDS[look.type]) throw new Error(`Unknown pet type: ${look.type}. Known: ${Object.keys(KINDS).join(', ')}`);
  return KINDS[look.type];
};

/** "size" in story.json makes a pet larger or smaller; its steps still cover the same ground. */
function sized(pose, { size = 1 }) {
  if (size === 1) return pose;
  return {
    ...pose, scale: (pose.scale ?? 1) * size, travel: (pose.travel ?? 0) / size,
    ...(pose.paw && { paw: { x: pose.paw.x / size, y: pose.paw.y / size } }),
  };
}

export const drawPet = (pose, look, id = 'pet') => drawAnimal(sized(pose, look), look, id, kindOf(look));
export const drawCurledPet = (pose, look, id = 'pet') => drawCurled(sized(pose, look), look, id, kindOf(look));

/** World position of a point given relative to the centre of the pet's head. */
export const petHeadPoint = (pose, look, x = 0, y = 0) => headPoint(sized(pose, look), x, y, look.headScale ?? 1);
