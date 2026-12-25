// Ending: the drawn pet in a frame turns into a real, recent photo.
import { blink, lerp, pulse, smooth } from '../math.js';
import { group, n, path } from '../draw.js';
import { drawCat } from '../characters/cat.js';
import { frame, page, tape } from './photos.js';
import { heart } from './shared.js';
import { P } from '../draw.js';

export const beats = ['drawn', 'real'];
export const photoFiles = (scene) => [scene.photo.file];
export const prepare = (scene) => ({ page: page(7, '#5f908d'), scene });

const [CX, CY, H] = [960, 425, 680];

export function render({ t, duration, beat: b, cast, config, still }) {
  const w = Math.min(1080, H * (config.photo.ratio ?? 4 / 3));
  const from = b.real.start - 0.5;
  const reveal = smooth(t, from, from + 1.9);
  const happy = pulse(t, b.drawn.at(0.45), b.drawn.at(0.6), b.drawn.end + 0.1, from + 0.3);
  const facing = config.photo.facing === 'right' ? 1 : -1;
  const cat = {
    x: -facing * 14, y: H / 2 - 62, scale: 2.05, facing, sit: 1, breath: Math.sin(t * 2), lookX: lerp(0.45, 0.1, happy), headTilt: happy * 7,
    lid: blink(t, 4), happy, tailUp: 0.08, tailCurl: 0.8, tailWave: t * 2.4, tailSwing: 0.35,
  };
  const place = `translate(${CX} ${CY}) rotate(-1.5)`;
  const drawn = `<clipPath id="pic"><rect x="${n(-w / 2)}" y="${-H / 2}" width="${n(w)}" height="${H}"/></clipPath>` +
    group(`<rect x="${n(-w / 2)}" y="${-H / 2}" width="${n(w)}" height="${H}" fill="${config.background ?? '#a9c4a0'}"/>` +
      `<ellipse cx="0" cy="${H / 2 + 30}" rx="${n(w * 0.8)}" ry="150" fill="#7fa37c"/><ellipse cx="0" cy="${H / 2 - 56}" rx="230" ry="20" fill="#3b2a3a" opacity=".25"/>` + drawCat(cat, cast.pet, 'pet'), '', 'clip-path="url(#pic)"');
  // The edge of the opening circle, so the change reads as a page trick.
  const radius = reveal * Math.hypot(w, H) * 0.56;
  return {
    camera: { x: 960, y: 540, zoom: 1 + 0.025 * smooth(t, 0, duration) },
    layers: [
      { id: 'page', depth: 1, svg: still.page },
      { id: 'drawn', depth: 1, svg: group(frame(w, H, 3) + drawn, place) },
      { id: 'photos', depth: 1, photos: reveal > 0 ? [{ file: config.photo.file, focus: config.photo.focus, w, h: H, x: CX, y: CY, rotate: -1.5, zoom: 1.02 + 0.05 * smooth(t, from, duration), radius }] : [] },
      { id: 'tape', depth: 1, svg: group(tape(w, H, 3), place) + heart(t, b.real.at(0.45), P(CX + w / 2 + 70, CY + 60)) + heart(t, b.real.at(0.62), P(CX - w / 2 - 70, CY + 110)) },
    ],
  };
}

export const sounds = ({ beat: b }) => [{ name: 'paper', at: 0.1, gain: 0.6 }, { name: 'chime', at: b.real.start - 0.4, gain: 0.4 }, { name: 'meow', at: b.real.at(0.5), gain: 0.4 }];
