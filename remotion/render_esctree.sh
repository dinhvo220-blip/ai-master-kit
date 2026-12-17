#!/bin/bash
# escentials cây thông tươi (17/12): render 2 nửa, im tiếng (âm thanh trộn riêng)
cd "$(dirname "$0")"
for r in "0-1011 a" "1012-2022 b"; do set -- $r
  npx remotion render src/esctree/index.ts Et out/et_$2.mp4 --frames=$1 --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome > out/render_et_$2.log 2>&1
done
echo RENDERDONE >> out/render_et_b.log
