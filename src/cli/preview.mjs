import { prepare } from '../lib/soundtrack.mjs';
import { openProject } from '../lib/project.mjs';
import { serve } from '../lib/server.mjs';

const project = openProject(process.argv[2]);
await prepare(project);
const { url } = await serve(project, Number(process.env.PORT) || 4173);
console.log(`Preview: ${url}\nReload the page after changing colours; restart after changing texts, music or recordings.\nCtrl+C to stop.`);
