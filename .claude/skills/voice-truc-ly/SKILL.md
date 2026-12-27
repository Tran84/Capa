---
name: voice-truc-ly
description: Trúc Ly, the Vietnamese female narrator voice for Remotion videos (VieNeu-TTS voice "Trúc Ly", preset vi-truc-ly, Apache 2.0), with Whisper checks and best-of-N retakes. Use when a video needs a Vietnamese voice-over, giọng đọc tiếng Việt, giọng nữ, "Trúc Ly", "giọng Trúc Ly", or the voice used in the Vietnamese RepoGuide and TikTok videos.
---

# Trúc Ly: Vietnamese female voice-over (preset `vi-truc-ly`)

VieNeu-TTS v3 Turbo, voice "Trúc Ly", 48 kHz, runs on CPU. Of the 25 VieNeu voices it had the fewest
errors when transcribed back with Whisper, and it reads English terms (GitHub, React, GSAP, Three.js)
as written, so the narration keeps the original names. License Apache 2.0; credit line used so far:
`Giọng đọc: VieNeu-TTS · Trúc Ly`. Sample: `remotion-demo/public/audio/voice-samples/vi-truc-ly.wav`.

All commands run in `remotion-demo/`.

## Setup (once per machine)

```bash
python3 -m venv .venv-vieneu && .venv-vieneu/bin/pip install -r requirements-vieneu.txt
python3 -m venv .venv-asr && .venv-asr/bin/pip install -r requirements-asr.txt   # for the checks
```

The VieNeu model and Whisper large-v3-turbo download from Hugging Face on first use
(huggingface.co and its CDN hosts must be reachable).

## Write the narration

One JSON file `{clip id: text}`, one clip per on-screen cue. Examples: `src/guide/narration-vi.json`,
`src/tiktok/narration.json`.

- Write numbers as words when they start a sentence ("Ba mươi skill"), digits elsewhere are fine.
- Keep English names in their normal spelling; do not spell them phonetically.
- Short sentences. A comma where a natural pause should be.

## Generate

```bash
.venv-vieneu/bin/python scripts/generate-voice-vieneu.py \
  --narration <narration.json> --timing <narration-timing.json> --out public/audio/<folder>
```

Add clip ids before the options to redo only those clips. The timing file gets each clip's length;
drive the scene timing from it (see `src/guide/timing.ts` or `src/tiktok/timing.ts`).

## Check, then retake the weak clips

VieNeu samples randomly, so the same text comes out a little different each time. Always check:

```bash
.venv-asr/bin/python scripts/check-voice.py --narration <narration.json> --dir public/audio/<folder>
```

Read the transcripts, not only the error rate: digits vs words ("20" for "hai mươi") and
"Cloud" for "Claude" are fine; wrong tones ("nến" for "nén"), dropped or swapped words are real
errors. For the clips with real errors, make three takes and keep the best of each:

```bash
for t in 1 2 3; do
  .venv-vieneu/bin/python scripts/generate-voice-vieneu.py <ids...> \
    --narration <narration.json> --out takes/$t --timing takes/$t/timing.json
done
.venv-asr/bin/python scripts/check-voice.py <ids...> --narration <narration.json> \
  --pick takes/1 takes/2 takes/3 --into public/audio/<folder> --timing <narration-timing.json>
```

If a clip still fails after three takes, reword it (a different word order usually fixes it).
Whisper also corrects wrong sounds to likely words. To see what was really said, run the same check with
`--ctc` (`.venv-asr/bin/pip install -r requirements-asr-ctc.txt`; model licensed CC BY-NC 4.0).
Whisper can invent a whole unrelated sentence for a very short clip (under about 1 s);
check such a clip again before retaking it. Known weak spots: "mic"/"micro" (write "nút thu âm"); "Claude" varies (write "Cờ Lốt" in the spoken text); "Plugins" can sound like "Blơ-gin"; "FFmpeg" is read the Vietnamese way.

## Use in Remotion

```tsx
<Audio src={staticFile(`audio/<folder>/${id}.wav`)} from={startFrame} volume={0.8} />
```

Music about 0.2–0.3 under the voice; check loudness of the render (about -14 to -16 LUFS):
`ffmpeg -i out/video.mp4 -af ebur128 -f null - 2>&1 | grep "I:"`.
