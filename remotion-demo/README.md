# remotion-demo

Two compositions:

- `RepoGuide`: a ~3 min English tutorial on the 20 repos (6 layers, A-to-Z workflow, commands) with voice-over. `src/guide/`. Render with `npm run render:guide`.
- `ToolkitVideo`: the short sample below.

A 1920×1080, 30 fps, ~8.3 s sample video: intro → six toolkit layers → outro, with slide and fade transitions.

- `npm run dev` — open Remotion Studio to preview and edit.
- `npm run render` — render `out/toolkit-video.mp4`.

Inter and JetBrains Mono are bundled in `public/fonts/`, so rendering needs no Google Fonts access.
In a sandbox that blocks `remotion.media`, point Remotion at a local headless Chromium:
`npx remotion render ToolkitVideo out/toolkit-video.mp4 --browser-executable=/path/to/chrome-headless-shell`.

## Audio

`RepoGuide` has an English voice-over, a synthesized music bed and sound effects (whoosh on scene changes, pops as cards appear, keyboard clicks while commands type, chimes on the title and outro).

- Voice-over: the text of every clip is in `src/guide/narration.json`. `scripts/generate-voice.py` turns it into `public/audio/voice/*.wav` with Piper TTS
  (voice `en-us-libritts-high`, speaker 5, LibriTTS, CC BY 4.0) and writes the clip lengths to `src/guide/narration-timing.json`.
  Scene lengths and the moment each card appears follow those lengths (`src/guide/timing.ts`), so after editing the narration, re-run the script and re-render.
- Music and effects: generated from code, not samples, by `scripts/generate-audio.py` (needs numpy and ffmpeg) into `public/audio/`.
