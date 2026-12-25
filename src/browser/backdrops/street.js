// A small street at dusk, just after rain. Drawn once per scene, in three depths.
import { lerp, random } from '../math.js';
import { INK, P, box, curve, ellipse, ellipsePath, group, inked, n, path, stroke, wobble } from '../draw.js';

export const STREET_GROUND = 872; // where characters stand
const BASE = 716;                 // foot of the houses
const LINE = 4;
const GLOW = '#ffd98a';

const shape = (d, fill, line = LINE) => path(d, `fill="${fill}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"`);

/** Loose brush marks that keep flat colour from looking flat. */
function brush(r, x, y, w, h, color, count, opacity = 0.12) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const bx = r.between(x, x + w);
    const by = r.between(y, y + h);
    const len = r.between(30, 110);
    out += stroke(`M${n(bx)} ${n(by)}q${n(len / 2)} ${n(r.between(-7, 7))} ${n(len)} ${n(r.between(-4, 4))}`, color, n(r.between(4, 13)), `opacity="${n(r.between(opacity * 0.4, opacity))}"`);
  }
  return out;
}

function sky() {
  const r = random(11);
  const cloud = (x, y, s, o) => group(
    path(curve([P(-150, 12), P(-96, -22), P(-40, -34), P(18, -58), P(74, -30), P(136, -20), P(170, 12), P(60, 24), P(-60, 24)], true), 'fill="#ffe3bf"') +
    path(curve([P(-140, 14), P(-60, 2), P(40, 8), P(160, 14), P(60, 26), P(-60, 26)], true), 'fill="#e39a86" opacity=".5"'),
    `translate(${x} ${y}) scale(${s})`, `opacity="${o}"`);
  let far = '';
  let x = -240;
  while (x < 2200) {
    const w = r.between(90, 190);
    const h = r.between(120, 300);
    far += path(wobble([P(x, 740), P(x, 640 - h), P(x + w / 2, 600 - h), P(x + w, 640 - h), P(x + w, 740)], x | 0, 4), `fill="${r.pick(['#a8718a', '#9c6a88', '#b47d8c'])}"`);
    if (r() > 0.4) far += path(box(x + w * 0.3, 660 - h, 14, 22, x | 0, 1), 'fill="#ffd08a" opacity=".8"');
    x += w - 8;
  }
  return '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#7a6a9c"/><stop offset=".38" stop-color="#c98299"/><stop offset=".72" stop-color="#f3a981"/><stop offset="1" stop-color="#fbd59b"/></linearGradient></defs>' +
    '<rect x="-300" y="-200" width="2600" height="960" fill="url(#sky)"/>' +
    brush(r, -200, -60, 2300, 420, '#fff0d8', 46, 0.12) +
    cloud(420, 150, 1.25, 0.75) + cloud(1120, 90, 0.95, 0.6) + cloud(1660, 210, 1.15, 0.65) +
    group(far, '', 'opacity=".62"');
}

