# pet-story

**English** · [Türkçe](README.tr.md)

A free skill for [Claude Code](https://claude.com/claude-code) that turns your pet's life story and a few photos into
an illustrated animation video with short on-screen texts, music and sound effects.

![Four scenes: an orange cat meets someone on the street, a dog runs after a ball, a dog is adopted at a shelter, a dog dreams of its ball](docs/scenes.jpg)

- **Your story.** Scenes come from what you tell, not from a fixed template: a rescue, a shelter adoption, growing up, a goodbye.
- **Your pet.** The drawn cat or dog gets the colours, markings, ears and tail from your photos. Real photos appear in between, and at the end the drawing turns into a real one.
- **You decide.** You approve the script and the drawing before the video is made.
- **About 1.5 to 2 minutes**, 1920x1080 MP4, in Turkish or English.

> Early version. It draws cats and dogs; other animals may follow.
> Written for Windows and macOS, but **tested only on Windows**.

## Install

You need [Claude Code](https://claude.com/claude-code), [Node.js](https://nodejs.org) 20 or newer and
[ffmpeg](https://ffmpeg.org/download.html).

```
git clone https://github.com/Batu-Alp/Pet-Story.git ~/.claude/skills/pet-story
cd ~/.claude/skills/pet-story
npm install
npm run setup
```

`setup` downloads a headless browser into this folder. If ffmpeg is not on your `PATH`, create `config.local.json` with
`{ "ffmpegDir": "path/to/ffmpeg/bin" }`.

## Use

Open Claude Code and tell it your story, with 3 or 4 photos:

> /pet-story We found Hazel at the shelter three years ago. She was afraid of everything except tennis balls…

1. Claude asks only for what is missing and writes a script. You approve it.
2. It draws your pet from the photos. You say what to change until it looks right.
3. It makes the video. Texts, colours and single scenes can still be changed afterwards.

You can add your pet's own meow or bark, or record the story in your own voice; the timing follows your recording.

## Privacy

Drawing, sound and video are made on your computer, and this project uploads nothing. Claude Code itself does send what you
write and the photos you show it to Anthropic, as in any conversation with Claude. Your stories stay in `stories/` and
videos in `build/`; git ignores both.

## Without Claude

Stories are plain JSON files, so you can also write them by hand. See the [story format](docs/story-format.md).

| Command | What it does |
|---|---|
| `npm run preview -- examples/hazel` | Opens a preview on http://127.0.0.1:4173 |
| `npm run character -- examples/hazel` | Draws the characters in several poses |
| `npm run still -- examples/hazel 5 12.5` | Saves single frames, at these seconds |
| `npm run render -- examples/hazel` | Writes `build/<story>/video.mp4`, in several minutes |
| `npm test` | Checks timing, sounds and that frames are repeatable |

The two examples, Tarçın the cat (Turkish) and Hazel the dog (English), are fictional.

## Voice (optional)

Videos have no voice by default. Besides your own recordings there is a generated Turkish voice that runs locally:
`npm run setup -- --voice` (needs Python 3.9 or newer), then `"voice": { "model": "tr_TR-dfki-medium" }` in the story.
Its licence does **not** allow commercial use.

## Licence

Code: [MIT](LICENSE). Music, sounds, photos, font and tools have their own licences, listed in
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
