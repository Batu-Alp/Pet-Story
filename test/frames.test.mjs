// Needs `npm run setup` once. Checks that a frame depends only on its time.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { openCapture } from '../src/lib/capture.mjs';
import { prepare } from '../src/lib/soundtrack.mjs';
import { openProject } from '../src/lib/project.mjs';

const MOMENTS = { // every scene
  'examples/tarcin': [0.5, 7.3, 22.4, 37, 49, 55, 66, 79.5, 91.6, 96, 106, 114.6, 118],
  'examples/hazel': [3, 9, 13, 16.5, 24, 31, 40, 47, 52, 55, 58, 62, 70, 78, 86, 92],
  'test/scenes': [3, 9.5, 14, 22, 29, 34, 42, 50, 56, 61, 68, 73, 77, 84],
};

for (const [name, times] of Object.entries(MOMENTS)) test(`frames are the same in any order and on any page: ${name}`, { timeout: 240000 }, async () => {
  const project = openProject(name);
  await prepare(project);
  const capture = await openCapture(project);
  try {
    const sha = async (frame, t) => createHash('sha1').update(await frame(t)).digest('hex');
    const [one, two] = [await capture.openPage(), await capture.openPage()];
    const forward = {};
    const backward = {};
    for (const t of times) forward[t] = await sha(one, t);
    for (const t of [...times].reverse()) backward[t] = await sha(two, t);
    assert.deepEqual(forward, backward);
    assert.equal(new Set(Object.values(forward)).size, times.length);
  } finally {
    await capture.close();
  }
});
