"""Generate the Vietnamese voice-over with VieNeu-TTS (Apache 2.0).

VieNeu reads English terms (GitHub, React, Three.js) as written, so the narration keeps
the original names. Writes one WAV per clip and the clip lengths to a timing file.

Setup (from the project root):

    python3 -m venv .venv-vieneu && .venv-vieneu/bin/pip install -r requirements-vieneu.txt
    .venv-vieneu/bin/python scripts/generate-voice-vieneu.py --preset vi-truc-ly

Pass clip ids after the options to regenerate only those clips.
"""

import argparse
import json
import os
import tempfile
import wave

import numpy as np
from vieneu import Vieneu

PEAK = 0.9
ROOT = os.path.join(os.path.dirname(__file__), "..")


def trim_and_normalize(samples, sr):
    """Trim leading and trailing silence (keeping 50 ms) and normalize the peak."""
    threshold = 0.02 * np.max(np.abs(samples))
    loud = np.where(np.abs(samples) > threshold)[0]
    pad = int(0.05 * sr)
    clip = samples[max(loud[0] - pad, 0) : min(loud[-1] + pad, len(samples))]
    return clip / np.max(np.abs(clip)) * PEAK


def read_wav(path):
    with wave.open(path) as w:
        sr, width, channels = w.getframerate(), w.getsampwidth(), w.getnchannels()
        raw = w.readframes(w.getnframes())
    if width == 2:
        data = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768
    else:
        data = np.frombuffer(raw, dtype="<f4").astype(np.float64)
    return data.reshape(-1, channels).mean(axis=1), sr


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("clips", nargs="*", help="only these clip ids (default: all)")
    parser.add_argument("--preset", default="vi-truc-ly")
    parser.add_argument("--narration", default=os.path.join(ROOT, "src", "guide", "narration-vi.json"))
    parser.add_argument("--timing", default=os.path.join(ROOT, "src", "guide", "narration-timing-vi.json"))
    parser.add_argument("--out", default=os.path.join(ROOT, "public", "audio", "voice-vi"))
    args = parser.parse_args()

    with open(os.path.join(ROOT, "voice-presets.json"), encoding="utf-8") as f:
        preset = json.load(f)[args.preset]
    with open(args.narration, encoding="utf-8") as f:
        narration = json.load(f)
    timing = {}
    if os.path.exists(args.timing):
        with open(args.timing, encoding="utf-8") as f:
            timing = json.load(f)
    timing = {k: timing[k] for k in narration if k in timing}

    os.makedirs(args.out, exist_ok=True)
    tts = Vieneu()
    for clip_id, text in narration.items():
        if args.clips and clip_id not in args.clips:
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            audio = tts.infer(text, voice=preset["voice"], show_progress=False)
            tts.save(audio, tmp.name)
            samples, sr = read_wav(tmp.name)
        clip = trim_and_normalize(samples, sr)
        with wave.open(os.path.join(args.out, f"{clip_id}.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes((clip * 32767).astype("<i2").tobytes())
        timing[clip_id] = round(len(clip) / sr, 3)
        print(f"{clip_id}: {timing[clip_id]:.2f}s", flush=True)

    timing = {k: timing[k] for k in narration if k in timing}
    with open(args.timing, "w", encoding="utf-8") as f:
        json.dump(timing, f, indent=2)
        f.write("\n")
    print(f"total voice: {sum(timing.values()):.1f}s")


if __name__ == "__main__":
    main()
