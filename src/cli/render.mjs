// Renders a story to MP4: node src/cli/render.mjs examples/tarcin
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { openCapture } from '../lib/capture.mjs';
import { tool } from '../lib/env.mjs';
import { prepare } from '../lib/soundtrack.mjs';
import { openProject } from '../lib/project.mjs';

const project = openProject(process.argv[2]);
const timing = await prepare(project);
const output = join(project.build, 'video.mp4');
const workers = Math.max(1, Math.min(6, cpus().length - 2));
console.log(`${timing.frames} frames, ${timing.duration.toFixed(2)} s, ${workers} pages`);

const encoder = spawn(tool('ffmpeg'), [
  '-y', '-v', 'error',
  '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(timing.fps), '-i', 'pipe:0',
  '-i', project.soundtrackFile,
  // Say explicitly which colour matrix is used, or players shift warm tones.
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
  '-c:a', 'aac', '-b:a', '192k', '-ac', '2',
  '-t', String(timing.duration), '-movflags', '+faststart', output,
], { stdio: ['pipe', 'inherit', 'inherit'] });
const encoded = new Promise((done, fail) => {
  encoder.on('error', fail);
  encoder.on('close', (code) => (code === 0 ? done() : fail(new Error(`ffmpeg exited with ${code}`))));
});
encoded.catch(() => {}); // reported below
encoder.stdin.on('error', () => {});

const started = Date.now();
const capture = await openCapture(project);
try {
  const pages = await Promise.all(Array.from({ length: workers }, () => capture.openPage()));
  // Frames do not depend on each other, so each page takes every n-th one.
  for (let first = 0; first < timing.frames; first += workers) {
    const batch = await Promise.all(pages.map((frame, i) =>
      first + i < timing.frames ? frame((first + i) / timing.fps) : null));
    for (const image of batch) {
      if (image && !encoder.stdin.write(image)) await Promise.race([once(encoder.stdin, 'drain'), encoded]);
    }
    if (process.stdout.isTTY) process.stdout.write(`\r${Math.min(first + workers, timing.frames)}/${timing.frames}`);
  }
  encoder.stdin.end();
  await encoded;
} finally {
  await capture.close();
}
console.log(`\nDone in ${((Date.now() - started) / 1000).toFixed(0)} s: ${output}`);
