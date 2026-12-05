#!/bin/bash
# Burberry makeup (05/12/2026): render 2 nửa rồi ghép
cd "$(dirname "$0")"
for r in "0-873 a" "874-1747 b"; do set -- $r
  npx remotion render src/bbmk/index.ts Bb out/bb_$2.mp4 --frames=$1 --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome > out/render_$2.log 2>&1
done
echo RENDERDONE >> out/render_b.log
