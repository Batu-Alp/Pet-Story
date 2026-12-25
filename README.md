# pet-story

Turns a pet's life story and a few photos into a narrated, illustrated animation video.
Everything runs on your own computer.

> Early development. So far there is one scene, a street meeting, with a fictional cat.
> Written for Windows and macOS, but **tested only on Windows**.

## Try it

You need Node.js 20 or newer, Python 3.9 or newer, and ffmpeg. If ffmpeg is not on your
`PATH`, create `config.local.json` with `{ "ffmpegDir": "path/to/ffmpeg/bin" }`.

| Command | What it does |
|---|---|
| `npm install` | Installs Playwright |
| `npm run setup` | Downloads Piper, a headless browser and the voices into this folder |
| `npm run preview` | Opens a preview server on http://127.0.0.1:4173 |
| `npm run voices` | Reads the first scene with several voice settings |
| `npm run render` | Writes `build/<story>/video.mp4` |
| `npm test` | Checks timing and that frames are repeatable |

Add a story folder after `--` to use another story: `npm run render -- stories/my-pet`.
The `stories/` folder is ignored by git, so private stories and photos stay private.

To use your own voice for a line, add `"audio": "recordings/line1.wav"` to it in
`story.json`. Scene timing follows the recording.

## Licence

Code: [MIT](LICENSE). Voices, fonts and tools have their own licences; the Turkish voice
does not allow commercial use. See [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
