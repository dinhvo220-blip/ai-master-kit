#!/bin/bash
# Burberry Brit Matte Lip Veil (06/12/2026): render 3 phần rồi ghép
cd "$(dirname "$0")"
for r in "0-1390 a" "1391-2781 b" "2782-4172 c"; do set -- $r
  npx remotion render src/bbveil/index.ts Bv out/bv_$2.mp4 --frames=$1 --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome > out/rv_$2.log 2>&1
done
echo RENDERDONE >> out/rv_c.log
