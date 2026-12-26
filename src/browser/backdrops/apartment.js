// A tall apartment block on a winter night. The first floor has a balcony above the parking lot.
import { hash, random } from '../math.js';
import { INK, P, box, curve, ellipse, group, n, path, stroke, wobble } from '../draw.js';
import { GLOW, brush, shape } from './parts.js';

export const YARD = 880;     // where a cat stands
export const BALCONY = 610;  // floor of the first-floor balcony
export const RAIL = BALCONY - 172;
const [LEFT, RIGHT] = [430, 1650];
const STOREY = 400;
const STOREYS = 8;           // drawn ones; the block goes on above the picture

const pane = (x, y, w, h, lit) => shape(box(x - 9, y - 9, w + 18, h + 18, (x + y) | 0, 1.5), '#f4ead2', 3.5) +
  path(box(x, y, w, h, x | 0, 1), `fill="${lit ? GLOW : '#5d7392'}" stroke="${INK}" stroke-width="3"`) +
  (lit ? path(`M${x + 2} ${y + 2}h${w * 0.3}q-6 ${h * 0.5} -${n(w * 0.28)} ${h * 0.8}zM${x + w - 2} ${y + 2}h-${w * 0.3}q6 ${h * 0.5} ${n(w * 0.28)} ${h * 0.8}z`, 'fill="#f0a95c" opacity=".7"') : stroke(`M${x + w * 0.2} ${y + h * 0.7}L${x + w * 0.6} ${y + h * 0.25}`, '#fff', 7, 'opacity=".16"')) +
  stroke(`M${x + w / 2} ${y}v${h}`, '#f4ead2', 6);

const balcony = (x, w, floor, color) => {
  let bars = '';
  for (let bx = x + 26; bx < x + w - 10; bx += 38) bars += `M${bx} ${floor - 160}V${floor - 6}`;
  return stroke(bars, INK, 11) + stroke(bars, '#f4ead2', 5) +
    shape(box(x - 10, floor - 176, w + 20, 18, x | 0, 1.5), color, 4.5) + shape(box(x - 16, floor - 6, w + 32, 34, x | 0, 1.5), '#e3cda6', 4.5);
};

/** The person's balcony: everything behind them. */
const doorway = () => path(box(790, BALCONY - 330, 250, 330, 3, 1.5), `fill="#f4ead2" stroke="${INK}" stroke-width="4.5"`) +
  path(box(806, BALCONY - 314, 218, 312, 4, 1), `fill="${GLOW}" stroke="${INK}" stroke-width="3.5"`) +
  path(`M808 ${BALCONY - 312}h58q-4 150 -40 308h-18z`, 'fill="#f0a95c" opacity=".75"') + pane(1090, BALCONY - 290, 190, 170, true);

function sky() {
  const r = random(610);
  let far = '';
  for (let x = -500; x < 2500;) {
    const w = r.between(170, 280);
    const h = r.between(420, 1100);
    far += path(box(x, 1000 - h, w, h + 200, x | 0, 2), `fill="${r.pick(['#474a75', '#3f436d', '#504f7c'])}"`);
    for (let i = 0; i < 14; i++) if (r() > 0.45) far += path(box(x + 22 + (i % 3) * (w / 3.4), 1040 - h + Math.floor(i / 3) * 74, 22, 30, i, 1), 'fill="#ffd08a" opacity=".7"');
    x += w + r.between(-10, 60);
  }
  let stars = '';
  for (let i = 0; i < 60; i++) stars += ellipse(r.between(-400, 2400), r.between(-1500, 200), 3, 3, 'fill="#fff6d8" opacity=".7"');
  return '<defs><linearGradient id="dusk" gradientUnits="userSpaceOnUse" x1="0" y1="-1400" x2="0" y2="900"><stop offset="0" stop-color="#22264e"/><stop offset=".6" stop-color="#363b6c"/><stop offset="1" stop-color="#5d5686"/></linearGradient></defs>' +
    '<rect x="-1200" y="-2600" width="4400" height="4400" fill="url(#dusk)"/>' + stars + far;
}

