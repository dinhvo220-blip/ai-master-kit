#!/bin/bash
# Render Dto3Chai thành 3 phần (mỗi lệnh < 10 phút timeout) rồi ghép
cd "$(dirname "$0")"
N=$(python3 -c "import json;print(json.load(open('src/dto/data.json'))['frames'])")
A=0; i=0
while [ $A -lt $N ]; do
  B=$((A+1229)); [ $B -ge $N ] && B=$((N-1))
  npx remotion render src/dto/index.ts Dto3Chai out/dto_p$i.mp4 --frames=$A-$B --concurrency=2 --muted --crf=18 --x264-preset=veryfast --gl=swangle --browser-executable=/usr/bin/google-chrome > out/dto_p$i.log 2>&1 || echo FAIL $i
  A=$((B+1)); i=$((i+1))
done
ls out/dto_p*.mp4 | sort | sed "s#^#file '$(pwd)/#; s#\$#'#" > out/dto_list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/dto_list.txt -c copy out/dto_video.mp4
echo RENDERDONE
