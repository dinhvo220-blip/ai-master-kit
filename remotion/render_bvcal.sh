#!/bin/bash
# Bvlgari Calendar 2027 (13/12/2026): render 3 phần rồi ghép
cd /home/claude/ai-master-kit/remotion
for r in "0-1325 a" "1326-2651 b" "2652-3977 c"; do set -- $r
  [ -f out/bc_$2.mp4 ] || npx remotion render src/bvcal/index.ts Bc out/bc_$2.mp4 --frames=$1 --browser-executable=/usr/bin/google-chrome --concurrency=2 --muted --crf=18 --x264-preset=veryfast > out/render_$2.log 2>&1
done
echo ALLDONE > out/render_done.txt
