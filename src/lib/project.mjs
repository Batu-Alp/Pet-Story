// Finds a story and the folder its generated files go to.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { ROOT } from './env.mjs';

export function openProject(arg = 'examples/tarcin') {
  const given = resolve(process.cwd(), arg);
  const file = given.endsWith('.json') ? given : join(given, 'story.json');
  if (!existsSync(file)) throw new Error(`Story not found: ${file}`);
  const dir = dirname(file);
  // The path hash keeps two stories in equally named folders apart.
  const key = createHash('sha1').update(dir).digest('hex').slice(0, 6);
  const build = join(ROOT, 'build', `${basename(dir)}-${key}`);
  return {
    file,
    dir,
    build,
    timingFile: join(build, 'timing.json'),
    soundtrackFile: join(build, 'soundtrack.wav'),
    story: JSON.parse(readFileSync(file, 'utf8')),
  };
}
