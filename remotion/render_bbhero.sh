#!/bin/sh
# Burberry Hero khắc tên (27/12/2026)
cd /home/claude/ai-master-kit/remotion
npx remotion render src/bbhero/index.ts Bh out/bh.mp4 --concurrency=2 --muted --crf=17 --x264-preset=veryfast --gl=swangle --browser-executable=/usr/bin/google-chrome --log=error
echo RENDERDONE $?
