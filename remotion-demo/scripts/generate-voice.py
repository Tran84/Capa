"""Generate the English voice-over clips for the RepoGuide video with Piper TTS.

Reads src/guide/narration.json ({clip id: text}), writes one WAV per clip to
public/audio/voice/ and the clip lengths in seconds to src/guide/narration-timing.json,
which the video uses to time its scenes.

Requires `pip install piper-tts numpy` and the Piper voice "en-us-libritts-high"
(LibriTTS, CC BY 4.0), e.g. from
https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-en-us-libritts-high.tar.gz

    python scripts/generate-voice.py path/to/en-us-libritts-high.onnx
"""

import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

SPEAKER = 5  # LibriTTS speaker: a clear male voice with a low noise floor
LENGTH_SCALE = 0.92  # slightly faster than the default pace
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
    model = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    with open(NARRATION, encoding="utf-8") as f:
        clips = json.load(f)

    timing = {}
    for clip_id, text in clips.items():
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            subprocess.run(
                [piper_bin(), "-m", model, "-s", str(SPEAKER), "--length-scale", str(LENGTH_SCALE), "-f", tmp.name],
                input=text.encode("utf-8"),
                check=True,
                capture_output=True,
            )
            with wave.open(tmp.name) as w:
                sr = w.getframerate()
                samples = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768

        clip = trim_and_normalize(samples, sr)
        with wave.open(os.path.join(OUT, f"{clip_id}.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes((clip * 32767).astype("<i2").tobytes())
        timing[clip_id] = round(len(clip) / sr, 3)
        print(f"{clip_id}: {timing[clip_id]:.2f}s")

    with open(TIMING, "w", encoding="utf-8") as f:
        json.dump(timing, f, indent=2)
        f.write("\n")
    print(f"total voice: {sum(timing.values()):.1f}s")


if __name__ == "__main__":
    main()
