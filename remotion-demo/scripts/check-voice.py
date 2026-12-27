"""Check voice-over clips by transcribing them back with Whisper, and pick the best takes.

Character error rate (CER) compares each transcript with its narration text. Numbers read as
words ("hai mươi") and written as digits ("20") count as errors, so read the transcripts too.

Setup (from the project root):

    python3 -m venv .venv-asr && .venv-asr/bin/pip install -r requirements-asr.txt

Report every clip in a folder (or only the clip ids given):

    .venv-asr/bin/python scripts/check-voice.py --narration src/guide/narration-vi.json --dir public/audio/voice-vi

Pick the best take of each clip from several take folders (clip ids, if any, go before the options) (each made by a generate-voice
script with its own --out and --timing <take>/timing.json) and install it with its length:

    .venv-asr/bin/python scripts/check-voice.py --narration src/guide/narration-vi.json \
        --pick takes/1 takes/2 takes/3 --into public/audio/voice-vi --timing src/guide/narration-timing-vi.json

Whisper corrects what it hears towards likely words, so it can hide a mispronounced Vietnamese word.
Add --ctc to transcribe with a wav2vec2 model that writes down the sounds as spoken instead
(Vietnamese only; pip install -r requirements-asr-ctc.txt; the model is licensed CC BY-NC 4.0).
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import unicodedata

import jiwer
import numpy as np

CTC_MODEL = "nguyenvulebinh/wav2vec2-base-vietnamese-250h"
VIETNAMESE = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", re.IGNORECASE)


def load_16k(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32)


def whisper_transcriber(model_name, language):
    from faster_whisper import WhisperModel

    model = WhisperModel(model_name, device="cpu", compute_type="int8")

    def transcribe(samples):
        segments, _ = model.transcribe(samples, language=language, beam_size=5)
        return " ".join(s.text for s in segments).strip()

    return transcribe


def ctc_transcriber():
    import torch
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

    processor = Wav2Vec2Processor.from_pretrained(CTC_MODEL)
    model = Wav2Vec2ForCTC.from_pretrained(CTC_MODEL).eval()

    def transcribe(samples):
        inputs = processor(samples, sampling_rate=16000, return_tensors="pt")
        with torch.no_grad():
            logits = model(inputs.input_values).logits
        return processor.batch_decode(logits.argmax(dim=-1))[0].strip()

    return transcribe


def norm(text):
    text = unicodedata.normalize("NFC", text.lower())
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", text)).strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("clips", nargs="*", help="only these clip ids (default: all in the narration)")
    parser.add_argument("--narration", required=True)
    parser.add_argument("--language", default=None, help="vi or en (default: from the narration text)")
    parser.add_argument("--dir", help="folder of clips to report on")
    parser.add_argument("--pick", nargs="+", help="take folders to choose from")
    parser.add_argument("--into", help="with --pick: folder to copy the best takes into")
    parser.add_argument("--timing", help="with --pick: timing file to update")
    parser.add_argument("--model", default="large-v3-turbo")
    parser.add_argument("--ctc", action="store_true", help="write down sounds as spoken (Vietnamese only)")
    args = parser.parse_args()
    if not args.dir and not args.pick:
        parser.error("give --dir or --pick")

    with open(args.narration, encoding="utf-8") as f:
        narration = json.load(f)
    ids = args.clips or list(narration)
    language = args.language or ("vi" if any(VIETNAMESE.search(narration[i]) for i in ids) else "en")
    if args.ctc and language != "vi":
        parser.error("--ctc only supports Vietnamese")
    transcribe = ctc_transcriber() if args.ctc else whisper_transcriber(args.model, language)

    def score(folder, clip_id):
        path = os.path.join(folder, f"{clip_id}.wav")
        if not os.path.exists(path):
            return None, ""
        heard = transcribe(load_16k(path))
        return jiwer.cer(norm(narration[clip_id]), norm(heard)), heard

    if args.dir:
        for clip_id in ids:
            cer, heard = score(args.dir, clip_id)
            if cer is None:
                print(f"MISSING {clip_id}: no {clip_id}.wav in {args.dir}", flush=True)
            else:
                print(f"{cer * 100:5.1f}%  {clip_id}: {heard}", flush=True)
        return

    timing = {}
    if args.timing and os.path.exists(args.timing):
        with open(args.timing, encoding="utf-8") as f:
            timing = json.load(f)
    for clip_id in ids:
        results = []
        for folder in args.pick:
            cer, heard = score(folder, clip_id)
            if cer is not None:
                results.append((cer, folder, heard))
        if not results:
            continue
        cer, folder, heard = min(results)
        print(f"{cer * 100:5.1f}%  {clip_id} <- {folder}: {heard}", flush=True)
        if args.into:
            shutil.copy(os.path.join(folder, f"{clip_id}.wav"), os.path.join(args.into, f"{clip_id}.wav"))
            with open(os.path.join(folder, "timing.json"), encoding="utf-8") as f:
                timing[clip_id] = json.load(f)[clip_id]
    if args.into and args.timing:
        timing = {k: timing[k] for k in narration if k in timing}
        with open(args.timing, "w", encoding="utf-8") as f:
            json.dump(timing, f, indent=2)
            f.write("\n")


if __name__ == "__main__":
    main()
