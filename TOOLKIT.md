# Motion & video toolkit

Installed with `npm install` (dependencies in `package.json`) plus agent skills in `.claude/skills/`.

| # | Layer | Project | Installed as |
|---|-------|---------|--------------|
| 1 | Agent skills | remotion-dev/skills (10b5cd0) | `.claude/skills/remotion-*` (14 skills) |
| 2 | Agent skills | motiondivision/ai-kit (293de53) | `.claude/skills/motion`, `.claude/skills/motion-*` (8 skills, renamed with a `motion-` prefix) |
| 3 | Agent skills | greensock/gsap-skills (aed9cfd) | `.claude/skills/gsap-*` (8 skills) |
| 4 | Design | SVGO | `svgo` |
| 5 | Design | Satori | `satori` |
| 6 | Animation | GSAP | `gsap` |
| 7 | Animation | Anime.js | `animejs` |
| 8 | Animation | Motion | `motion` |
| 9 | Animation | Rive | `@rive-app/canvas` |
| 10 | Animation | dotLottie | `@lottiefiles/dotlottie-web` |
| 11 | Video | Remotion | `remotion`, `@remotion/cli`, `@remotion/player` |
| 12 | Video | Motion Canvas | `@motion-canvas/core`, `/2d`, `/ui`, `/vite-plugin` + `vite` |
| 13 | 3D | Three.js | `three` |
| 14 | 3D | React Three Fiber | `@react-three/fiber` |
| 15 | 3D | Drei | `@react-three/drei` |
| 16 | 3D | React Three Rapier | `@react-three/rapier` |
| 17 | 3D | React Postprocessing | `@react-three/postprocessing` + `postprocessing` |
| 18 | Audio & publishing | Howler.js | `howler` |
| 19 | Audio & publishing | Mediabunny | `mediabunny` |
| 20 | Audio & publishing | FFmpeg | system binary (`ffmpeg`, e.g. `apt-get install -y ffmpeg`) |

Setup on a fresh machine: `npm install`, and install `ffmpeg` from the OS package manager.

Own skills, in `.claude/skills/`:

- `voice-leo`: Leo, English male voice-over (Piper LibriTTS, preset `en-male-narrator`).
- `voice-truc-ly`: Trúc Ly, Vietnamese female voice-over (VieNeu-TTS "Trúc Ly", preset `vi-truc-ly`), with Whisper and CTC checks and retakes.
- `noi-dung-capo-ai`: daily content workflow for the Capo AI Facebook page (topic, post, Reel, voice check, caption hand-off).
