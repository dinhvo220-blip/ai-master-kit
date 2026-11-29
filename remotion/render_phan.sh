cd /root/ai-master
npx remotion render src/phan/index.ts Phan out/phA.mp4 --frames=0-873 --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome --log=error > out/rA.log 2>&1
npx remotion render src/phan/index.ts Phan out/phB.mp4 --frames=874-1747 --concurrency=2 --muted --crf=18 --x264-preset=veryfast --browser-executable=/usr/bin/google-chrome --log=error > out/rB.log 2>&1
echo ALLDONE > out/r.done
