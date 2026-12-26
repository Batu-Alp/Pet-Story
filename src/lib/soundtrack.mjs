// Sound of the video: music, sound effects, and narration when a story asks for it.
// A line is timed by its recording, by the generated voice, or, without a voice,
// by how long its text takes to read.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { effectsTrack } from './effects.mjs';
import { VOICES, tool, venvPython } from './env.mjs';
import { run } from './run.mjs';
import { buildTiming, readingTime } from './timing.mjs';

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
export async function normalise(input, output, loudness = -16) {
  const target = `loudnorm=I=${loudness}:TP=-1.5:LRA=11`;
  const { stderr } = await run(tool('ffmpeg'), [
    '-hide_banner', '-i', input, '-af', `${target}:print_format=json`, '-f', 'null', '-',
  ]);
  const m = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1));
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error', '-i', input, '-af',
    `${target}:linear=true:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}` +
    `:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`,
    '-ar', '48000', output,
  ]);
}

/** Lines placed on the timeline, or null when nothing is spoken. */
async function narrationTrack(timing, files, build) {
  const placed = timing.scenes.flatMap((s) => s.lines
    .filter((l) => files[`${s.id}/${l.id}`])
    .map((l) => ({ file: files[`${s.id}/${l.id}`], at: Math.round((s.start + l.start) * 1000) })));
  if (!placed.length) return null;
  const raw = join(build, 'narration-raw.wav');
  const output = join(build, 'narration.wav');
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error',
    ...placed.flatMap((p) => ['-i', p.file]),
    '-filter_complex',
    placed.map((p, i) => `[${i}]aresample=48000,aformat=channel_layouts=mono,adelay=${p.at}[a${i}]`).join(';') +
    `;${placed.map((_, i) => `[a${i}]`).join('')}amix=inputs=${placed.length}:normalize=0,` +
    `apad=whole_dur=${timing.duration},atrim=0:${timing.duration}[out]`,
    '-map', '[out]', raw,
  ]);
  await normalise(raw, output);
  return output;
}

/** Music cut to the length of the video, with soft ends. Repeats if it is short. */
async function musicTrack(music, dir, timing, build, spoken) {
  if (!music) return null;
  const source = resolve(dir, music.file);
  if (!existsSync(source)) throw new Error(`Music not found: ${source}`);
  const raw = join(build, 'music-raw.wav');
  const level = join(build, 'music-level.wav');
  const output = join(build, 'music.wav');
  const fadeIn = music.fadeIn ?? 1.5;
  const fadeOut = Math.min(music.fadeOut ?? 3, timing.duration);
  const start = music.start ?? 0;
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error', '-stream_loop', '-1', '-i', source,
    '-af', `aresample=48000,aformat=channel_layouts=stereo,atrim=${start}:${start + timing.duration},asetpts=PTS-STARTPTS`,
    '-t', String(timing.duration), raw,
  ]);
  // Under a voice the music steps back.
  await normalise(raw, level, music.loudness ?? (spoken ? -30 : -18));
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error', '-i', level,
    '-af', `afade=t=in:d=${fadeIn},afade=t=out:st=${timing.duration - fadeOut}:d=${fadeOut}`, output,
  ]);
  return output;
}

/** Times every line, then writes timing.json and soundtrack.wav. */
export async function prepare(project, { log = () => {} } = {}) {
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
      } else if (story.voice) {
        const spoken = line.speak ?? line.text;
        const id = createHash('sha1').update(JSON.stringify([spoken, story.voice])).digest('hex').slice(0, 12);
        files[key] = join(cache, `${id}.wav`);
        if (!existsSync(files[key])) await speak(spoken, story.voice, files[key]);
      }
      durations[key] = files[key] ? await audioLength(files[key]) : line.seconds ?? readingTime(line.text);
      log(`${key}  ${durations[key].toFixed(2)} s`);
    }
  }

  const timing = buildTiming(story, durations);
  const narration = await narrationTrack(timing, files, build);
  const music = await musicTrack(story.music, dir, timing, build, Boolean(narration));
  const effects = await effectsTrack(story, timing, build, dir);
  const tracks = [narration, music, effects].filter(Boolean);
  await run(tool('ffmpeg'), [
    '-y', '-v', 'error',
    // Silence keeps the preview clock running when a story has no sound at all.
    '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
    ...tracks.flatMap((file) => ['-i', file]),
    '-filter_complex', `amix=inputs=${tracks.length + 1}:normalize=0:duration=longest,alimiter=limit=0.84:level=false`,
    '-t', String(timing.duration), '-ac', '2', '-ar', '48000', project.soundtrackFile,
  ]);
  writeFileSync(project.timingFile, `${JSON.stringify(timing, null, 2)}\n`);
  return timing;
}
