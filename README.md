# pet-story

Turns a pet's life story and a few photos into an illustrated animation video with
short on-screen texts, music and sound effects. Everything runs on your own computer.

> Early development. The example tells the story of a fictional cat; other animals come later.
> Written for Windows and macOS, but **tested only on Windows**.

## Try it

You need Node.js 20 or newer and ffmpeg. If ffmpeg is not on your
`PATH`, create `config.local.json` with `{ "ffmpegDir": "path/to/ffmpeg/bin" }`.

| Command | What it does |
|---|---|
| `npm install` | Installs Playwright |
| `npm run setup` | Downloads a headless browser into this folder |
| `npm run preview` | Opens a preview server on http://127.0.0.1:4173 |
| `npm run render` | Writes `build/<story>/video.mp4` |
| `npm test` | Checks timing and that frames are repeatable |

Add a story folder after `--` to use another story: `npm run render -- stories/my-pet`.
The `stories/` folder is ignored by git, so private stories and photos stay private.

Each line in `story.json` stays on screen for `seconds`, or for its reading time if that is
left out. `music.file` is looped or cut to fit the video. `"sounds": false` turns sound effects off,
and `"sounds": { "files": { "meow": "audio/meow.wav" } }` swaps in your own recording (`meow`, `meow-soft`, `meow-short`).

## Scenes

A story is a list of scenes in any order. Each line names the `beat` it belongs to, and the
action follows it. Scene lengths come from the lines.

| `type` | What happens | Beats |
|---|---|---|
| `street-meeting` | A person finds the pet on an autumn street | `settle` `wander` `reach` `approach` `bond` |
| `coming-home` | The pet steps out of its carrier in a new home | `arrive` `open` `step` |
| `hiding` | It hides behind the sofa until it smells food | `hide` `food` |
| `first-night` | It curls up beside its sleeping person | `quiet` `jump` `curl` |
| `cup` | It pushes a cup off the table | `look` `push` `crash` |
| `box` | It ignores its new bed and picks the box | `bed` `box` |
| `window` | Pet and person at the window in the evening | `window` `together` |
| `balcony-meeting` | At night a voice comes from below the balcony | `settle` `call` `meow` `name` |
| `settling-in` | It moves closer on the sofa and stays | `stay` `close` `family` |
| `mischief` | It scratches the sofa and empties the sewing basket | `proud` `scratch` `thread` |
| `fresh-laundry` | It naps on the ironed clothes | `ironed` `nap` |
| `parcel` | A parcel arrives and it takes the box | `arrive` `claim` |
| `bread` | It nibbles the bread on the table | `nibble` |
| `hide-and-seek` | It hides, play-fights with a hand, then cuddles | `hide` `bite` `love` |
| `asleep` | It sleeps curled up on a blanket | `asleep` |
| `photos` | One or two real photos on an album page | `show` |
| `drawn-to-photo` | Ending: the drawing turns into a real photo | `drawn` `real` |

Photos take `file`, `ratio` (width / height of the crop) and an optional
`focus` with `x`, `y` (0 to 1) and `zoom`. See [the example](examples/tarcin/story.json)
and [the test story](test/scenes/story.json), which covers the other scenes.

## Voice (optional)

Stories have no voice by default. There are two ways to add one, and scene timing follows both:

- **Your own recording:** add `"audio": "recordings/line1.wav"` to a line.
- **Generated Turkish voice:** needs Python 3.9 or newer. Run `npm run setup -- --voice`, then
  add `"voice": { "model": "tr_TR-dfki-medium" }` to the story. `npm run voices` writes samples
  with several settings. This voice does not allow commercial use.

## Licence

Code: [MIT](LICENSE). Voices, fonts and tools have their own licences; the generated
Turkish voice does not allow commercial use. See [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
