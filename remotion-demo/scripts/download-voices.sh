#!/usr/bin/env bash
# Download the Piper TTS voices used by scripts/generate-voice.py into voices/.
# Both come from GitHub releases (no Hugging Face access needed).
#
#   vi: vi_VN-vais1000-medium (Vietnamese, 1 speaker, 22 kHz, VAIS-1000 corpus, CC BY 4.0),
#       repackaged by the sherpa-onnx project.
#   en: en-us-libritts-high (US English, 904 speakers, 22 kHz, LibriTTS, CC BY 4.0).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p voices

if [ ! -f voices/vi_VN-vais1000-medium.onnx ]; then
  curl -fL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2 \
    | tar xj -C voices --strip-components=1 \
      vits-piper-vi_VN-vais1000-medium/vi_VN-vais1000-medium.onnx \
      vits-piper-vi_VN-vais1000-medium/vi_VN-vais1000-medium.onnx.json \
      vits-piper-vi_VN-vais1000-medium/MODEL_CARD
  mv voices/MODEL_CARD voices/vi_VN-vais1000-medium.MODEL_CARD
fi

if [ ! -f voices/en-us-libritts-high.onnx ]; then
  curl -fL https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-en-us-libritts-high.tar.gz \
    | tar xz -C voices
  mv voices/MODEL_CARD voices/en-us-libritts-high.MODEL_CARD
fi

ls -lh voices
