# Third-party components

The code in this repository is MIT licensed. The components below keep their own
licences. Unless noted, they are downloaded by `npm run setup` and are not part
of this repository. Checked on 2026-12-25.

| Component | Use | Licence | In the repository? |
|---|---|---|---|
| [Piper](https://github.com/OHF-Voice/piper1-gpl) 1.9.2 (`piper-tts`) | Optional local speech, run as a separate program | GPL-3.0-or-later | No |
| [Playwright](https://github.com/microsoft/playwright) 1.66.1 | Frame capture | Apache-2.0 | No |
| Chromium headless shell | Frame capture | BSD-3-Clause and others | No |
| [ffmpeg](https://ffmpeg.org) | Encoding, installed by the user | LGPL or GPL, depending on the build | No |
| [Grandstander](https://github.com/Etcetera-Type-Co/Grandstander) font | Titles and captions | SIL OFL 1.1 ([text](assets/fonts/Grandstander-OFL.txt)) | Yes |

## Voices (optional)

| Voice | Language | Licence | Commercial use |
|---|---|---|---|
| [`tr_TR-dfki-medium`](https://huggingface.co/rhasspy/piper-voices/tree/main/tr/tr_TR/dfki/medium), trained on [DFKI OT data](https://github.com/marytts/dfki-ot-data) | Turkish | CC BY-NC-SA 4.0 | **Not allowed** |

A video narrated with this voice should credit it and must not be used
commercially; that may include monetised channels. Recording the narration
yourself avoids the restriction.

### Turkish Piper voices we do not use

| Voice | Reason |
|---|---|
| `fahrettin`, `fettah` | Removed from the official collection at the request of the contributors. Mirrors still exist. |
| `dcx514ai/piper-tr-turkish-tts-high` and its `turkishai` mirror | Marked MIT, but the author [states](https://huggingface.co/dcx514ai/piper-tr-turkish-tts-high/discussions/1) that the speaker did not consent. |
| `dcx514ai/piper-tr-turkish-tts-xlow` | Same author; source of the recordings is not stated. |
| `dcx514ai/piper-tr-turkish-tts-medium` | Its model card says the licence is undecided. |
| `99eren99/piper-turkish-tts` | No licence. |

## Music

| Track | Author | Licence | In the repository? |
|---|---|---|---|
| ["Vaporware"](https://opengameart.org/content/calm-piano-1-vaporware) | The Cynic Project (cynicmusic.com, pixelsphere.org) | CC0 1.0 | Yes, `assets/music/vaporware.mp3` |

CC0 does not require credit; the author is named as a courtesy.

## Sound effects

All in `assets/sounds`, trimmed, filtered and levelled for this project.

| Files | Source | Author | Licence |
|---|---|---|---|
| `meow` | [meow-1.wav](https://freesound.org/people/nathan-osman/sounds/686775/) | nathan-osman | CC0 1.0 |
| `meow-soft`, `meow-short` | [Kitten mewing / young baby cat meowing](https://freesound.org/people/XxTamisxx/sounds/735643/) | XxTamisxx | CC0 1.0 |
| `bark`, `bark-soft`, `bark-short` | [Dog barking mono](https://opengameart.org/content/dog-barking-mono) (OGA-BY 3.0 or CC0; used under CC0) | Brandon Morris, submitted by HaelDB | CC0 1.0 |
| `purr` | [Purr (10 sec loopable)](https://commons.wikimedia.org/wiki/File:Purr_(10_sec_loopable).ogg) | Insanejeff at English Wikipedia | Public domain, released by the author |
| `crunch-1` to `crunch-3` | [7 Eating Crunches](https://opengameart.org/content/7-eating-crunches) | StarNinjas | CC0 1.0 |
| `step`, `leaves` | [Different steps on wood, stone, leaves, gravel and mud](https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud) | TinyWorlds | CC0 1.0 |
| `crash`, `thud`, `land-soft`, `carton` | [75 CC0 breaking / falling / hit sfx](https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx) | rubberduck | CC0 1.0 |
| `latch`, `slide`, `paper`, `carton` | [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) | rubberduck | CC0 1.0 |
| `chime` | Generated for this project | pet-story | MIT |

## Photos in the examples

Tarçın and Hazel are fictional. Different cats stand in for Tarçın; resized from the originals.

| File in `examples` | Source | Author | Licence |
|---|---|---|---|
| `tarcin/photos/stretching.jpg` | [Stretching red cat](https://commons.wikimedia.org/wiki/File:Stretching_red_cat.jpg) | Gehadad | CC0 1.0 |
| `tarcin/photos/washing.jpg` | [Ginger and white cat](https://commons.wikimedia.org/wiki/File:Ginger_and_white_cat.jpg) | Karin Laurila | CC0 1.0 |
| `tarcin/photos/today.jpg` | [Chester at Brunswick Square Gardens](https://commons.wikimedia.org/wiki/File:Chester_at_Brunswick_Square_Gardens_2023-02-05.jpg) | Andy Li | CC0 1.0 |
| `hazel/photos/window.jpg` | [Dog looking out window](https://commons.wikimedia.org/wiki/File:Picography-dog-looking-out-window-1.jpg) | Picography | CC0 1.0 |
| `hazel/photos/yawning.jpg` | [Dog yawning](https://commons.wikimedia.org/wiki/File:Picography-dog-yawning-1.jpg) | Picography | CC0 1.0 |
| `hazel/photos/today.jpg` | [Shiba inu forest walk](https://commons.wikimedia.org/wiki/File:Picography-shiba-inu-dog-forest-walk-sm-1.jpg) | Picography | CC0 1.0 |
