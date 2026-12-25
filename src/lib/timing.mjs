// Turns measured narration lengths into a timeline. Pure, so it is easy to test.

/**
 * @param story      story.json contents
 * @param durations  { "<sceneId>/<lineId>": seconds }
 */
export function buildTiming(story, durations) {
  const { fps } = story.video;
  const toFrame = (s) => Math.ceil(s * fps - 1e-6) / fps;
  let start = 0;
  const scenes = story.scenes.map((scene) => {
    let cursor = scene.leadIn ?? 1;
    const lines = scene.lines.map((line, i) => {
      const length = durations[`${scene.id}/${line.id}`];
      if (!(length > 0)) throw new Error(`No narration length for ${scene.id}/${line.id}`);
      if (i > 0) cursor += line.pauseBefore ?? scene.pause ?? 0.5;
      const timed = { id: line.id, beat: line.beat, start: cursor, end: cursor + length };
      cursor += length;
      return timed;
    });
    const duration = toFrame(cursor + (scene.tail ?? 1));
    const timed = { id: scene.id, start, duration, lines };
    start += duration;
    return timed;
  });
  return { fps, duration: start, frames: Math.round(start * fps), scenes };
}
