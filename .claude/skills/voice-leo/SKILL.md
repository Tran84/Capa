---
name: voice-leo
description: Leo, the English male narrator voice for Remotion videos (Piper LibriTTS speaker 5, preset en-male-narrator, CC BY 4.0). Use when a video needs an English voice-over, narration or TTS, or when the user asks for "Leo", "giọng Leo", or the English male voice used in the RepoGuide video.
---

# Leo: English male voice-over (preset `en-male-narrator`)

Leo is the channel's English voice, a clear, calm male narrator: Piper TTS, LibriTTS high quality, speaker 5, length scale 0.92.
It runs offline on CPU. Sample: `remotion-demo/public/audio/voice-samples/en-male-narrator.wav`.
License CC BY 4.0: put `Voice: Piper LibriTTS (CC BY 4.0)` in the video credits.

All commands run in `remotion-demo/`.

## Setup (once per machine)

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
./scripts/download-voices.sh          # into voices/ (not committed); needs github.com and huggingface.co
```

## Write the narration

One JSON file `{clip id: text}`, one clip per thing that appears on screen, so each visual cue can
start with its clip. Example: `src/guide/narration.json`.

- Short sentences, one idea each; 1–3 sentences per clip.
- Spell numbers the way they should be read when it matters ("twenty", "MP4" is fine).
- Names the voice stumbles on can be written phonetically in the narration only.

## Generate

```bash
.venv/bin/python scripts/generate-voice.py --preset en-male-narrator \
  --narration <narration.json> --timing <narration-timing.json> --out public/audio/<folder>
```

Each clip becomes a trimmed, peak-normalized WAV, and the timing file gets every clip's length in
seconds. Drive the scene timing from that file (see `src/guide/timing.ts`: each clip starts after the
previous one, plus a short gap) instead of hard-coding frames. Re-run after any narration edit.

## Check

Transcribe the clips back and read what Whisper heard (setup: see `voice-truc-ly`, same `.venv-asr`):

```bash
.venv-asr/bin/python scripts/check-voice.py --narration <narration.json> --dir public/audio/<folder>
```

Piper is deterministic, so a retake gives the same audio: fix a bad clip by rewording its text.

## Use in Remotion

```tsx
<Audio src={staticFile(`audio/<folder>/${id}.wav`)} from={startFrame} volume={0.8} />
```

Keep music around 0.2–0.3 under the voice, and check loudness of the render:
`ffmpeg -i out/video.mp4 -af ebur128 -f null - 2>&1 | grep "I:"` (aim for about -14 to -16 LUFS).
