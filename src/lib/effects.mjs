// Sound effects: scenes say which sound belongs to which moment, this mixes them.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beatMap } from '../browser/beats.js';
import { SCENES } from '../browser/scenes/index.js';
import { ROOT, tool } from './env.mjs';
import { run } from './run.mjs';

/** A story can bring its own recording of a sound: "sounds": { "files": { "meow": "audio/meow.wav" } } */
const soundFile = (name, story, dir) => (story.sounds?.files?.[name] ? resolve(dir, story.sounds.files[name]) : join(ROOT, 'assets/sounds', `${name}.ogg`));

/** Scenes ask for a cat's voice; other animals answer in their own. null means silence. */
const VOICES = { dog: { meow: 'bark', 'meow-soft': 'bark-soft', 'meow-short': 'bark-short', purr: null } };

/** Every effect of the story in video time: { name, at, gain, until? }. */
export function listEffects(story, timing) {
  if (story.sounds === false) return [];
  const level = 2 * (story.sounds?.gain ?? 1); // scene gains are halves, to leave headroom
  return timing.scenes.flatMap((scene, i) => {
    const config = story.scenes[i];
    const kind = SCENES[config.type];
    if (!kind) throw new Error(`Unknown scene type: ${config.type}`);
    if (!kind.sounds || config.sounds === false) return [];
    const voice = VOICES[story.characters?.[config.cast?.pet]?.type] ?? {};
    return kind.sounds({ beat: beatMap(kind.beats, scene), duration: scene.duration, config })
      .map((s) => (s.name in voice ? { ...s, name: voice[s.name] } : s))
      .filter((s) => s.name)
      .filter((s) => s.at >= 0 && s.at < scene.duration)
      .map((s) => ({
        ...s,
        at: scene.start + s.at,
        gain: (s.gain ?? 0.5) * level,
        ...(s.until && { until: scene.start + Math.min(s.until, scene.duration) }),
      }));
  });
}

/** Mixes the effects into one track, or returns null when there are none. */
export async function effectsTrack(story, timing, build, dir) {
  const effects = listEffects(story, timing);
  if (!effects.length) return null;
  for (const { name } of effects) if (!existsSync(soundFile(name, story, dir))) throw new Error(`Sound effect not found: ${name}`);
  const output = join(build, 'effects.wav');
  const chains = effects.map((s, i) => {
    // Sounds with an end repeat until then and fade in and out.
    const length = s.until - s.at;
    const loop = s.until
      ? `atrim=0:${length.toFixed(3)},afade=t=in:d=0.5,afade=t=out:st=${Math.max(0, length - 0.7).toFixed(3)}:d=0.7,`
      : '';
    return `[${i}]aresample=48000,aformat=channel_layouts=stereo,${loop}volume=${s.gain.toFixed(3)},adelay=${Math.round(s.at * 1000)}:all=1[e${i}]`;
  });
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error',
    ...effects.flatMap((s) => [...(s.until ? ['-stream_loop', '-1'] : []), '-i', soundFile(s.name, story, dir)]),
    '-filter_complex',
    `${chains.join(';')};${effects.map((_, i) => `[e${i}]`).join('')}amix=inputs=${effects.length}:normalize=0,` +
    `apad=whole_dur=${timing.duration},atrim=0:${timing.duration}[out]`,
    '-map', '[out]', output,
  ]);
  return output;
}
