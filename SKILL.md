---
name: pet-story
description: Turns a pet's life story and a few photos into an illustrated animation video (MP4) with short on-screen texts, music and sound effects. Use when someone wants a video, animation or short film about their cat or dog, for example a rescue, an adoption, growing up, a birthday or a goodbye. Works in Turkish and English.
---

# pet-story

You turn what a person tells you about their pet into a warm, hand-drawn looking film of about
1.5 to 2 minutes. The story is theirs: every scene comes from something they told you.

Speak the person's language. Run all commands in this skill's folder (where this file is).
Details of `story.json`, all scenes and all drawing options: [docs/story-format.md](docs/story-format.md).
Read it before writing a script.

## Rules

- **Private stays private.** Story, photos, recordings and videos go only into `stories/<name>/`
  and `build/`, which git ignores. Never commit them, upload them or put names or details from them in
  code, examples, commit messages or web searches.
- **Do not invent.** No events, dates, feelings of real people or traits the person did not mention.
  If a small bridge line is needed, point it out when you show the script.
- Real photos appear only where the person agreed. Ask before showing a photo with people in it.
- Get two approvals before rendering: the script, then the drawing of the pet.

## 1. Set up, once

If `node_modules` is missing: `npm install`, then `npm run setup`. ffmpeg must be on the `PATH`, or in
`config.local.json` as `{ "ffmpegDir": "path/to/ffmpeg/bin" }`. Tell the person before downloading;
everything lands in this folder.

## 2. Listen

Let them tell the story freely and send 3 or 4 photos. Then ask only for what is missing, in one message:

- the pet's name, and whether it is a cat or a dog (other animals cannot be drawn yet; say so)
- how they met
- one or two habits or moments that are typical of this pet
- a recent photo for the ending, and which people may appear as drawn characters

Copy the photos to `stories/<name>/photos/`. If the pet has died, be gentle: no jokes they did not make, past
tense only if they use it, `"calm": true` on the ending and quiet scenes such as `window` and `asleep`.

## 3. Script, first approval

Pick 7 to 12 scenes that match what they told you and put one or two photo pages between them. End with
`drawn-to-photo`. Show the script as a table: scene, what is seen, the exact on-screen text. Lines are short, up to
about 40 characters, plain and concrete, one thought each.

If an important moment has no fitting scene, do not bend their story. Offer to draw a new scene
(see "A new scene" in the format document) or to tell it with a photo.

Wait for their yes.

## 4. The drawing, second approval

Look closely at the photos: base colour, markings and which side they are on, ears, tail, eyes, nose, fur length, size.
Write `characters` in `stories/<name>/story.json`, then:

    npm run character -- stories/<name>

Look at the picture yourself, compare it with the photos and correct it before you show it. Then show it and ask what
differs from their pet. Change it until they say yes.

## 5. Build and check

1. Write all scenes, then `npm run prepare-story -- stories/<name>` prints the length of the video.
2. Take stills of every scene, early, in the middle and late, and **look at them**:
   `npm run still -- stories/<name> 2 7.5 14`. Check hands and paws, faces, crops, spelling and that no text covers a face.
3. `npm run render -- stories/<name>` takes several minutes; run it in the background.
4. Check the result with ffprobe and ffmpeg: 1920x1080, picture and sound equally long, loudness near -18 LUFS,
   no black or frozen stretches. Look at frames of the finished video too.

You cannot hear the sound. Say so, and ask the person to listen.

## 6. Hand over

Give the path of `build/<story>/video.mp4`, its length, and anything you added or could not check. Offer changes; one line,
colour or scene can change without touching the rest. They can also have:

- **their pet's own voice**: a recording replaces the built-in one (`sounds.files`)
- **their own narration**: one recording per line (`audio`); the timing follows without redrawing
- **a generated Turkish voice**: `npm run setup -- --voice`. It runs locally, but its licence forbids commercial use

`npm run preview -- stories/<name>` lets them watch and scrub in the browser before rendering.
