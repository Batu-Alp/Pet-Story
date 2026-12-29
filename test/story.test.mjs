import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { SCENES } from '../src/browser/scenes/index.js';
import { listEffects } from '../src/lib/effects.mjs';
import { ROOT } from '../src/lib/env.mjs';
import { openProject } from '../src/lib/project.mjs';
import { buildTiming, readingTime } from '../src/lib/timing.mjs';

const { story, dir } = openProject('examples/tarcin');
const hazel = openProject('examples/hazel');
const rest = openProject('test/scenes');
const timingFor = (stretch = 1, tale = story) => buildTiming(tale, Object.fromEntries(tale.scenes.flatMap((s) =>
  s.lines.map((l) => [`${s.id}/${l.id}`, (l.seconds ?? readingTime(l.text)) * stretch]))));

test('the examples and the test story use every scene type, with known beats and photos', () => {
  assert.deepEqual([...new Set([...story.scenes, ...hazel.story.scenes, ...rest.story.scenes].map((s) => s.type))].sort(), Object.keys(SCENES).sort());
  for (const project of [{ story, dir }, hazel, rest]) for (const scene of project.story.scenes) {
    const kind = SCENES[scene.type];
    for (const line of scene.lines) assert.ok(kind.beats.includes(line.beat), `${scene.id}: ${line.beat}`);
    for (const file of kind.photoFiles?.(scene) ?? []) assert.ok(existsSync(resolve(project.dir, file)), file);
  }
});

for (const [name, tale] of [['tarcin', story], ['hazel', hazel.story], ['scenes', rest.story]]) test(`effects exist and stay inside the video: ${name}`, () => {
  const timing = timingFor(1, tale);
  const effects = listEffects(tale, timing);
  assert.ok(effects.length > 15);
  for (const s of effects) {
    assert.ok(existsSync(join(ROOT, 'assets/sounds', `${s.name}.ogg`)), s.name);
    assert.ok(s.at >= 0 && s.at < timing.duration);
    if (s.until) assert.ok(s.until > s.at && s.until <= timing.duration + 1e-9);
  }
});

test('the crash follows its line when timing changes', () => {
  for (const stretch of [1, 2]) {
    const timing = timingFor(stretch);
    const cup = timing.scenes.find((s) => s.id === 'cup');
    const crash = listEffects(story, timing).find((s) => s.name === 'crash');
    assert.ok(Math.abs(crash.at - cup.start - cup.lines.find((l) => l.beat === 'crash').start) < 1e-9);
  }
});

test('a dog barks and never purrs', () => {
  const names = listEffects(hazel.story, timingFor(1, hazel.story)).map((s) => s.name);
  assert.ok(names.some((n) => n.startsWith('bark')));
  assert.ok(!names.some((n) => n.startsWith('meow') || n === 'purr'));
});

test('a story can switch effects off', () => {
  assert.deepEqual(listEffects({ ...story, sounds: false }, timingFor()), []);
});
