import { openProject } from '../lib/project.mjs';
import { narrate } from '../lib/narration.mjs';

const project = openProject(process.argv[2]);
const timing = await narrate(project, { log: console.log });
console.log(`Total ${timing.duration.toFixed(2)} s\n${project.timingFile}`);
