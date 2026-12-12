#!/bin/sh
# Burberry Beyond Wear (12/12/2026): render 3 phần rồi ghép
cd /root/ai-master
for r in 0-979 980-1959 1960-2927; do
  npx remotion render src/bbwear/index.ts Bw out/bw_$r.mp4 --frames=$r --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome --log=error
done
echo RENDERDONE
