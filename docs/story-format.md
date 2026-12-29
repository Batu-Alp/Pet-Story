# Story format

A story is a folder with a `story.json`, its photos and, if there are any, recordings.
Complete examples: [Tarçın](../examples/tarcin/story.json) (cat, Turkish) and
[Hazel](../examples/hazel/story.json) (dog, English).

```json
{
  "version": 1,
  "language": "en",
  "title": "Hazel",
  "video": { "width": 1920, "height": 1080, "fps": 30 },
  "characters": { "hazel": { "type": "dog" }, "sam": { "type": "person" } },
  "scenes": [],
  "music": { "file": "../../assets/music/vaporware.mp3", "start": 0, "fadeIn": 1.5, "fadeOut": 3 }
}
```

`language` is `tr` or `en`. File paths are relative to the story folder.

## Scenes

```json
{
  "id": "park", "type": "fetch", "cast": { "pet": "hazel", "person": "sam" },
  "leadIn": 1, "pause": 0.5, "tail": 1.6,
  "lines": [
    { "id": "park-1", "beat": "ready", "seconds": 3.2, "text": "The best word of the day: ball!" }
  ]
}
```

- Scenes can come in any order and can be left out or repeated. Ids are unique.
- Each line names the `beat` it belongs to and the action follows it. Give every beat of the
  scene at least one line, in the order of the table. A beat can have several lines.
- A line stays on screen for `seconds`, or for its reading time if that is left out.
  `leadIn`, `pause` and `tail` are the seconds before, between and after the lines.
- Short lines read best: up to about 40 characters, one thought each.

| `type` | What happens | Beats | Best for |
|---|---|---|---|
| `street-meeting` | A person finds the pet on an autumn street | `settle` `wander` `reach` `approach` `bond` | any |
| `balcony-meeting` | At night a voice comes from below the balcony | `settle` `call` `meow` `name` | any |
| `shelter-meeting` | The pet waits behind a gate until someone stops | `wait` `look` `choose` | any |
| `coming-home` | It steps out of its carrier in a new home | `arrive` `open` `step` | any |
| `hiding` | It hides behind the sofa until it smells food | `hide` `food` | any |
| `settling-in` | It moves closer on the sofa and stays | `stay` `close` `family` | any |
| `first-night` | It curls up beside its sleeping person | `quiet` `jump` `curl` | any |
| `fetch` | It races after a ball in the park and brings it back | `ready` `chase` `back` | dogs |
| `hide-and-seek` | It hides, play-fights with a hand, then cuddles | `hide` `bite` `love` | any |
| `parcel` | A parcel arrives and it takes the box | `arrive` `claim` | any |
| `box` | It ignores its new bed and picks the box | `bed` `box` | any |
| `mischief` | It scratches the sofa and empties the sewing basket | `proud` `scratch` `thread` | cats |
| `cup` | It pushes a cup off the table | `look` `push` `crash` | cats |
| `bread` | It nibbles the bread on the table | `nibble` | cats |
| `fresh-laundry` | It naps on the ironed clothes | `ironed` `nap` | cats |
| `window` | Pet and person at the window in the evening | `window` `together` | any |
| `asleep` | It sleeps on a blanket and dreams | `asleep` | any |
| `photos` | One or two real photos on an album page | `show` | any |
| `drawn-to-photo` | Ending: the drawing turns into a real photo | `drawn` `real` | any |

Extra settings:

- `photos`: `"photos": [{ "file": "photos/a.jpg", "ratio": 1.4, "focus": { "x": 0.5, "y": 0.4, "zoom": 1.2 } }]`.
  `ratio` is width / height of the crop; `focus` is the centre of the crop, from 0 to 1.
- `drawn-to-photo`: `"photo"` as above, with `"facing": "left"` or `"right"` to match the photo.
  `"calm": true` leaves out confetti and the pet's voice, for a goodbye.
- `asleep`: `"dreams"`, a list of `ball`, `bone`, `bread`, `thread`, `box`; `"blanket"`, a colour.
- `fetch`: `"ball"`, a colour.

## Pets

Colours are hex codes. Everything except `type` and `coat` (`base` and the darker `shade`) can be left out.

| Setting | Cat | Dog |
|---|---|---|
| `coat` | `base`, `shade`, `stripes`, `pattern: "fine"` for a tabby | `base`, `shade`, `fur`: `short` or `long` |
| `ears` | `inner`, `size`, `tuft` | `shape`: `floppy`, `pricked` or `folded`; `inner`, `color`, `size` |
| `tail` | `length`, `thickness` | `shape`: `straight`, `curled`, `plume` or `short`; `length`, `thickness` |
| `muzzle` | | 0.8 short to 1.25 long |
| `markings`, colours | `muzzle` `bib` `socks` `toes` `tailTip` `chin` `brow` `bridge` `belly` `saddle` | `muzzle` `bib` `socks` `toes` `tailTip` `cheeks` `blaze` `brows` `mask` `belly` `saddle` |
| `markings.patches` | list of `{ at, height, width, length, color, turn, opacity }` | the same |
| `markings.eyePatch` | | `{ "side": "left", "color": "#…" }` |
| `eyes`, `nose` | needed | optional |
| `collar` | a colour | a colour |
| `size` | 0.8 to 1.15 | 0.8 to 1.15 |
| `headScale` | 1.2 for a kitten | 1.2 for a puppy |

In a patch, `at` runs from 0 at the hip to 1 at the chest and `height` from -1 at the belly to 1 at the back.
A pet that grows up is two characters: a young one with `headScale`, and the adult.

## People

`type: "person"` with `skin`, `hair`, `coat`, `hat`, `scarf`, `trousers`, `boots` for outdoors and
`sweater`, `slippers` for indoors. `"hairStyle": "short"` gives short hair, `zip` a coloured zip.

## Sound

- `music.file` is looped or cut to fit. `music.loudness` defaults to -18 LUFS, or -30 under a voice.
- `"sounds": false` turns effects off, for the story or for one scene. `"sounds": { "gain": 0.7 }` lowers them.
- Your pet's own voice: `"sounds": { "files": { "meow": "audio/meow.wav" } }`. Cats use
  `meow`, `meow-soft`, `meow-short` and `purr`, dogs `bark`, `bark-soft` and `bark-short`.
- Your own narration: `"audio": "recordings/line1.wav"` on a line. The line then lasts as long as the
  recording and everything after it moves along.

## A new scene

A scene is one file in `src/browser/scenes`, listed in `index.js`. It exports:

- `beats`: the names lines can use
- `prepare(scene)`: scenery that never changes, drawn once
- `render({ t, duration, beat, cast, config, still })`: camera and layers at second `t`
- `sounds({ beat, duration, config })`, optional: `{ name, at, gain, until }`
- `photoFiles(scene)`, optional: photos it needs

Rules: a frame depends only on `t`, so no clock, no `Math.random()` and no state. Tie every moment to a
beat (`beat.chase.start`, `beat.chase.at(0.5)`), never to a fixed second. Draw pets with `drawPet`, so the scene
works for every animal. Keep the lowest 140 pixels free for the text. `fetch.js` is a good model.
Add the scene to an example or to `test/scenes/story.json`; the tests check that every type is covered.
