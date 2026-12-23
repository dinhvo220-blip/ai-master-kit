#!/bin/sh
# Burberry Kisses Liquid Matte (23/12/2026): render 1 lần
cd /home/claude/ai-master-kit/remotion
npx remotion render src/bbkiss/index.ts Bk out/bk.mp4 --concurrency=2 --muted --crf=17 --x264-preset=veryfast --gl=swangle --browser-executable=/usr/bin/google-chrome --log=error
echo RENDERDONE $?
