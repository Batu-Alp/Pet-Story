// Saves single frames: node src/cli/still.mjs examples/tarcin 2.5 8 14.2
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openCapture } from '../lib/capture.mjs';
import { openProject } from '../lib/project.mjs';

const project = openProject(process.argv[2]);
const out = join(project.build, 'stills');
mkdirSync(out, { recursive: true });
const capture = await openCapture(project);
try {
  const frame = await capture.openPage();
  for (const t of process.argv.slice(3).map(Number)) {
    const file = join(out, `${t.toFixed(2).padStart(6, '0')}.png`);
    writeFileSync(file, await frame(t));
    console.log(file);
  }
} finally {
  await capture.close();
}
