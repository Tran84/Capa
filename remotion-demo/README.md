# remotion-demo

Main compositions:

- `RepoGuide` (English, ~3 min) and `RepoGuideVi` (Vietnamese, ~3 min): a narrated tutorial on the 20 repos (6 layers, A-to-Z workflow, commands).
  Both use the same scenes in `src/guide/`; on-screen text is in `src/guide/content.ts`.
  Render with `npm run render:guide` or `npm run render:guide:vi`.
- `ClaudeReel-r1`…`r4` (`-vi`, `-en`), `Story1`, `Post1`: short vertical Reels and stills for the Capo AI page, in `src/claude-reels/`.
- `TutorVideo` (`npm run render:tutor`) and `EnglishTutorVideo` (`npm run render:english-tutor`): vertical tutor videos.
- `ToolkitVideo`: the short sample below.

The daily content workflow for the Capo AI page is in `.claude/skills/noi-dung-capo-ai`.

A 1920×1080, 30 fps, ~8.3 s sample video: intro → six toolkit layers → outro, with slide and fade transitions.

- `npm run dev` — open Remotion Studio to preview and edit.
- `npm run render` — render `out/toolkit-video.mp4`.

Inter and JetBrains Mono are bundled in `public/fonts/`, so rendering needs no Google Fonts access.
In a sandbox that blocks `remotion.media`, point Remotion at a local headless Chromium:
`npx remotion render ToolkitVideo out/toolkit-video.mp4 --browser-executable=/path/to/chrome-headless-shell`.

## Audio

`RepoGuide` has an English voice-over, a synthesized music bed and sound effects (whoosh on scene changes, pops as cards appear, keyboard clicks while commands type, chimes on the title and outro).

- Voice-over: the spoken text of every clip is in `src/guide/narration.json` (English) and `src/guide/narration-vi.json` (Vietnamese, keeping the original English names).
  `scripts/generate-voice.py` (Piper TTS, English) and `scripts/generate-voice-vieneu.py` (VieNeu-TTS, Vietnamese) turn them into
  `public/audio/voice/` and `public/audio/voice-vi/` and write the clip lengths to `src/guide/narration-timing*.json`. Scene lengths and the moment each card appears follow those lengths
  (`src/guide/timing.ts`), so after editing the narration, re-run the script and re-render.
- Voices: `scripts/download-voices.sh` downloads them into `voices/` (not committed):
  - English `en-us-libritts-high` (LibriTTS, CC BY 4.0); the video uses speaker 5 at length scale 0.92,
    saved as the preset `en-male-narrator` in `voice-presets.json` (sample: `public/audio/voice-samples/en-male-narrator.wav`).
    Reuse it with `.venv/bin/python scripts/generate-voice.py --preset en-male-narrator --narration <file> --timing <file> --out <dir>`.
  - Vietnamese: VieNeu-TTS v3 Turbo (Apache 2.0), voice "Trúc Ly", saved as the preset `vi-truc-ly`. It had the fewest errors of the
    25 VieNeu voices when transcribed back with Whisper, and reads English terms such as GSAP and Three.js correctly. Setup:
    `python3 -m venv .venv-vieneu && .venv-vieneu/bin/pip install -r requirements-vieneu.txt`, then
    `.venv-vieneu/bin/python scripts/generate-voice-vieneu.py` (add clip ids to redo only those). The model downloads from Hugging Face.
    The earlier Piper voice `vi_VN-vais1000-medium` (preset `vi-vais1000`) needed phonetic spellings; that narration is in git history.
- Setup: `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt && ./scripts/download-voices.sh`.
  Usage examples for both languages are at the top of `scripts/generate-voice.py`.
- Checking voices: `scripts/check-voice.py` transcribes clips back with Whisper (`requirements-asr.txt`) to catch
  mispronounced words, and picks the best of several takes. Step-by-step use is in the agent skills
  `.claude/skills/voice-leo` (Leo, English male) and `.claude/skills/voice-truc-ly` (Trúc Ly, Vietnamese female).
- Music and effects: generated from code, not samples, by `scripts/generate-audio.py` (needs numpy and ffmpeg) into `public/audio/`.
