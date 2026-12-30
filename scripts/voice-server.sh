#!/bin/bash
set -eu
cd "$(dirname "$0")/../.voice/zonos"
export HF_HUB_OFFLINE=1
export TRANSFORMERS_OFFLINE=1
exec .runtime/bin/python -m zonos3_mlx servers/ggml/gguf/backbone-ptq.gguf --host 127.0.0.1 --port 1919
