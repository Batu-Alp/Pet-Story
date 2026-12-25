// Shared by the pictures (browser) and the sound effects (Node).
import { lerp } from './math.js';

/** Line times by beat, with fallbacks, so a scene still works when a beat has no line. */
export function beatMap(names, scene) {
  const map = {};
  names.forEach((name, i) => {
    const lines = scene.lines.filter((l) => l.beat === name);
    const start = lines.length ? lines[0].start : (scene.duration * i) / names.length;
    const end = lines.length ? lines[lines.length - 1].end : (scene.duration * (i + 0.85)) / names.length;
    map[name] = { start, end, at: (f) => lerp(start, end, f) };
  });
  return map;
}
