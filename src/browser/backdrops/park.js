// A sunny park, wide enough to run across. Drawn once per scene, in three depths.
import { random } from '../math.js';
import { INK, P, box, curve, ellipse, group, n, path, stroke, wobble } from '../draw.js';
import { brush, shape } from './parts.js';

export const PARK_GROUND = 872; // where characters stand
const EDGE = 690;               // grass meets the trees
const [LEFT, RIGHT] = [-700, 3500];

const cloud = (x, y, s) => group(
  path(curve([P(-150, 12), P(-96, -22), P(-40, -34), P(18, -58), P(74, -30), P(136, -20), P(170, 12), P(60, 24), P(-60, 24)], true), 'fill="#fffaf0"') +
  path(curve([P(-140, 14), P(-60, 4), P(40, 9), P(160, 14), P(60, 26), P(-60, 26)], true), 'fill="#b9d3dc" opacity=".6"'), `translate(${x} ${y}) scale(${s})`, 'opacity=".9"');

function sky() {
  const r = random(810);
  let far = '';
  for (let x = LEFT; x < RIGHT; x += 420) far += path(curve([P(x - 420, 760), P(x - 120, 560 - r() * 70), P(x + 200, 530 - r() * 60), P(x + 560, 760)], true), `fill="${r.pick(['#a9c9a4', '#9dc09f', '#b5d0a6'])}"`);
  return '<defs><linearGradient id="noon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3d9"/><stop offset=".7" stop-color="#d6e9e0"/><stop offset="1" stop-color="#f6ecd0"/></linearGradient></defs>' +
    `<rect x="${LEFT}" y="-300" width="${RIGHT - LEFT}" height="1200" fill="url(#noon)"/>` + ellipse(1500, 130, 62, 62, 'fill="#fff3c4"') + ellipse(1500, 130, 120, 120, 'fill="#fff3c4" opacity=".35"') +
    [[250, 170, 1.2], [860, 90, 0.9], [1230, 260, 0.8], [1800, 190, 1.25], [2400, 110, 1]].map((c) => cloud(...c)).join('') + far;
}

function tree(r, x, base, s) {
  const [dark, light] = r.pick([['#5f8a5c', '#86ab72'], ['#6f9a5e', '#98b978'], ['#577f63', '#7da57d']]);
  const blobs = [[-70, -250, 78], [66, -262, 84], [0, -330, 92], [-6, -232, 86]];
  const blob = ([bx, by, br], k, fill) => ellipse(bx, by, br * k, br * k * 0.9, `fill="${fill}"`);
  return group(shape(curve([P(-20, 6), P(-12, -90), P(-18, -200), P(18, -200), P(12, -90), P(24, 6)], true, 0.8), '#8a5f4a', 5) +
    blobs.map((b) => ellipse(b[0], b[1], b[2] + 5, b[2] * 0.9 + 5, `fill="${INK}"`)).join('') + blobs.map((b) => blob(b, 1, dark)).join('') + blobs.map(([a, b, c]) => blob([a - c * 0.16, b - c * 0.2, c], 0.64, light)).join('') +
    Array.from({ length: 9 }, () => { const [a, b, c] = r.pick(blobs); return stroke(`M${n(a + r.between(-0.6, 0.5) * c)} ${n(b + r.between(-0.5, 0.6) * c)}q9 -9 18 0`, '#456b4c', 4, 'opacity=".5"'); }).join(''),
  `translate(${n(x)} ${n(base)}) scale(${n(s)})`);
}

function trees() {
  const r = random(820);
  let out = '';
  for (let x = LEFT + 40; x < RIGHT; x += r.between(210, 390)) out += tree(r, x, EDGE + 14, r.between(0.85, 1.4));
  let hedge = '';
  for (let x = LEFT; x < RIGHT; x += 74) hedge += ellipse(x, EDGE + 16, 56, r.between(30, 46), `fill="#6c9561" stroke="${INK}" stroke-width="4"`);
  return out + hedge;
}

const bench = (x) => ellipse(x + 120, 748, 160, 12, 'fill="#3b4a35" opacity=".3"') + stroke(`M${x + 24} 640V746M${x + 216} 640V746M${x + 40} 704V750M${x + 200} 704V750`, INK, 14) + stroke(`M${x + 24} 640V746M${x + 216} 640V746M${x + 40} 704V750M${x + 200} 704V750`, '#4c5878', 6) +
  [606, 632, 658, 692].map((y, i) => shape(box(x - 8, y, 256, 19, i + 3, 1.5), i === 3 ? '#c98a55' : '#b9743f', 4)).join('');

function ground() {
  const r = random(830);
  let out = path(wobble([P(LEFT, EDGE + 26), P(RIGHT, EDGE + 26), P(RIGHT, 1500), P(LEFT, 1500)], 5, 3), 'fill="#94b86c"') + stroke(`M${LEFT} ${EDGE + 26}H${RIGHT}`, INK, 4, 'opacity=".6"') +
    // A sandy path and mown stripes.
    path(curve([P(LEFT, 772), P(200, 760), P(1100, 778), P(2200, 762), P(RIGHT, 774), P(RIGHT, 806), P(2200, 794), P(1100, 812), P(200, 792), P(LEFT, 804)], true, 0.8), 'fill="#e8cf9c" stroke="#a58a5c" stroke-width="3"') +
    brush(r, LEFT, 820, RIGHT - LEFT - 100, 400, '#cfe08f', 110, 0.4) + brush(r, LEFT, 820, RIGHT - LEFT - 100, 400, '#5f8a4c', 90, 0.35);
  let blades = '';
  for (let i = 0; i < 300; i++) { const [x, y] = [r.between(LEFT, RIGHT), r.between(824, 1190)]; blades += `M${n(x)} ${n(y)}l-5 ${n(r.between(-16, -9))}M${n(x)} ${n(y)}l3 ${n(r.between(-19, -11))}`; }
  out += stroke(blades, '#5f8a4c', 3.4, 'opacity=".75"');
  for (let i = 0; i < 70; i++) {
    const [x, y] = [r.between(LEFT, RIGHT), r.between(840, 1180)];
    const color = r.pick(['#fffaf0', '#f4a3a0', '#ffd27a', '#fffaf0']);
    out += [0, 72, 144, 216, 288].map((a) => ellipse(x + Math.cos((a * Math.PI) / 180) * 6, y + Math.sin((a * Math.PI) / 180) * 5, 4.4, 4, `fill="${color}"`)).join('') + ellipse(x, y, 3.4, 3, 'fill="#e0a83c"');
  }
  return out + bench(120) + bench(1980);
}

export const park = () => ({ sky: sky(), trees: trees(), ground: ground() });
