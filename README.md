# pet-story

Turns a pet's life story and a few photos into an illustrated animation video with
short on-screen texts and music. Everything runs on your own computer.

> Early development. So far there is one scene, a street meeting, with a fictional cat.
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
left out. `music.file` is looped or cut to fit the video.

## Voice (optional)

Stories have no voice by default. There are two ways to add one, and scene timing follows both:

- **Your own recording:** add `"audio": "recordings/line1.wav"` to a line.
- **Generated Turkish voice:** needs Python 3.9 or newer. Run `npm run setup -- --voice`, then
  add `"voice": { "model": "tr_TR-dfki-medium" }` to the story. `npm run voices` writes samples
  with several settings. This voice does not allow commercial use.

## Licence

Code: [MIT](LICENSE). Voices, fonts and tools have their own licences; the generated
Turkish voice does not allow commercial use. See [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
