// Installs everything the project needs into its own folder.
// The generated voice is optional: npm run setup -- --voice
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, VENV, VOICES, isWindows, tool, venvPython } from '../lib/env.mjs';
import { run } from '../lib/run.mjs';
import { VOICE_CATALOG } from '../lib/voices.mjs';

const PIPER_VERSION = '1.9.2';

async function download(url, target, sha256) {
  if (existsSync(target)) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (sha256 && createHash('sha256').update(data).digest('hex') !== sha256) {
    throw new Error(`Checksum mismatch: ${url}`);
  }
  writeFileSync(target, data);
}

console.log('ffmpeg');
for (const name of ['ffmpeg', 'ffprobe']) {
  await run(tool(name), ['-version']).catch(() => {
    throw new Error(`${name} not found. Install ffmpeg, or set "ffmpegDir" in config.local.json.`);
  });
}

console.log('Browser');
await run(process.execPath, [join(ROOT, 'node_modules', 'playwright', 'cli.js'), 'install', '--only-shell', 'chromium'], { show: true });

if (process.argv.includes('--voice')) {
  console.log('Piper');
  if (!existsSync(venvPython)) {
    await run(process.env.PYTHON || (isWindows ? 'python' : 'python3'), ['-m', 'venv', VENV], { show: true });
  }
  await run(venvPython, ['-m', 'pip', 'install', '--disable-pip-version-check', '-q', `piper-tts==${PIPER_VERSION}`], { show: true });
  console.log('Voices');
  mkdirSync(VOICES, { recursive: true });
  for (const [name, voice] of Object.entries(VOICE_CATALOG)) {
    await download(`${voice.url}.json`, join(VOICES, `${name}.onnx.json`));
    await download(voice.url, join(VOICES, `${name}.onnx`), voice.sha256);
    console.log(`    ${name} (${voice.license})`);
  }
} else {
  console.log('Generated voice skipped. To add it: npm run setup -- --voice');
}
console.log('Setup complete.');
