"""Generate the background music and sound effects for the RepoGuide video.

Everything is synthesized from scratch (no samples), so the output is free to use.
Requires numpy and the ffmpeg command. Run from the project root:

    python scripts/generate-audio.py

Writes public/audio/music.mp3 and WAV sound effects to public/audio/.
"""

import os
import subprocess
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
rng = np.random.default_rng(84)


def write_wav(name, data):
    data = np.asarray(data, dtype=np.float64)
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    data = np.clip(data, -1, 1)
    pcm = (data * 32767).astype("<i2")
    path = os.path.join(OUT, name)
    with wave.open(path, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(pcm.tobytes())
    print(f"wrote {path} ({len(data) / SR:.2f}s)")


def t_axis(seconds):
    return np.arange(int(seconds * SR)) / SR


def one_pole_lowpass(x, cutoff_hz):
    """Lowpass with a per-sample cutoff (array or scalar)."""
    cutoff = np.broadcast_to(np.asarray(cutoff_hz, dtype=np.float64), x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    prev = 0.0
    for i in range(len(x)):
        prev = (1 - a[i]) * x[i] + a[i] * prev
        y[i] = prev
    return y


def normalize(x, peak):
    m = np.max(np.abs(x))
    return x if m == 0 else x / m * peak


def midi_hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


# ---------------------------------------------------------------- music bed
def music(seconds=200.0, bpm=100):
    beat = 60 / bpm
    bar = 4 * beat
    n = int(seconds * SR)
    left = np.zeros(n)
    right = np.zeros(n)

    # vi - IV - I - V in C major: Am, F, C, G (MIDI note numbers)
    chords = [
        [57, 60, 64],  # A3 C4 E4
        [53, 57, 60],  # F3 A3 C4
        [48, 52, 55],  # C3 E3 G3
        [55, 59, 62],  # G3 B3 D4
    ]
    roots = [45, 41, 48, 43]

    def add(buf, start, sig):
        i = int(start * SR)
        if i >= n:
            return
        sig = sig[: n - i]
        buf[i : i + len(sig)] += sig

    bars = int(np.ceil(seconds / bar))
    for b in range(bars):
        start = b * bar
        chord = chords[b % 4]
        t = t_axis(bar + 0.6)
        env = np.minimum(t / 0.6, 1) * np.exp(-np.maximum(t - bar, 0) / 0.25)

        # Warm pad: two slightly detuned sines per note, panned apart.
        for k, note in enumerate(chord):
            f = midi_hz(note)
            pad_l = np.sin(2 * np.pi * f * 0.998 * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
            pad_r = np.sin(2 * np.pi * f * 1.002 * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
            add(left, start, 0.05 * env * pad_l)
            add(right, start, 0.05 * env * pad_r)

        # Bass on beats 1 and 3, from bar 2.
        if b >= 1:
            for beat_i in (0, 2):
                tb = t_axis(beat * 1.8)
                f = midi_hz(roots[b % 4])
                bass = np.sin(2 * np.pi * f * tb) * np.exp(-tb / 0.6) * np.minimum(tb / 0.01, 1)
                add(left, start + beat_i * beat, 0.16 * bass)
                add(right, start + beat_i * beat, 0.16 * bass)

        # Plucked arpeggio in eighth notes, from bar 2.
        if b >= 1:
            pattern = [0, 1, 2, 1, 0, 2, 1, 2]
            for step, idx in enumerate(pattern):
                tp = t_axis(0.5)
                f = midi_hz(chord[idx] + 12)
                pluck = (np.sin(2 * np.pi * f * tp) + 0.35 * np.sin(2 * np.pi * 2 * f * tp)) * np.exp(-tp / 0.12)
                pluck *= np.minimum(tp / 0.004, 1)
                pan = 0.35 + 0.3 * (step % 2)
                add(left, start + step * beat / 2, 0.06 * (1 - pan) * 2 * pluck)
                add(right, start + step * beat / 2, 0.06 * pan * 2 * pluck)

        # Soft kick on every beat and a quiet hat on off-beats, from bar 3.
        if b >= 2:
            for beat_i in range(4):
                tk = t_axis(0.35)
                freq = 45 + 75 * np.exp(-tk / 0.04)
                kick = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tk / 0.12)
                add(left, start + beat_i * beat, 0.22 * kick)
                add(right, start + beat_i * beat, 0.22 * kick)
                th = t_axis(0.05)
                noise = rng.standard_normal(len(th))
                hat = (noise - one_pole_lowpass(noise, 6000)) * np.exp(-th / 0.012)
                add(left, start + beat_i * beat + beat / 2, 0.05 * hat)
                add(right, start + beat_i * beat + beat / 2, 0.05 * hat)

    mix = np.stack([left, right], axis=1)
    t = t_axis(seconds)
    # Fade in only; the video fades the music out at its own length.
    fade = np.minimum(t / 1.5, 1)
    mix *= fade[:, None]
    return normalize(mix, 0.8)


# ---------------------------------------------------------------- effects
def whoosh(seconds=0.7):
    t = t_axis(seconds)
    noise = rng.standard_normal(len(t))
    sweep = 300 + 5000 * np.sin(np.pi * t / seconds) ** 2
    body = one_pole_lowpass(one_pole_lowpass(noise, sweep), sweep)
    env = np.sin(np.pi * t / seconds) ** 2
    pan = t / seconds
    out = np.stack([body * env * (1 - 0.6 * pan), body * env * (0.4 + 0.6 * pan)], axis=1)
    return normalize(out, 0.6)


def pop(seconds=0.14, base=620):
    t = t_axis(seconds)
    freq = base * (1 + 0.5 * (1 - np.exp(-t / 0.02)))
    tone = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    env = np.exp(-t / 0.035) * np.minimum(t / 0.002, 1)
    return normalize(tone * env, 0.5)


def typing(seconds=3.0, chars_per_second=32):
    n = int(seconds * SR)
    out = np.zeros(n)
    t = 0.0
    while t < seconds - 0.05:
        tc = t_axis(0.03)
        noise = rng.standard_normal(len(tc))
        click = (noise - one_pole_lowpass(noise, 2500)) * np.exp(-tc / 0.004)
        click += 0.3 * np.sin(2 * np.pi * rng.uniform(1800, 2600) * tc) * np.exp(-tc / 0.006)
        i = int(t * SR)
        seg = click[: n - i] * rng.uniform(0.6, 1.0)
        out[i : i + len(seg)] += seg
        t += (1 / chars_per_second) * rng.uniform(0.7, 1.3)
    return normalize(out, 0.35)


def chime(seconds=2.2):
    t = t_axis(seconds)
    out = np.zeros(len(t))
    for f, amp, decay in [(880, 1.0, 0.9), (1318.5, 0.6, 0.7), (1760, 0.4, 0.5), (2637, 0.15, 0.3)]:
        out += amp * np.sin(2 * np.pi * f * t) * np.exp(-t / decay)
    out *= np.minimum(t / 0.003, 1)
    return normalize(out, 0.45)


def riser(seconds=1.4):
    t = t_axis(seconds)
    noise = rng.standard_normal(len(t))
    cutoff = 200 + 7000 * (t / seconds) ** 2
    body = one_pole_lowpass(noise, cutoff)
    tone = np.sin(2 * np.pi * np.cumsum(220 + 440 * (t / seconds) ** 2) / SR)
    env = (t / seconds) ** 1.5 * np.minimum((seconds - t) / 0.05, 1)
    return normalize((body + 0.4 * tone) * env, 0.45)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    write_wav("music.wav", music())
    # Keep the long music bed small: encode to MP3 and drop the WAV.
    wav = os.path.join(OUT, "music.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-b:a", "192k", os.path.join(OUT, "music.mp3")], check=True)
    os.remove(wav)
    write_wav("whoosh.wav", whoosh())
    write_wav("pop.wav", pop())
    write_wav("pop-high.wav", pop(base=880))
    write_wav("typing.wav", typing())
    write_wav("chime.wav", chime())
    write_wav("riser.wav", riser())
