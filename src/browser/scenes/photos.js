// Real photos on an album page, between drawn scenes.
import { hash, lerp, random, smooth } from '../math.js';
import { INK, box, group, n, path } from '../draw.js';

export const beats = ['show'];
export const photoFiles = (scene) => scene.photos.map((p) => p.file);

const PAW = '<path d="M0 12C-22 12 -20 -9 0 -9C20 -9 22 12 0 12Z"/><circle cx="-20" cy="-14" r="8"/><circle cx="-7" cy="-24" r="8"/><circle cx="7" cy="-24" r="8"/><circle cx="20" cy="-14" r="8"/>';

export function page(seed = 1, color = '#c8675a') {
  const r = random(seed + 900);
  let out = '<rect x="-300" y="-200" width="2600" height="1500" fill="#f3dfb8"/>';
  for (let i = 0; i < 26; i++) {
    const [x, y] = [-60 + (i % 7) * 330 + r.between(-60, 60), 40 + Math.floor(i / 7) * 300 + r.between(-60, 60)];
    out += group(PAW, `translate(${n(x)} ${n(y)}) rotate(${n(r.between(-40, 40))}) scale(${n(r.between(0.7, 1.25))})`, `fill="${color}" opacity=".13"`);
  }
  return out + path(box(46, 40, 1828, 1000, seed, 3), `fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="26 18" stroke-linecap="round" opacity=".55"`);
}

/** White border and tape around a photo of size w × h centred on 0,0. */
export const frame = (w, h, seed) =>
  path(box(-w / 2 - 22, -h / 2 - 14, w + 56, h + 112, seed, 2), 'fill="#5a3a2c" opacity=".2"') + path(box(-w / 2 - 30, -h / 2 - 30, w + 60, h + 116, seed, 2), `fill="#fffaf0" stroke="${INK}" stroke-width="5"`);
export const tape = (w, h, seed) => group(path(box(-86, -24, 172, 48, seed, 2), 'fill="#e6b45a" opacity=".82"'), `translate(0 ${-h / 2 - 32}) rotate(${n(-5 + hash(seed, 8) * 10)})`);

export const prepare = (scene) => ({ page: page(scene.photos.length + scene.id.length) });

/** A pet nobody sees walks across the page: its prints appear one by one. */
const trail = (t, seed) => Array.from({ length: 13 }, (_, i) => {
  const show = smooth(t, 0.5 + i * 0.2, 0.62 + i * 0.2);
  const y = 905 - Math.sin((i / 12) * Math.PI) * 60 + (i % 2 ? 26 : -26);
  return show ? group(PAW, `translate(${110 + i * 142} ${n(y)}) rotate(${n(84 + Math.cos((i / 12) * Math.PI) * -8 + (hash(i, seed) - 0.5) * 12)}) scale(${n(0.85 + (1 - show) * 0.4)})`, `fill="#a8604a" opacity="${n(0.5 * show)}"`) : '';
}).join('');

export function render({ t, duration, config, still }) {
  const count = config.photos.length;
  const h = count === 1 ? 640 : 520;
  const slots = config.photos.map((photo, i) => {
    const w = Math.min(h * (photo.ratio ?? 4 / 3), count === 1 ? 1050 : 1560 / count - 90);
    const at = 0.15 + i * 0.55;
    const land = smooth(t, at, at + 0.6);
    return {
      file: photo.file, focus: photo.focus, w, h, x: 960 + (i - (count - 1) / 2) * (1640 / count), y: lerp(1500, 430, land),
      rotate: (count === 1 ? -2.2 : i % 2 ? 3 : -3) + (1 - land) * 14 + (t > at + 0.6 ? Math.sin((t - at - 0.6) * 7) * 2.6 * Math.exp(-(t - at - 0.6) * 2.2) : 0), zoom: 1.02 + 0.07 * smooth(t, 0, duration),
    };
  });
  const place = (s) => `translate(${n(s.x)} ${n(s.y)}) rotate(${n(s.rotate)})`;
  return {
    camera: { x: 960, y: 540, zoom: 1 },
    layers: [
      { id: 'page', depth: 1, svg: still.page },
      { id: 'frames', depth: 1, svg: trail(t, count) + slots.map((s, i) => group(frame(s.w, s.h, i + 2), place(s))).join('') },
      { id: 'photos', photos: slots },
      { id: 'tape', depth: 1, svg: slots.map((s, i) => group(tape(s.w, s.h, i + 2), place(s))).join('') },
    ],
  };
}

export const sounds = ({ config }) => config.photos.map((_, i) => ({ name: 'paper', at: 0.3 + i * 0.55, gain: 0.6 }));
