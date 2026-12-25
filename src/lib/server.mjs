// Local-only web server for the preview and the frame capture.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { SCENES } from '../browser/scenes/index.js';
import { ROOT } from './env.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.ttf': 'font/ttf', '.wav': 'audio/wav',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
};
// Only these folders are ever served.
const PUBLIC = ['src/browser', 'assets'].map((d) => join(ROOT, d) + sep);

export function serve(project, port = 0) {
  const special = {
    '/project/story.json': project.file,
    '/project/timing.json': project.timingFile,
    '/project/soundtrack.wav': project.soundtrackFile,
    '/': join(ROOT, 'src/browser/preview.html'),
    // Only the photos that the story names.
    ...Object.fromEntries(project.story.scenes
      .flatMap((scene) => SCENES[scene.type]?.photoFiles?.(scene) ?? [])
      .map((file) => [`/project/files/${file}`, resolve(project.dir, file)])),
  };
  const server = createServer((request, response) => {
    let path;
    try {
      path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      return response.writeHead(400).end();
    }
    const file = special[path] ?? resolve(ROOT, `.${path}`);
    const allowed = special[path] || PUBLIC.some((dir) => file.startsWith(dir));
    if (!allowed || !existsSync(file) || !statSync(file).isFile()) return response.writeHead(404).end('Not found');
    const headers = { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
    const { size } = statSync(file);
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
    if (range) {
      const from = Number(range[1]);
      const to = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
      if (from > to) return response.writeHead(416, { 'content-range': `bytes */${size}` }).end();
      response.writeHead(206, { ...headers, 'content-range': `bytes ${from}-${to}/${size}`, 'content-length': to - from + 1 });
      return createReadStream(file, { start: from, end: to }).pipe(response);
    }
    return response.writeHead(200, headers).end(readFileSync(file));
  });
  return new Promise((done, fail) => {
    server.on('error', fail);
    server.listen(port, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } }));
  });
}
