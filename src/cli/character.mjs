// Draws every character of a story in several poses on one picture, to compare with photos:
// node src/cli/character.mjs stories/my-pet
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import '../lib/env.mjs'; // sets the browser location before Playwright loads
import { openProject } from '../lib/project.mjs';
import { drawPerson } from '../browser/characters/person.js';
import { KINDS, drawCurledPet, drawPet } from '../browser/characters/pet.js';

const project = openProject(process.argv[2]);
const t = 1.3;
const poses = [
  { tailUp: 0.5 }, { happy: 1, sit: 1, lookX: 0.1, headTilt: 7, tailUp: 0.5 }, { walk: 1, travel: 40, tailUp: 0.7 },
  { crouch: 0.8, ears: 0.7, lookY: -0.4, tailUp: 0.1 }, { loaf: 1, lookX: 0.6, tailUp: 0.2 },
];
let y = 0;
let art = '';
for (const [id, look] of Object.entries(project.story.characters)) {
  if (KINDS[look.type]) {
    y += 460;
    poses.forEach((pose, i) => { art += drawPet({ time: t, scale: 1.25, x: 230 + i * 385, y, ...pose }, look, `${id}${i}`); });
    art += drawCurledPet({ x: 2160, y, scale: 1.25, time: t }, look, `${id}-asleep`);
  } else if (look.type === 'person') {
    y += 720;
    [{}, { indoor: true, smile: 1 }, { crouch: 1 }].forEach((pose, i) => {
      const { body, arm } = drawPerson({ x: 300 + i * 520, y, ...pose }, look);
      art += body + arm;
    });
  } else throw new Error(`Unknown character type: ${look.type}`);
}
const [w, h] = [2360, y + 60];
const { chromium } = await import('playwright');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<body style="margin:0"><svg width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#e6d6b4"/>${art}</svg>`);
  mkdirSync(project.build, { recursive: true });
  const file = join(project.build, 'characters.png');
  writeFileSync(file, await page.screenshot());
  console.log(file);
} finally {
  await browser.close();
}
