import { openProject } from '../lib/project.mjs';
import { prepare } from '../lib/soundtrack.mjs';

const project = openProject(process.argv[2]);
const timing = await prepare(project, { log: console.log });
console.log(`Total ${timing.duration.toFixed(2)} s\n${project.timingFile}`);
