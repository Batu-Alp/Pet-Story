// A small living room. Scenes choose the light, the wall colour and the furniture.
import { hash, lerp, random } from '../math.js';
import { INK, P, box, curve, ellipse, ellipsePath, group, inked, n, path, stroke, wobble } from '../draw.js';
import { GLOW, brush, shape } from './parts.js';

export const FLOOR = 872; // where characters stand
const EDGE = 704;         // wall meets floor

const SKIES = {
  day: ['#8fc3d9', '#cfe6e2', '#f6ecd0'],
  evening: ['#7a6a9c', '#e39a86', '#fbd08f'],
  night: ['#25284f', '#39406f', '#56588a'],
};

export function room({ time = 'evening', wall = '#d9c3a0', seed = 1 } = {}) {
  const r = random(seed + 400);
  let out = `<rect x="-300" y="-200" width="2600" height="${EDGE + 200}" fill="${wall}"/>` + brush(r, -200, 0, 2200, EDGE - 60, '#fff6e0', 34, 0.22) + brush(r, -200, 0, 2200, EDGE - 60, '#8a5a48', 16, 0.08);
  // Small wallpaper sprigs.
  for (let row = 0; row < 7; row++) for (let i = 0; i < 17; i++) {
    const x = -200 + i * 140 + (row % 2) * 70;
    const y = 30 + row * 92;
    out += group('<path d="M0 12V-4M0 4Q-9 2 -10 -7M0 0Q9 -2 10 -11" fill="none" stroke="#8a5a48" stroke-width="3" stroke-linecap="round"/>', `translate(${x} ${y})`, 'opacity=".17"');
  }
  out += shape(box(-300, EDGE - 30, 2600, 32, 3, 1.5), '#f4e5c6', 3.5);
  out += `<rect x="-300" y="${EDGE}" width="2600" height="600" fill="#b9804f"/>` + stroke(`M-300 ${EDGE}H2300`, INK, 4);
  // Floor boards.
  let y = EDGE;
  for (let row = 0; row < 8; row++) {
    const h = 26 + row * 11;
    out += stroke(`M-300 ${y + h}H2300`, '#6d4030', 3, 'opacity=".5"');
    for (let x = -300 + hash(row, 9) * 300; x < 2300; x += 330 + hash(row + (x | 0), 7) * 160) out += stroke(`M${n(x)} ${y}v${h}`, '#6d4030', 3, 'opacity=".5"');
    y += h;
  }
  out += brush(r, -200, EDGE + 10, 2300, 380, '#f0be84', 40, 0.25) + brush(r, -200, EDGE + 10, 2300, 380, '#6d4030', 24, 0.14);
  if (time === 'night') out += '';
  return out;
}

/** Rug seen at a low angle. */
export const rug = (x, y, w, h, color = '#c8675a', trim = '#f4e2bd') =>
  ellipse(x, y, w, h, `fill="${color}" stroke="${INK}" stroke-width="4"`) + ellipse(x, y, w * 0.9, h * 0.82, `fill="none" stroke="${trim}" stroke-width="7"`) +
  ellipse(x, y, w * 0.72, h * 0.6, `fill="none" stroke="${trim}" stroke-width="4" stroke-dasharray="18 14" opacity=".8"`);

export function windowView(x, y, w, h, time = 'evening', id = 'win') {
  const [a, b, c] = SKIES[time];
  const r = random(77);
  let roofs = '';
  for (let i = 0, rx = x - 20; rx < x + w; i++) {
    const rw = r.between(70, 130);
    const rh = r.between(h * 0.18, h * 0.42);
    roofs += path(wobble([P(rx, y + h), P(rx, y + h - rh), P(rx + rw / 2, y + h - rh - 32), P(rx + rw, y + h - rh), P(rx + rw, y + h)], i, 2), `fill="${time === 'night' ? '#2e2f55' : time === 'day' ? '#c98a78' : '#96688a'}"`) +
      path(box(rx + rw * 0.35, y + h - rh + 16, 13, 18, i, 1), `fill="${GLOW}" opacity="${time === 'day' ? 0.35 : 0.9}"`);
    rx += rw - 6;
  }
  let extra = '';
  if (time === 'night') {
    for (let i = 0; i < 16; i++) extra += ellipse(x + r() * w, y + r() * h * 0.55, 2.4, 2.4, 'fill="#fff6d8"');
    extra += ellipse(x + w * 0.74, y + h * 0.24, 34, 34, 'fill="#fff1c4"') + ellipse(x + w * 0.74 + 14, y + h * 0.24 - 8, 29, 29, `fill="${a}"`);
  } else if (time === 'day') {
    extra += path(curve([P(x + w * 0.1, y + h * 0.3), P(x + w * 0.2, y + h * 0.2), P(x + w * 0.34, y + h * 0.18), P(x + w * 0.46, y + h * 0.3)], true), 'fill="#fffaf0" opacity=".85"');
  } else extra += ellipse(x + w * 0.3, y + h * 0.62, 44, 44, 'fill="#fff0c0" opacity=".85"');
  return `<defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><clipPath id="${id}-clip"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>` +
    shape(box(x - 20, y - 20, w + 40, h + 40, x | 0, 2), '#f7ead0', 4.5) +
    `<g clip-path="url(#${id}-clip)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}-sky)"/>${extra}${roofs}</g>`;
}
export const windowFrame = (x, y, w, h, bars = 2) =>
  stroke(Array.from({ length: bars - 1 }, (_, i) => `M${x + (w * (i + 1)) / bars} ${y}V${y + h}`).join('') + `M${x} ${y + h * 0.36}H${x + w}`, INK, 15) +
  stroke(Array.from({ length: bars - 1 }, (_, i) => `M${x + (w * (i + 1)) / bars} ${y}V${y + h}`).join('') + `M${x} ${y + h * 0.36}H${x + w}`, '#f7ead0', 8) +
  path(box(x, y, w, h, 5, 1), `fill="none" stroke="${INK}" stroke-width="4"`);
