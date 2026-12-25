// Draws any moment of a story. `renderAt(t)` depends only on t, so the preview
// and the frame capture always show the same picture.
import { hash, lerp, smooth } from './math.js';
import * as streetMeeting from './scenes/street-meeting.js';

const SCENES = { 'street-meeting': streetMeeting };
const W = 1920;
const H = 1080;
const SVG = 'http://www.w3.org/2000/svg';

/** Line times with fallbacks, so a scene still works when a beat has no line. */
function beatMap(names, scene) {
  const map = {};
  names.forEach((name, i) => {
    const lines = scene.lines.filter((l) => l.beat === name);
    const start = lines.length ? lines[0].start : (scene.duration * i) / names.length;
    const end = lines.length ? lines[lines.length - 1].end : (scene.duration * (i + 0.85)) / names.length;
    map[name] = { start, end, at: (f) => lerp(start, end, f) };
  });
  return map;
}

/** Paper grain from seeded noise, drawn once. */
function paper() {
  const canvas = document.createElement('canvas');
  canvas.width = W / 2;
  canvas.height = H / 2;
  const context = canvas.getContext('2d');
  const image = context.createImageData(canvas.width, canvas.height);
  for (let i = 0; i < canvas.width * canvas.height; i++) {
    const x = i % canvas.width;
    const y = (i / canvas.width) | 0;
    const fibre = hash((x >> 2) + (y >> 1) * 977, 4);
    const v = 237 + hash(i, 3) * 11 + fibre * 6;
    image.data.set([v, v - 2, v - 8, 255], i * 4);
  }
  context.putImageData(image, 0, 0);
  canvas.className = 'paper';
  return canvas;
}

const div = (className) => Object.assign(document.createElement('div'), { className });

export async function createStage(root, story, timing) {
  await Promise.all([document.fonts.load('600 44px Grandstander', 'ğüşıöçİ'), document.fonts.load('700 120px Grandstander', 'ğüşıöçİ')]);

  root.className = 'stage';
  const world = div('world');
  const vignette = div('vignette');
  const title = div('title');
  const caption = div('caption');
  const page = div('page');
  root.replaceChildren(world, paper(), vignette, title, caption, page);
  title.textContent = story.title;
  title.lang = caption.lang = story.language;

  let words = [];
  let captionShown = '';
  function setCaption(text) {
    if (text === captionShown) return;
    captionShown = text;
    words = text.split(/\s+/).filter(Boolean).map((word) => Object.assign(document.createElement('span'), { textContent: word }));
    caption.replaceChildren(...words.flatMap((word) => [word, ' ']));
  }

  const prepared = new Map();
  let shown = null;
  let layers = {};

  function open(index) {
    if (shown === index) return;
    shown = index;
    layers = {};
    world.replaceChildren();
    if (!prepared.has(index)) prepared.set(index, SCENES[story.scenes[index].type].prepare(story.scenes[index]));
  }

  function paint({ camera, layers: list }) {
    for (const layer of list) {
      let el = layers[layer.id];
      if (!el) {
        const svg = document.createElementNS(SVG, 'svg');
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.setAttribute('class', 'layer');
        el = { node: document.createElementNS(SVG, 'g'), svg: null };
        svg.append(el.node);
        world.append(svg);
        layers[layer.id] = el;
      }
      if (el.svg !== layer.svg) {
        el.svg = layer.svg;
        el.node.innerHTML = layer.svg;
      }
      // Distant layers follow the camera less. The camera moves inside the SVG:
      // with a CSS transform the browser reuses old tiles, and a frame would then
      // depend slightly on the frames drawn before it.
      const zoom = 1 + (camera.zoom - 1) * layer.depth;
      const x = W / 2 - (W / 2 + (camera.x - W / 2) * layer.depth) * zoom;
      const y = H / 2 - (H / 2 + (camera.y - H / 2) * layer.depth) * zoom;
      el.node.setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${zoom.toFixed(5)})`);
    }
  }

  function renderAt(time) {
    const t = Math.min(Math.max(time, 0), timing.duration);
    let index = timing.scenes.findIndex((s) => t < s.start + s.duration);
    if (index < 0) index = timing.scenes.length - 1;
    const scene = timing.scenes[index];
    const config = story.scenes[index];
    const kind = SCENES[config.type];
    const local = t - scene.start;
    open(index);

    const cast = Object.fromEntries(Object.entries(config.cast).map(([role, id]) => [role, story.characters[id]]));
    paint(kind.render({
      t: local, duration: scene.duration, beat: beatMap(kind.beats, scene), cast, still: prepared.get(index), config,
    }));

    const line = scene.lines.findIndex((l) => local >= l.start - 0.25 && local < l.end + 0.3);
    if (line >= 0) {
      const { start, end } = scene.lines[line];
      const { text, caption: custom } = config.lines[line];
      const show = smooth(local, start - 0.25, start + 0.05) * (1 - smooth(local, end + 0.05, end + 0.3));
      setCaption(custom ?? text);
      // Words settle in one after another, at a calm reading pace.
      const pace = Math.min(0.16, (0.45 * (end - start)) / words.length);
      words.forEach((word, i) => {
        const seen = smooth(local, start + i * pace, start + i * pace + 0.35);
        word.style.opacity = seen.toFixed(3);
        word.style.transform = `translateY(${((1 - seen) * 14).toFixed(2)}px)`;
      });
      caption.style.opacity = show.toFixed(3);
      caption.style.transform = `translate(-50%, ${((1 - show) * 10).toFixed(2)}px)`;
    } else {
      setCaption('');
      caption.style.opacity = '0';
    }

    const intro = smooth(t, 0.35, 0.8) * (1 - smooth(t, scene.lines[0].end - 0.5, scene.lines[0].end));
    title.style.opacity = (index === 0 ? intro : 0).toFixed(3);
    page.style.opacity = Math.max(1 - smooth(t, 0, 0.7), smooth(t, timing.duration - 0.8, timing.duration - 0.05)).toFixed(3);
  }

  return { renderAt, duration: timing.duration, frames: timing.frames, fps: timing.fps };
}
