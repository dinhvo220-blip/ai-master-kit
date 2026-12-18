# Trộn giọng gốc + SFX theo data.json (Dto3Chai). SFX mono/stereo 48k; giọng resample về 48k.
import numpy as np, wave, json, subprocess
SR = 48000
D = json.load(open('/home/claude/ai-master-kit/remotion/src/dto/data.json'))
subprocess.run('ffmpeg -v error -y -i /root/w/voice44.wav -ar 48000 -ac 2 /root/w/voice48.wav', shell=True, check=True)
w = wave.open('/root/w/voice48.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768
mix = v.copy(); N = len(v)
for e in D['sfx']:
    s = wave.open(f"/root/bb/sfx/{e['f']}.wav"); ch = s.getnchannels(); sr = s.getframerate()
    x = np.frombuffer(s.readframes(s.getnframes()), np.int16).astype(np.float32) / 32768
    x = x.reshape(-1, ch) if ch == 2 else np.repeat(x[:, None], 2, 1)
    if sr != SR: idx = (np.arange(int(len(x) * SR / sr)) * sr / SR).astype(int); x = x[idx]
    g = 10 ** (e['v'] / 20); a = int(max(0, e['t']) * SR); b = min(N, a + len(x))
    if b > a: mix[a:b] += x[:b - a] * g
mix = np.clip(mix, -1, 1)
o = wave.open('/root/w/mix.wav', 'w'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', len(D['sfx']), 'sfx')