export function curtains(x, y, w, h, color = '#d0705f') {
  const side = (s) => {
    const o = s < 0 ? x - 62 : x + w + 62;
    const i = s < 0 ? x + 58 : x + w - 58;
    return shape(curve([P(o, y - 40), P(i, y - 40), P(lerp(i, o, 0.12), y + h * 0.35), P(lerp(i, o, 0.45), y + h * 0.68), P(lerp(i, o, 0.28), y + h + 42), P(o, y + h + 42)], true, 0.55), color) +
      stroke([0.25, 0.5, 0.75].map((k) => `M${n(lerp(o, i, k))} ${y - 22}Q${n(lerp(o, i, k * 0.8))} ${y + h * 0.5} ${n(lerp(o, i, k * 0.62))} ${y + h + 26}`).join(''), INK, 3, 'opacity=".25"');
  };
  return side(-1) + side(1) + shape(box(x - 96, y - 62, w + 192, 16, 8, 1), '#8a5a43', 4);
}

export function sofa(x, color = '#7c8fb0', w = 620) {
  const l = x - w / 2;
  const g = FLOOR - 26;
  return ellipse(x, FLOOR + 2, w / 2 + 40, 18, 'fill="#4b2a2a" opacity=".28"') +
    [l + 40, l + w - 40].map((q) => shape(box(q - 12, g - 20, 24, 44, q | 0, 1), '#7a4a38')).join('') +
    shape(curve([P(l + 24, g - 60), P(l + 18, g - 300), P(l + 70, g - 338), P(x, g - 326), P(l + w - 70, g - 338), P(l + w - 18, g - 300), P(l + w - 24, g - 60)], true, 0.6), color, 5) +
    stroke(`M${x} ${g - 320}V${g - 160}`, INK, 3.5, 'opacity=".4"') +
    shape(box(l + 30, g - 172, w - 60, 86, 6, 2), color, 5) + path(box(l + 34, g - 168, w - 68, 26, 7, 1), 'fill="#fff" opacity=".16"') + stroke(`M${x} ${g - 170}v82`, INK, 3.5, 'opacity=".5"') +
    shape(box(l + 24, g - 90, w - 48, 74, 9, 2), color, 5) + path(box(l + 28, g - 86, w - 56, 66, 9, 1), 'fill="#2f2a4a" opacity=".13"');
}
export function sofaArms(x, color = '#7c8fb0', w = 620) {
  const g = FLOOR - 26;
  return [x - w / 2 - 14, x + w / 2 - 66].map((q) =>
    shape(curve([P(q, g - 12), P(q - 4, g - 200), P(q + 40, g - 238), P(q + 84, g - 200), P(q + 80, g - 12)], true, 0.6), color, 5) +
    stroke(`M${q + 14} ${g - 196}q26 -26 52 0`, INK, 3, 'opacity=".4"') + path(box(q + 8, g - 60, 64, 44, q | 0, 1), 'fill="#2f2a4a" opacity=".1"')).join('');
}

export function plant(x, s = 1) {
  const leaves = [[-54, -150, -34], [-24, -196, -14], [18, -204, 10], [56, -152, 34], [2, -140, 0], [-70, -96, -58], [70, -98, 58]];
  return group(leaves.map(([a, b, turn], i) => stroke(`M0 -70Q${a * 0.3} ${b * 0.7} ${a} ${b}`, '#4d6b45', 5) +
    group(path('M0 34C-26 14 -22 -22 0 -42C22 -22 26 14 0 34Z', `fill="${i % 2 ? '#6f9a5e' : '#5d8a5a'}" stroke="${INK}" stroke-width="4"`) + stroke('M0 28V-26', INK, 2.5, 'opacity=".4"'), `translate(${a} ${b}) rotate(${turn})`)).join('') +
    shape(wobble([P(-46, -76), P(46, -76), P(34, 0), P(-34, 0)], 4, 2), '#c8745a') + shape(box(-52, -90, 104, 20, 5, 1), '#d98a6c'), `translate(${x} ${FLOOR - 40}) scale(${s})`);
}

