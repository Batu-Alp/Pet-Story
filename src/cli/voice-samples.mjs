// Reads the first scene of a story with several voice settings, for choosing one.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openProject } from '../lib/project.mjs';
import { audioLength, normalise, speak } from '../lib/soundtrack.mjs';
import { VOICE_CATALOG } from '../lib/voices.mjs';

const STYLES = {
  'a-natural': { lengthScale: 1, noiseScale: 0.5, noiseWScale: 0.333, sentenceSilence: 0.35 },
  'b-storyteller': { lengthScale: 1.15, noiseScale: 0.5, noiseWScale: 0.4, sentenceSilence: 0.55 },
  'c-slow-calm': { lengthScale: 1.3, noiseScale: 0.35, noiseWScale: 0.25, sentenceSilence: 0.75 },
  'd-lively': { lengthScale: 1.08, noiseScale: 0.75, noiseWScale: 0.7, sentenceSilence: 0.45 },
};

const project = openProject(process.argv[2]);
const text = project.story.scenes[0].lines.map((l) => l.speak ?? l.text).join(' ');
const out = join(project.build, 'voices');
mkdirSync(out, { recursive: true });
for (const [model, voice] of Object.entries(VOICE_CATALOG)) {
  if (voice.language !== project.story.language) continue;
  for (const [style, settings] of Object.entries(STYLES)) {
    const raw = join(out, `raw-${model}.wav`);
    const file = join(out, `${model}_${style}.wav`);
    await speak(text, { model, ...settings }, raw);
    await normalise(raw, file);
    console.log(`${(await audioLength(file)).toFixed(1)} s  ${file}`);
  }
}
