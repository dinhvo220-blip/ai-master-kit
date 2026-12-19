# Quét khung lỗi render (khung lẻ khác hẳn 2 khung kề trong khi 2 khung kề giống nhau). In số khung lỗi.
import subprocess, numpy as np, sys
path = sys.argv[1]; W, H = 108, 192
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
fr = []
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    fr.append(np.frombuffer(b, np.uint8).astype(np.int16))
bad = []
for i in range(1, len(fr) - 1):
    a = np.abs(fr[i] - fr[i - 1]).mean(); c = np.abs(fr[i + 1] - fr[i]).mean(); ac = np.abs(fr[i + 1] - fr[i - 1]).mean()
    if a > 8 and c > 8 and ac < 0.4 * min(a, c): bad.append(i)
print('frames', len(fr), 'bad', bad)