export function floorLamp(x, on = true) {
  return (on ? `<defs><radialGradient id="flh"><stop offset="0" stop-color="#fff0bf" stop-opacity=".85"/><stop offset=".35" stop-color="${GLOW}" stop-opacity=".38"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient></defs>` + ellipse(x, 330, 330, 330, 'fill="url(#flh)"') : '') +
    inked([{ d: `M${x} 380V${FLOOR - 60}`, stroke: '#7a4a38', width: 9 }, { d: ellipsePath(x, FLOOR - 54, 52, 12), fill: '#7a4a38' }], 4) +
    shape(wobble([P(x - 48, 262), P(x + 48, 262), P(x + 86, 388), P(x - 86, 388)], 5, 2), on ? '#ffe3a3' : '#d8bd93') + stroke(`M${x - 22} 266L${x - 38} 384M${x + 22} 266L${x + 38} 384`, INK, 3, 'opacity=".25"');
}

export function shelf(x, y) {
  const r = random(61);
  let out = '';
  let bx = x + 14;
  while (bx < x + 210) {
    const w = r.between(17, 30);
    const h = r.between(62, 92);
    out += shape(box(bx, y - h, w, h, bx | 0, 1), r.pick(['#c8675a', '#5f908d', '#e0b060', '#7d6a94', '#cf8c80']), 3.5) + stroke(`M${bx + 4} ${y - h + 14}h${w - 8}`, '#fff3d6', 3, 'opacity=".7"');
    bx += w;
  }
  return out + shape(curve([P(x + 236, y), P(x + 230, y - 30), P(x + 246, y - 52), P(x + 270, y - 52), P(x + 284, y - 30), P(x + 278, y)], true, 0.8), '#8fb0a8', 4) + shape(box(x, y, 310, 17, 2, 1), '#8a5a43');
}

/** Framed little drawings; no real pictures. */
export const pictures = (x, y) =>
  shape(box(x, y, 130, 164, 1, 1.5), '#8a5a43') + path(box(x + 15, y + 15, 100, 134, 2, 1), 'fill="#f6e8c8"') + path(`M${x + 24} ${y + 128}l30 -52 20 30 14 -20 22 42z`, 'fill="#7fa08a"') + ellipse(x + 82, y + 48, 13, 13, 'fill="#e6a03c"') +
  shape(box(x + 158, y + 34, 108, 108, 3, 1.5), '#e0b060') + path(box(x + 171, y + 47, 82, 82, 4, 1), 'fill="#f6e8c8"') + path(`M${x + 212} ${y + 116}c-34 -24 -22 -50 0 -34c22 -16 34 10 0 34z`, 'fill="#c8675a"');

export const door = (x) =>
  shape(box(x - 16, FLOOR - 640, 262, 474, 3, 2), '#f4e5c6', 4.5) + shape(box(x, FLOOR - 624, 230, 458, 4, 1.5), '#a86a4b', 4.5) +
  stroke(`M${x + 34} ${FLOOR - 590}h162v150h-162zM${x + 34} ${FLOOR - 400}h162v196h-162z`, INK, 4, 'opacity=".4"') + ellipse(x + 204, FLOOR - 408, 9, 9, `fill="${GLOW}" stroke="${INK}" stroke-width="3.5"`);

export const bowl = (x, y, food = 1) =>
  ellipse(x, y + 2, 76, 11, 'fill="#4b2a2a" opacity=".28"') + path(ellipsePath(x, y - 38, 60, 13), `fill="#8f3f38" stroke="${INK}" stroke-width="4.5"`) +
  (food > 0.05 ? group(Array.from({ length: 11 }, (_, i) => ellipse(-42 + i * 8.4, -2 - Math.sin((i / 10) * Math.PI) * 9 - (i % 2) * 4, 8, 6.5, `fill="${i % 3 ? '#a8693f' : '#c98a52'}" stroke="${INK}" stroke-width="2"`)).join(''), `translate(${x} ${y - 40}) scale(${n(lerp(0.7, 1, food))} ${n(food)})`) : '');
export const bowlFront = (x, y) =>
  path(`M${x - 60} ${y - 38}Q${x} ${y - 14} ${x + 60} ${y - 38}L${x + 72} ${y}Q${x} ${y + 12} ${x - 72} ${y}Z`, `fill="#d0584a" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`) +
  group('<path d="M0 6C-12 6 -10 -5 0 -5C10 -5 12 6 0 6Z"/><circle cx="-11" cy="-8" r="4"/><circle cx="-4" cy="-13" r="4"/><circle cx="4" cy="-13" r="4"/><circle cx="11" cy="-8" r="4"/>', `translate(${x} ${y - 10})`, 'fill="#fbeccd"');

/** Light over the whole picture: a cool night with a warm pool of light. */
export const night = (x, y) =>
  `<defs><radialGradient id="ngt" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="1150"><stop offset="0" stop-color="#2a2a5c" stop-opacity=".04"/><stop offset=".4" stop-color="#2a2a5c" stop-opacity=".26"/><stop offset="1" stop-color="#1c1d47" stop-opacity=".62"/></radialGradient></defs><rect x="-300" y="-200" width="2600" height="1500" fill="url(#ngt)"/>`;
