# escentials Holiday 07/12: giọng gốc (đã có nhạc từ CapCut) + SFX nhẹ ở chuyển phần / thẻ quà
import numpy as np, wave, subprocess
SR=48000
v=subprocess.run(['ffmpeg','-v','error','-i','/root/esc/src.mp4','-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('whoosh_soft',0.1,-22),('sparkle_long',0.3,-26),('whoosh_soft',10.4,-23),('whoosh_soft',21.5,-23),('whoosh_soft',30.65,-23),
    ('whoosh_soft',46.9,-21),('ding_luxury',47.1,-23),('whoosh_soft',52.75,-21),('ding_luxury',52.95,-24),('whoosh_soft',57.05,-21),('shimmer',57.5,-25),('whoosh_soft',62.2,-22)]
for name,t,db in EV:
  s=wave.open(f'/root/xmas/sfx/{name}.wav'); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,2) if s.getnchannels()==2 else np.repeat(x[:,None],2,1)
  g=10**(db/20)*2; a=int(t*SR); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/root/esc/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok')
