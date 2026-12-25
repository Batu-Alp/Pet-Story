import { narrate } from '../lib/narration.mjs';
import { openProject } from '../lib/project.mjs';
import { serve } from '../lib/server.mjs';

const project = openProject(process.argv[2]);
await narrate(project);
const { url } = await serve(project, Number(process.env.PORT) || 4173);
console.log(`Preview: ${url}\nReload the page after changing colours; restart after changing narration.\nCtrl+C to stop.`);
