#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
for cmd in node npm python3 curl ffmpeg ffprobe sha256sum; do command -v "$cmd" >/dev/null || { echo "Missing $cmd"; exit 1; }; done
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install piper-tts==1.9.2
mkdir -p models
if ! sha256sum -c models.sha256; then
  (cd models && ../.venv/bin/python -m piper.download_voices en_GB-alan-medium en_US-lessac-medium)
  curl -fL --retry 3 'https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/Qwen2.5-1.5B-Instruct-Q4_K_M.gguf' -o models/model.gguf
  sha256sum -c models.sha256
fi
node samples.js
npm run build
