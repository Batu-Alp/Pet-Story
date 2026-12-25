// Narration: Piper for generated lines, or the user's own recording per line.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { VOICES, tool, venvPython } from './env.mjs';
import { run } from './run.mjs';
import { buildTiming } from './timing.mjs';

/** Speak one line into a WAV file. Piper runs as a separate program. */
export async function speak(text, voice, output) {
  const model = join(VOICES, `${voice.model}.onnx`);
  if (!existsSync(model)) throw new Error(`Voice ${voice.model} is not installed. Run: npm run setup`);
  await run(venvPython, [
    '-m', 'piper',
    '--model', model,
    '--output-file', output,
    '--length-scale', String(voice.lengthScale ?? 1),
    '--noise-scale', String(voice.noiseScale ?? 0.5),
    '--noise-w-scale', String(voice.noiseWScale ?? 0.333),
    '--sentence-silence', String(voice.sentenceSilence ?? 0.35),
  ], { input: `${text}\n` });
}

export async function audioLength(file) {
  const { stdout } = await run(tool('ffprobe'), [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
  ]);
  return Number(stdout.trim());
}

/** Two-pass loudness normalisation, so the level stays even across the story. */
export async function normalise(input, output) {
  const target = 'loudnorm=I=-16:TP=-1.5:LRA=11';
  const { stderr } = await run(tool('ffmpeg'), [
    '-hide_banner', '-i', input, '-af', `${target}:print_format=json`, '-f', 'null', '-',
  ]);
  const m = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1));
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error', '-i', input, '-af',
    `${target}:linear=true:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}` +
    `:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`,
    '-ar', '48000', '-ac', '1', output,
  ]);
}

/** Create or reuse every line, measure it, then write timing.json and narration.wav. */
export async function narrate(project, { log = () => {} } = {}) {
  const { story, dir, build } = project;
  const cache = join(build, 'lines');
  mkdirSync(cache, { recursive: true });

  const files = {};
  const durations = {};
  for (const scene of story.scenes) {
    for (const line of scene.lines) {
      const key = `${scene.id}/${line.id}`;
      if (line.audio) {
        files[key] = resolve(dir, line.audio);
        if (!existsSync(files[key])) throw new Error(`Recording not found for ${key}: ${files[key]}`);
      } else {
        const spoken = line.speak ?? line.text;
        const id = createHash('sha1').update(JSON.stringify([spoken, story.voice])).digest('hex').slice(0, 12);
        files[key] = join(cache, `${id}.wav`);
        if (!existsSync(files[key])) await speak(spoken, story.voice, files[key]);
      }
      durations[key] = await audioLength(files[key]);
      log(`${key}  ${durations[key].toFixed(2)} s`);
    }
  }

  const timing = buildTiming(story, durations);
  const placed = timing.scenes.flatMap((s) =>
    s.lines.map((l) => ({ file: files[`${s.id}/${l.id}`], at: Math.round((s.start + l.start) * 1000) })));
  const raw = join(build, 'narration-raw.wav');
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error',
    ...placed.flatMap((p) => ['-i', p.file]),
    '-filter_complex',
    placed.map((p, i) => `[${i}]aresample=48000,aformat=channel_layouts=mono,adelay=${p.at}[a${i}]`).join(';') +
    `;${placed.map((_, i) => `[a${i}]`).join('')}amix=inputs=${placed.length}:normalize=0,` +
    `apad=whole_dur=${timing.duration},atrim=0:${timing.duration}[out]`,
    '-map', '[out]', raw,
  ]);
  await normalise(raw, project.narrationFile);
  writeFileSync(project.timingFile, `${JSON.stringify(timing, null, 2)}\n`);
  return timing;
}
