#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p .voice
if [[ ! -d .voice/zonos/.git ]]; then
 git clone --depth 1 https://github.com/Zyphra/ZONOS3-Mini.git .voice/zonos
fi
cd .voice/zonos
revision=77a3bafdeb2eb2b99d1c15d2bf3339b6062bfc74
if [[ "$(git rev-parse HEAD)" != "$revision" ]]; then
 git fetch --depth 1 origin "$revision"
 git checkout --detach "$revision"
fi
git submodule update --init --depth 1 third_party/fusealign-multilingual
UV_PROJECT_ENVIRONMENT=.runtime uv sync --frozen --package zonos3-mlx --no-dev
mkdir -p servers/ggml/gguf
for model in backbone-ptq zac-keep2 spk-encoder steer zac; do
 target=servers/ggml/gguf/$model.gguf
 if [[ ! -s "$target" ]]; then
  curl -fsSL --retry 3 "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/main/gguf/$model.gguf" -o "$target.part"
  mv "$target.part" "$target"
 fi
done
