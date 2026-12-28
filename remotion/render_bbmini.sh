#!/bin/sh
# Burberry 4 mini size (28/12/2026) – 2 phần
cd /home/claude/ai-master-kit/remotion
for r in "0-1100 a" "1101-2210 b"; do set -- $r
npx remotion render src/bbmini/index.ts Mini out/mini_$2.mp4 --frames=$1 --concurrency=2 --muted --crf=17 --x264-preset=veryfast --gl=swangle --browser-executable=/usr/bin/google-chrome --log=error
done
echo RENDERDONE $?