function windowArt(r, x, y, w, h, lit, frame = '#f7e7c6', sill = true) {
  const glass = lit ? GLOW : '#6d7f96';
  let inside = '';
  if (lit) {
    inside = path(curve([P(x, y), P(x + w * 0.34, y), P(x + w * 0.2, y + h * 0.5), P(x, y + h * 0.72)], true, 0.5), 'fill="#f3b35f" opacity=".75"') +
      path(curve([P(x + w, y), P(x + w * 0.66, y), P(x + w * 0.8, y + h * 0.5), P(x + w, y + h * 0.72)], true, 0.5), 'fill="#f3b35f" opacity=".75"');
  } else {
    inside = stroke(`M${x + w * 0.2} ${y + h * 0.7}L${x + w * 0.6} ${y + h * 0.2}`, '#fff', 6, 'opacity=".16"');
  }
  return shape(box(x - 8, y - 8, w + 16, h + 16, (x + y) | 0, 1.5), frame, 3.5) +
    path(box(x, y, w, h, x | 0, 1), `fill="${glass}"`) + inside +
    stroke(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.42}H${x + w}`, frame, 5) +
    path(box(x, y, w, h, x | 0, 1), `fill="none" stroke="${INK}" stroke-width="3"`) +
    (sill ? shape(box(x - 14, y + h + 8, w + 28, 11, y | 0, 1), frame, 3) : '');
}

function flowerBox(r, x, y, w) {
  let out = '';
  for (let i = 0; i < 9; i++) out += ellipse(x + r.between(4, w - 4), y - r.between(2, 18), r.between(8, 13), r.between(7, 11), `fill="${r.pick(['#5d8a5a', '#6f9a5e', '#4d7850'])}"`);
  for (let i = 0; i < 7; i++) out += ellipse(x + r.between(6, w - 6), y - r.between(8, 24), 5.5, 5.5, `fill="${r.pick(['#e5605a', '#f4a3a0', '#ffd27a'])}"`);
  return out + shape(box(x, y, w, 20, x | 0, 1.5), '#a8593e', 3.5);
}

function roof(r, x, y, w, h, color) {
  let tiles = '';
  for (let row = 0; row < 3; row++) {
    const ty = y - h + 16 + row * (h / 3);
    const inset = lerp(26, 0, (row + 0.5) / 3);
    for (let tx = x - 14 + inset; tx < x + w + 2 - inset; tx += 27) tiles += `M${n(tx)} ${n(ty)}q13 ${n(r.between(11, 15))} 26 0`;
  }
  return shape(wobble([P(x - 22, y), P(x + 12, y - h), P(x + w - 12, y - h), P(x + w + 22, y)], x | 0, 3), color) +
    stroke(tiles, INK, 3, 'opacity=".32"');
}

function houses() {
  const r = random(23);
  let out = '';
  const wall = (x, top, w, color) => shape(box(x, top, w, BASE - top + 6, x | 0, 3), color) +
    brush(r, x + 6, top + 10, w - 110, BASE - top - 30, '#fff4dc', 13, 0.2) + brush(r, x + 6, top + 10, w - 110, BASE - top - 30, '#7a3f3a', 9, 0.13) +
    path(box(x, BASE - 46, w, 50, x | 0, 2), 'fill="#5b4660" opacity=".28"');
  const door = (x, w, h, color) => shape(box(x - 9, BASE - h - 9, w + 18, h + 9, x | 0, 1.5), '#f2dcb4') +
    shape(box(x, BASE - h, w, h, x | 0, 1.5), color) +
    path(box(x + 14, BASE - h + 14, w - 28, 40, x | 0, 1), `fill="${GLOW}" stroke="${INK}" stroke-width="3"`) +
    stroke(`M${x + 16} ${BASE - h + 76}h${w - 32}v${h - 98}h${-(w - 32)}z`, INK, 3, 'opacity=".35"') +
    ellipse(x + w - 15, BASE - h * 0.42, 5, 5, `fill="${GLOW}" stroke="${INK}" stroke-width="2.5"`);
  const cumba = (x, y, w, h, color) =>
    shape(wobble([P(x + 12, y + h), P(x + w - 12, y + h), P(x + w - 34, y + h + 30), P(x + 34, y + h + 30)], x | 0, 2), '#8d5442') +
    shape(box(x, y, w, h, x | 0, 2), color) + shape(box(x - 10, y - 14, w + 20, 18, x | 0, 1.5), '#f2dcb4', 3.5);

  // 1: ochre
  out += wall(-180, 250, 400, '#d9a256') + roof(r, -180, 250, 400, 78, '#a84f3e');
  out += windowArt(r, -20, 330, 74, 104, true) + windowArt(r, 108, 330, 74, 104, false) + windowArt(r, 100, 540, 84, 104, true);
  // 2: teal with a bay window
  out += wall(220, 180, 330, '#5f908d') + roof(r, 220, 180, 330, 84, '#8f4a43');
  out += cumba(272, 286, 226, 158, '#74a5a0') + windowArt(r, 296, 316, 72, 98, true, '#f7e7c6', false) + windowArt(r, 402, 316, 72, 98, true, '#f7e7c6', false);
  out += door(262, 92, 180, '#a34a3d') + windowArt(r, 422, 548, 84, 92, false) + flowerBox(r, 414, 646, 100);
  // 3: bakery
  out += wall(550, 270, 420, '#e2bb86') + roof(r, 550, 270, 420, 80, '#b45a43');
  out += windowArt(r, 600, 336, 72, 94, false) + windowArt(r, 724, 336, 72, 94, true) + windowArt(r, 848, 336, 72, 94, true) + flowerBox(r, 716, 438, 90);
  out += shape(box(586, 556, 238, 130, 5, 2), '#f7e7c6') + path(box(598, 568, 214, 108, 6, 1.5), `fill="${GLOW}" stroke="${INK}" stroke-width="3.5"`);
  out += stroke('M598 636H812', '#a8693f', 8);
  for (let i = 0; i < 5; i++) out += path(ellipsePath(626 + i * 40, 622, 17, 11), `fill="#cf8a45" stroke="${INK}" stroke-width="3"`) + stroke(`M${618 + i * 40} 619l5 -5m5 6l5 -5`, INK, 2, 'opacity=".5"');
  for (let i = 0; i < 4; i++) out += path(ellipsePath(632 + i * 50, 665, 20, 9), `fill="#b9713a" stroke="${INK}" stroke-width="3"`);
  out += door(862, 82, 176, '#5b7f74');
  let awning = '';
  for (let i = 0; i < 8; i++) awning += path(wobble([P(590 + i * 29, 496), P(619 + i * 29, 496), P(622 + i * 31, 556), P(574 + (i + 0) * 31, 556)].map((q, k) => (k > 1 ? P(572 + (i + (k === 2 ? 1 : 0)) * 33, 556) : q)), i, 1), `fill="${i % 2 ? '#fbeccd' : '#cf5a4b'}"`) +
    path(`M${572 + i * 33} 555q16.5 24 33 0z`, `fill="${i % 2 ? '#f0dcb4' : '#b94c40'}"`);
  out += awning + stroke('M590 496H822L836 556M590 496L572 556', INK, 4) + stroke(Array.from({ length: 8 }, (_, i) => `M${572 + i * 33} 556q16.5 24 33 0`).join(''), INK, 3.5);
  // 4: rose
  out += wall(970, 210, 350, '#cf8c80') + roof(r, 970, 210, 350, 80, '#7f4a55');
  out += windowArt(r, 1020, 296, 78, 110, true) + windowArt(r, 1188, 296, 78, 110, true) + flowerBox(r, 1012, 416, 96);
  out += door(1016, 90, 182, '#46677a') + windowArt(r, 1178, 536, 92, 104, true);
  // 5: cream with a bay window
  out += wall(1320, 160, 390, '#ecd6aa') + roof(r, 1320, 160, 390, 84, '#a84f3e');
  out += cumba(1386, 270, 258, 166, '#c9705a') + windowArt(r, 1412, 302, 82, 104, true, '#f7e7c6', false) + windowArt(r, 1536, 302, 82, 104, false, '#f7e7c6', false);
  out += windowArt(r, 1372, 540, 92, 104, true) + flowerBox(r, 1366, 654, 104) + door(1548, 94, 184, '#7d5a72');
  // 6: blue-grey
  out += wall(1710, 240, 420, '#7f93a8') + roof(r, 1710, 240, 420, 80, '#8f4a43');
  out += windowArt(r, 1764, 322, 76, 104, true) + windowArt(r, 1900, 322, 76, 104, true) + windowArt(r, 1764, 540, 88, 104, false) + door(1910, 92, 180, '#a8693f');
  return out;
}

function ground() {
  const r = random(37);
  let out = '<defs><linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8c7a93"/><stop offset=".5" stop-color="#7a6a86"/><stop offset="1" stop-color="#5f5272"/></linearGradient>' +
    `<radialGradient id="pool"><stop offset="0" stop-color="${GLOW}" stop-opacity=".62"/><stop offset=".55" stop-color="#ffbf73" stop-opacity=".24"/><stop offset="1" stop-color="#ffbf73" stop-opacity="0"/></radialGradient>` +
    '<linearGradient id="wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a987"/><stop offset="1" stop-color="#9a7ba0"/></linearGradient></defs>';
  // Pavement slabs, curb, then road.
  out += path(wobble([P(-300, BASE), P(2300, BASE), P(2300, 772), P(-300, 772)], 3, 2), 'fill="#b39aa0"') + stroke(`M-300 ${BASE}H2300`, INK, LINE);
  for (let x = -280; x < 2300; x += 92) out += stroke(`M${x} ${BASE + 2}l${n((x - 960) * 0.035)} 52`, INK, 2.5, 'opacity=".28"');
  out += '<rect x="-300" y="782" width="2600" height="520" fill="url(#road)"/>';
  out += shape(wobble([P(-320, 770), P(2320, 770), P(2320, 790), P(-320, 790)], 8, 2), '#d2bbb4', 3.5);
  // Cobbles grow towards the viewer.
  let y = 806;
  let row = 0;
  while (y < 1140) {
    const h = lerp(13, 40, (y - 806) / 330);
    const w = h * 2.5;
    for (let x = -300 - (row % 2) * w * 0.5; x < 2300; x += w) {
      const o = r();
      if (o < 0.62) out += path(curve([P(x + w * 0.08, y + h * 0.5), P(x + w * 0.24, y + 2), P(x + w * 0.78, y + 2), P(x + w * 0.93, y + h * 0.5), P(x + w * 0.76, y + h - 2), P(x + w * 0.22, y + h - 2)], true), `fill="${o < 0.2 ? '#a18da3' : o < 0.42 ? '#6d5d7b' : '#947f98'}" opacity="${n(r.between(0.25, 0.55))}"`);
    }
    y += h;
    row += 1;
  }
  // Puddles mirror the sky and the lit windows.
  const puddle = (x, py, w, h, seed) => {
    const q = random(seed);
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      const k = q.between(0.82, 1.1);
      return P(x + Math.cos(a) * w * k, py + Math.sin(a) * h * k);
    });
    const d = curve(pts, true);
    return `<clipPath id="pud${seed}"><path d="${d}"/></clipPath>` + path(d, 'fill="url(#wet)" stroke="#5b4a68" stroke-width="3" opacity=".92"') +
      group(path(box(x - w * 0.35, py - h, w * 0.16, h * 1.5, seed, 3), `fill="${GLOW}" opacity=".6"`) + path(box(x + w * 0.22, py - h, w * 0.12, h * 1.2, seed + 1, 3), `fill="${GLOW}" opacity=".45"`) +
        stroke(`M${x - w * 0.6} ${py + h * 0.35}h${w * 0.7}M${x} ${py + h * 0.6}h${w * 0.4}`, '#fff3dc', 3, 'opacity=".55"'), '', `clip-path="url(#pud${seed})"`);
  };
  out += puddle(560, 962, 170, 24, 71) + puddle(1600, 938, 150, 20, 72) + puddle(980, 1040, 230, 26, 73) + puddle(150, 850, 90, 11, 74);
  out += ellipse(1330, 880, 660, 118, 'fill="url(#pool)"');
  for (let i = 0; i < 46; i++) out += leaf(r.between(-200, 2150), r.between(800, 1070), r.between(0, 360), r.between(0.45, 0.95), i);
  return out;
}

const LEAF = ['#d9772f', '#e6a03c', '#b8502e', '#c9632f'];
export function leaf(x, y, turn, scale, i, squash = 0.7) {
  return group(
    path('M-20 0C-10 -14 8 -13 20 0C8 12 -10 13 -20 0Z', `fill="${LEAF[i % LEAF.length]}" stroke="${INK}" stroke-width="2.4"`) + stroke('M-27 1L13 0', INK, 2, 'opacity=".7"'),
    `translate(${n(x)} ${n(y)}) scale(1 ${n(squash)}) rotate(${n(turn)}) scale(${n(scale)})`);
}

function lamp(x) {
  const top = 330;
  return `<defs><radialGradient id="halo"><stop offset="0" stop-color="#fff1bf" stop-opacity=".95"/><stop offset=".25" stop-color="${GLOW}" stop-opacity=".5"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient></defs>` +
    ellipse(x, top + 44, 250, 250, 'fill="url(#halo)"') +
    inked([{ d: `M${x} ${top + 90}V800`, stroke: '#3f4a5c', width: 13 }, { d: wobble([P(x - 24, 806), P(x - 15, 742), P(x + 15, 742), P(x + 24, 806)], 4, 1), fill: '#3f4a5c' }, { d: box(x - 16, top + 92, 32, 16, 5, 1), fill: '#3f4a5c' }], 4) +
    shape(wobble([P(x - 34, top), P(x + 34, top), P(x + 22, top + 88), P(x - 22, top + 88)], 6, 1), '#fff0b8') +
    ellipse(x, top + 50, 12, 20, 'fill="#fffdf0"') + stroke(`M${x - 12} ${top}L${x - 8} ${top + 88}M${x + 12} ${top}L${x + 8} ${top + 88}`, INK, 3) +
    shape(wobble([P(x - 44, top), P(x - 20, top - 32), P(x + 20, top - 32), P(x + 44, top)], 7, 1), '#3f4a5c') + ellipse(x, top - 40, 8, 9, `fill="#3f4a5c" stroke="${INK}" stroke-width="4"`);
}

function tree(x) {
  const r = random(53);
  const trunk = curve([P(x - 44, 812), P(x - 30, 640), P(x - 38, 420), P(x - 60, 220), P(x + 10, 220), P(x + 26, 420), P(x + 30, 640), P(x + 52, 812), P(x, 804)], true, 0.8);
  let crown = '';
  const blobs = [[-170, 150, 150], [-30, 60, 190], [150, 90, 170], [270, 190, 110], [60, 210, 150], [-220, 40, 150]];
  const blob = ([bx, by, br], k, color, seed) => {
    const q = random(seed);
    return path(curve(Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2;
      const rr = br * k * q.between(0.86, 1.1);
      return P(x + bx + Math.cos(a) * rr, by + Math.sin(a) * rr * 0.78);
    }), true), `fill="${color}"`);
  };
  crown += blobs.map((b, i) => blob(b, 1.03, INK, 90 + i)).join('') + blobs.map((b, i) => blob(b, 1, '#c9672f', 90 + i)).join('');
  crown += blobs.map(([a, b, c], i) => blob([a - c * 0.12, b - c * 0.16, c], 0.72, '#df8a3a', 120 + i)).join('');
  for (let i = 0; i < 150; i++) {
    const [bx, by, br] = r.pick(blobs);
    const a = r() * 6.28;
    const q = Math.sqrt(r()) * br * 0.88;
    const s = r.between(8, 15);
    crown += path('M-1 0C-.5 -.7 .4 -.65 1 0C.4 .6 -.5 .65 -1 0Z', `transform="translate(${n(x + bx + Math.cos(a) * q)} ${n(by + Math.sin(a) * q * 0.78)}) rotate(${n(r() * 360)}) scale(${n(s)})" fill="${r.pick(['#f0ab4b', '#e79440', '#b3522b', '#f6c063'])}" opacity=".85"`);
  }
  return shape(trunk, '#7a5145', 5) + stroke(`M${x - 14} 780C${x - 4} 660 ${x - 16} 520 ${x - 26} 380M${x + 14} 790C${x + 10} 690 ${x + 8} 600 ${x + 4} 480M${x - 26} 720q8 -40 2 -80`, INK, 3.5, 'opacity=".4"') + crown;
}

function cardboardBox(x, y) {
  return ellipse(x + 78, y + 6, 116, 13, 'fill="#3f3350" opacity=".32"') +
    shape(wobble([P(x, y - 84), P(x + 150, y - 84), P(x + 146, y + 6), P(x + 5, y + 6)], 31, 2), '#c99762') +
    path(wobble([P(x + 9, y - 81), P(x + 142, y - 81), P(x + 128, y - 58), P(x + 22, y - 58)], 33, 1), 'fill="#6f4a3c"') +
    shape(wobble([P(x, y - 84), P(x - 40, y - 58), P(x - 30, y - 34), P(x + 4, y - 58)], 34, 2), '#dcae78') +
    shape(wobble([P(x + 150, y - 84), P(x + 190, y - 62), P(x + 180, y - 38), P(x + 147, y - 58)], 35, 2), '#dcae78') +
    path(curve([P(x + 18, y - 60), P(x + 46, y - 84), P(x + 82, y - 74), P(x + 116, y - 88), P(x + 134, y - 60), P(x + 76, y - 48)], true), `fill="#9c87b0" stroke="${INK}" stroke-width="3.5"`) +
    stroke(`M${x + 54} ${y - 24}h42M${x + 60} ${y - 12}h28`, INK, 3, 'opacity=".35"');
}

export function street() {
  return {
    sky: sky(),
    houses: houses(),
    ground: ground() + lamp(1570) + tree(210) + cardboardBox(292, 838),
  };
}