function building() {
  const r = random(620);
  const top = BALCONY - STOREY * STOREYS;
  let out = `<rect x="${LEFT}" y="${top}" width="${RIGHT - LEFT}" height="${YARD - 40 - top}" fill="#d9a982" stroke="${INK}" stroke-width="6"/>`;
  out += `<rect x="${RIGHT - 90}" y="${top}" width="87" height="${YARD - 44 - top}" fill="#6a4a5c" opacity=".2"/>`;
  for (let f = 0; f < STOREYS; f++) {
    const floor = BALCONY - f * STOREY;
    out += brush(r, LEFT + 20, floor - 370, 1040, 360, '#fff0d4', 9, 0.24) + brush(r, LEFT + 20, floor - 370, 1040, 360, '#7a3f3a', 6, 0.13);
    out += shape(box(LEFT - 8, floor + 12, RIGHT - LEFT + 16, 20, f + 2, 1.5), '#c98f6d', 4);
    out += pane(490, floor - 270, 150, 160, r() > 0.4) + pane(1450, floor - 270, 130, 160, r() > 0.5);
    if (f) out += pane(806, floor - 314, 200, 312, r() > 0.45) + pane(1090, floor - 290, 190, 170, r() > 0.45) + balcony(730, 620, floor, '#8b6f8c');
  }
  return out;
}

const bare = (x, s) => group(stroke('M0 0C-6 -120 8 -220 0 -330M-2 -150C-40 -210 -80 -230 -110 -300M2 -190C50 -240 70 -280 110 -340M-60 -236C-70 -280 -60 -310 -66 -350M0 -300C-20 -350 -30 -380 -26 -430M0 -320C24 -360 30 -390 46 -430M66 -272C96 -280 120 -276 146 -300', INK, 17) +
  stroke('M0 0C-6 -120 8 -220 0 -330M-2 -150C-40 -210 -80 -230 -110 -300M2 -190C50 -240 70 -280 110 -340M-60 -236C-70 -280 -60 -310 -66 -350M0 -300C-20 -350 -30 -380 -26 -430M0 -320C24 -360 30 -390 46 -430M66 -272C96 -280 120 -276 146 -300', '#806072', 8), `translate(${x} ${YARD - 22}) scale(${s})`);

const car = (x) => ellipse(x + 290, YARD + 26, 330, 20, 'fill="#25223a" opacity=".45"') +
  shape(curve([P(x, YARD + 4), P(x + 4, YARD - 66), P(x + 50, YARD - 92), P(x + 130, YARD - 104), P(x + 200, YARD - 172), P(x + 380, YARD - 176), P(x + 468, YARD - 106), P(x + 560, YARD - 88), P(x + 578, YARD - 40), P(x + 572, YARD + 4)], true, 0.75), '#e9e8ea', 5) +
  shape(curve([P(x + 160, YARD - 104), P(x + 212, YARD - 156), P(x + 280, YARD - 160), P(x + 280, YARD - 104)], true, 0.3), '#4c5878', 4) + shape(curve([P(x + 296, YARD - 104), P(x + 296, YARD - 160), P(x + 372, YARD - 158), P(x + 436, YARD - 104)], true, 0.3), '#4c5878', 4) +
  stroke(`M${x + 288} ${YARD - 100}V${YARD - 8}M${x + 156} ${YARD - 90}q-10 40 6 80M${x + 306} ${YARD - 80}h26M${x + 8} ${YARD - 26}H${x + 60}`, INK, 3.5, 'opacity=".5"') + ellipse(x + 24, YARD - 62, 15, 11, `fill="#ffe9b0" stroke="${INK}" stroke-width="4"`) +
  [116, 462].map((w) => ellipse(x + w, YARD, 46, 46, `fill="#3a3448" stroke="${INK}" stroke-width="5"`) + ellipse(x + w, YARD, 23, 23, `fill="#b8b8c6" stroke="${INK}" stroke-width="4"`)).join('');

