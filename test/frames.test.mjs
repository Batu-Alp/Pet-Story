// Needs `npm run setup` once. Checks that a frame depends only on its time.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { openCapture } from '../src/lib/capture.mjs';
import { prepare } from '../src/lib/soundtrack.mjs';
import { openProject } from '../src/lib/project.mjs';

test('frames are the same in any order and on any page', { timeout: 240000 }, async () => {
  const project = openProject('examples/tarcin');
  await prepare(project);
  const capture = await openCapture(project);
  try {
    const sha = async (frame, t) => createHash('sha1').update(await frame(t)).digest('hex');
    const times = [0.5, 7.3, 22.4, 37, 49, 55, 66, 79.5, 91.6, 96, 106, 114.6, 118]; // every scene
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
