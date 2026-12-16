#!/usr/bin/env bash
# Install Kokoro TTS (offline, has Hindi voices hm_omega, hm_psi, hf_alpha, hf_beta) into a venv.
# Usage: setup-voice.sh [dir]   (default ~/.cache/kokoro). Prints the dir on the last line.
set -euo pipefail
DIR="${1:-$HOME/.cache/kokoro}"
mkdir -p "$DIR"
[ -x "$DIR/.venv/bin/python" ] || { uv venv -q -p 3.12 "$DIR/.venv"; uv pip install -q -p "$DIR/.venv" kokoro-onnx soundfile; }
BASE=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s "$DIR/kokoro.onnx" ] || curl -sSL -o "$DIR/kokoro.onnx" "$BASE/kokoro-v1.0.int8.onnx"
[ -s "$DIR/voices.bin" ] || curl -sSL -o "$DIR/voices.bin" "$BASE/voices-v1.0.bin"
echo "$DIR"
