import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTiming, readingTime } from '../src/lib/timing.mjs';

const story = {
  video: { fps: 30 },
  scenes: [
    { id: 'a', leadIn: 1, pause: 0.5, tail: 1, lines: [{ id: '1', beat: 'x' }, { id: '2', beat: 'y' }] },
    { id: 'b', leadIn: 0.5, tail: 0.5, lines: [{ id: '1', beat: 'x' }] },
  ],
};

test('lines follow each other and scenes fit whole frames', () => {
  const timing = buildTiming(story, { 'a/1': 2, 'a/2': 3.01, 'b/1': 1 });
  const [a, b] = timing.scenes;
  assert.deepEqual([a.lines[0].start, a.lines[0].end, a.lines[1].start], [1, 3, 3.5]);
  assert.ok(Math.abs(a.duration * 30 - Math.round(a.duration * 30)) < 1e-6);
  assert.ok(a.duration >= a.lines[1].end + 1);
  assert.equal(b.start, a.duration);
  assert.equal(timing.frames, Math.round(timing.duration * 30));
});

test('a longer recording moves what follows it', () => {
  const short = buildTiming(story, { 'a/1': 2, 'a/2': 3, 'b/1': 1 });
  const long = buildTiming(story, { 'a/1': 5, 'a/2': 3, 'b/1': 1 });
  assert.equal(long.scenes[0].lines[1].start - short.scenes[0].lines[1].start, 3);
  assert.ok(Math.abs(long.duration - short.duration - 3) < 1 / 30 + 1e-9);
});

test('reading time grows with the text, within limits', () => {
  assert.equal(readingTime('Kısa.'), 2.4);
  assert.ok(readingTime('Tarçın sokakta yapayalnızdı, kimse yoktu.') > readingTime('Tarçın sokakta yapayalnızdı.'));
  assert.equal(readingTime('a'.repeat(500)), 7);
});

test('missing audio is reported', () => {
  assert.throws(() => buildTiming(story, { 'a/1': 2, 'b/1': 1 }), /a\/2/);
});