function yard() {
  const r = random(630);
  let out = `<rect x="${LEFT + 3}" y="${BALCONY + 34}" width="${RIGHT - LEFT - 6}" height="${YARD - BALCONY - 74}" fill="#5b4660" opacity=".3"/>` +
    [560, 1420].map((x) => pane(x, BALCONY + 90, 110, 66, false)).join('') +
    // Asphalt with a stone kerb in front of the wall.
    path(wobble([P(-1000, YARD - 40), P(2900, YARD - 40), P(2900, 1700), P(-1000, 1700)], 4, 3), 'fill="#6b6a7d"') +
    brush(r, -300, YARD, 2500, 240, '#a3a2b4', 60, 0.3) + brush(r, -300, YARD, 2500, 240, '#3f3d52', 50, 0.3);
  for (let i = 0; i < 90; i++) out += ellipse(r.between(-300, 2200), r.between(YARD - 4, 1090), r.between(2, 5), 2, `fill="${r.pick(['#c9c6d2', '#47455a'])}" opacity=".6"`);
  for (let x = -300; x < 2300; x += 150) out += shape(box(x, YARD - 58, 150, 26, x + 900, 2), x % 100 ? '#b9b1a6' : '#aba398', 4);
  out += path(wobble([P(690, YARD + 2), P(722, YARD + 2), P(560, 1200), P(480, 1200)], 9, 3), 'fill="#d8d2c4" opacity=".55"');
  // Clipped bushes at the foot of the wall.
  const bush = (x, w) => path(curve([P(x, YARD - 6), P(x + 6, YARD - 60), P(x + w * 0.3, YARD - 88), P(x + w * 0.62, YARD - 80), P(x + w - 8, YARD - 56), P(x + w, YARD - 6)], true, 0.9), `fill="#59755d" stroke="${INK}" stroke-width="5"`) +
    stroke(`M${x + 30} ${YARD - 44}q14 -12 28 0M${n(x + w * 0.5)} ${YARD - 54}q14 -12 28 0M${n(x + w * 0.34)} ${YARD - 28}q14 -12 28 0`, '#86a283', 5);
  return out + bush(420, 170) + bush(540, 220) + bare(200, 1.25) +
    // Light from the flat falls on the ground.
    '<defs><radialGradient id="spill"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + ellipse(1040, YARD + 6, 420, 70, 'fill="url(#spill)"');
}

/** Night over everything but the lit balcony and the ground below it. */
const dark = () => '<defs><radialGradient id="late" gradientUnits="userSpaceOnUse" cx="1040" cy="640" r="900"><stop offset="0" stop-color="#1c1d47" stop-opacity="0"/><stop offset=".4" stop-color="#1c1d47" stop-opacity=".12"/><stop offset="1" stop-color="#1c1d47" stop-opacity=".42"/></radialGradient></defs><rect x="-1200" y="-2900" width="4400" height="4700" fill="url(#late)"/>';

export const apartment = () => ({ sky: sky(), building: building() + yard() + doorway(), car: car(1330), rail: balcony(730, 620, BALCONY, '#5f908d'), light: dark() });

/** Stars that twinkle, drawn over the still sky. */
export const twinkle = (t) => Array.from({ length: 26 }, (_, i) => {
  const s = 3 + hash(i, 82) * 4;
  const glow = Math.max(0, Math.sin(t * (1.1 + hash(i, 83)) + i * 2.4));
  return stroke(`M${n(-300 + hash(i, 80) * 2500)} ${n(-1500 + hash(i, 81) * 1650)}m${n(-s)} 0h${n(s * 2)}m${n(-s)} ${n(-s)}v${n(s * 2)}`, '#fff6d8', 2.5, `opacity="${n(glow)}"`);
}).join('');
