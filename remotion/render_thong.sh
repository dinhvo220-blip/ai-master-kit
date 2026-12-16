#!/bin/bash
# Cây thông tươi (16/12): render 1 lần, im tiếng (âm thanh trộn riêng)
cd "$(dirname "$0")"
npx remotion render src/thong/index.ts Th out/thong.mp4 --browser-executable=/usr/bin/google-chrome --concurrency=2 --muted --crf=18 --x264-preset=veryfast
