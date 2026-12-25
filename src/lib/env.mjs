// Paths and environment shared by every command.
// Everything heavy (browser, voices, caches, temp files) stays inside the
// project folder, so the project decides which drive is used.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CACHE = process.env.PET_STORY_CACHE || join(ROOT, '.cache');
export const VOICES = join(CACHE, 'voices');
export const VENV = join(ROOT, '.venv');
export const isWindows = process.platform === 'win32';
export const venvPython = isWindows
  ? join(VENV, 'Scripts', 'python.exe')
  : join(VENV, 'bin', 'python');

const tmp = join(CACHE, 'tmp');
mkdirSync(tmp, { recursive: true });

Object.assign(process.env, {
  PLAYWRIGHT_BROWSERS_PATH: join(CACHE, 'ms-playwright'),
  PIP_CACHE_DIR: join(CACHE, 'pip'),
  npm_config_cache: join(CACHE, 'npm'),
  TEMP: tmp,
  TMP: tmp,
  TMPDIR: tmp,
  // Turkish letters break on Windows consoles without this.
  PYTHONUTF8: '1',
});

/** Optional machine settings, e.g. { "ffmpegDir": "E:/tools/ffmpeg/bin" }. */
function localConfig() {
  const file = join(ROOT, 'config.local.json');
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
}

/** ffmpeg / ffprobe from FFMPEG_DIR, then config.local.json, then PATH. */
export function tool(name) {
  const dir = process.env.FFMPEG_DIR || localConfig().ffmpegDir;
  return dir ? join(dir, isWindows ? `${name}.exe` : name) : name;
}
