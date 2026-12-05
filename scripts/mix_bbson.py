# Burberry son Satin 05/12: giọng base + SFX nhẹ
import numpy as np, wave, subprocess
SR=48000
v=subprocess.run(['ffmpeg','-v','error','-i','/root/lip/base.mp4','-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('whoosh_soft',0.1,-20),('ding_luxury',0.3,-23),('whoosh_soft',2.35,-22),('price_drop',7.35,-24),('whoosh_soft',12.85,-23),('pop_soft',16.3,-25),('pop_soft',17.9,-25),('pop_soft',19.45,-25),
    ('shimmer',23.0,-25),('ding_luxury',45.8,-22),('pluck_1' if False else 'pop_soft',47.9,-23),('pop_soft',51.85,-23),('whoosh_soft',60.1,-21),('sparkle_long',63.6,-25),('whoosh_soft',74.35,-21)]
for name,t,db in EV:
  s=wave.open(f'/root/xmas/sfx/{name}.wav'); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,2) if s.getnchannels()==2 else np.repeat(x[:,None],2,1)
  g=10**(db/20)*2; a=int(t*SR); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/root/lip/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok')
