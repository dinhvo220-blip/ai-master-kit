#!/bin/sh
# Burberry má hồng (12/12/2026): render 2 nửa rồi ghép
cd /root/ai-master
npx remotion render src/bblush/index.ts Bl out/bl_a.mp4 --frames=0-979 --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome --log=error
npx remotion render src/bblush/index.ts Bl out/bl_b.mp4 --frames=980-1954 --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome --log=error
echo RENDERDONE
