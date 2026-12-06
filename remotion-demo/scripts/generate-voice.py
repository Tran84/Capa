"""Generate the voice-over clips for the RepoGuide video with Piper TTS.

Reads a narration file ({clip id: text}), writes one WAV per clip and the clip lengths
in seconds to a timing file, which the video uses to time its scenes.

Setup (from the project root):

    python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
    ./scripts/download-voices.sh

Saved voices live in voice-presets.json. English (the current video):

    .venv/bin/python scripts/generate-voice.py --preset en-male-narrator

Vietnamese (vi_VN-vais1000-medium, one speaker):

    .venv/bin/python scripts/generate-voice.py voices/vi_VN-vais1000-medium.onnx \
        --narration src/guide/narration-vi.json --timing src/guide/narration-timing-vi.json --out public/audio/voice-vi
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

PEAK = 0.9

ROOT = os.path.join(os.path.dirname(__file__), "..")
NARRATION = os.path.join(ROOT, "src", "guide", "narration.json")
TIMING = os.path.join(ROOT, "src", "guide", "narration-timing.json")
OUT = os.path.join(ROOT, "public", "audio", "voice")


def piper_bin():
    candidate = os.path.join(os.path.dirname(sys.executable), "piper")
    return candidate if os.path.exists(candidate) else "piper"


def trim_and_normalize(samples, sr):
    """Trim leading and trailing silence (keeping 50 ms) and normalize the peak."""
    threshold = 0.02 * np.max(np.abs(samples))
    loud = np.where(np.abs(samples) > threshold)[0]
    pad = int(0.05 * sr)
    start = max(loud[0] - pad, 0)
    end = min(loud[-1] + pad, len(samples))
    clip = samples[start:end]
    return clip / np.max(np.abs(clip)) * PEAK


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("model", nargs="?", help="path to a Piper .onnx voice (or use --preset)")
    parser.add_argument("--preset", help="a saved voice from voice-presets.json, e.g. en-male-narrator")
    parser.add_argument("--speaker", type=int, help="speaker id, for multi-speaker voices (LibriTTS: 5 is a clear male voice)")
    parser.add_argument("--length-scale", type=float, default=1.0, help="below 1 speaks faster, above 1 slower")
    parser.add_argument("--narration", default=NARRATION)
    parser.add_argument("--timing", default=TIMING)
    parser.add_argument("--out", default=OUT)
    args = parser.parse_args()
    if args.preset:
        with open(os.path.join(ROOT, "voice-presets.json"), encoding="utf-8") as f:
            preset = json.load(f)[args.preset]
        args.model = args.model or os.path.join(ROOT, preset["model"])
        if args.speaker is None:
            args.speaker = preset["speaker"]
        if args.length_scale == 1.0:
            args.length_scale = preset["length_scale"]
    if not args.model:
        parser.error("give a model path or --preset")

    os.makedirs(args.out, exist_ok=True)
    with open(args.narration, encoding="utf-8") as f:
        clips = json.load(f)
    command = [piper_bin(), "-m", args.model, "--length-scale", str(args.length_scale)]
    if args.speaker is not None:
        command += ["-s", str(args.speaker)]

    timing = {}
    for clip_id, text in clips.items():
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            subprocess.run(
                [*command, "-f", tmp.name],
                input=text.encode("utf-8"),
                check=True,
                capture_output=True,
            )
            with wave.open(tmp.name) as w:
                sr = w.getframerate()
                samples = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768

        clip = trim_and_normalize(samples, sr)
        with wave.open(os.path.join(args.out, f"{clip_id}.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes((clip * 32767).astype("<i2").tobytes())
        timing[clip_id] = round(len(clip) / sr, 3)
        print(f"{clip_id}: {timing[clip_id]:.2f}s")

    with open(args.timing, "w", encoding="utf-8") as f:
        json.dump(timing, f, indent=2)
        f.write("\n")
    print(f"total voice: {sum(timing.values()):.1f}s")


if __name__ == "__main__":
    main()
