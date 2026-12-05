# Burberry makeup 05/12: giọng gốc + vài SFX nhẹ (style tối giản)
import numpy as np, wave, subprocess
SR=48000
v=subprocess.run(['ffmpeg','-v','error','-i','/root/xmas/src_n.mp4','-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('whoosh_soft',0.15,-20),('ding_luxury',0.35,-22),('whoosh_soft',2.85,-22),('pop_soft',11.6,-24),('pop_soft',12.3,-24),('pop_soft',12.75,-24),
    ('shimmer',26.9,-24),('whoosh_soft',32.85,-22),('pop_soft',41.5,-24),('pop_soft',42.5,-24),('sparkle_long',45.95,-24),('whoosh_soft',55.25,-20),('ding_luxury',55.4,-22)]
for name,t,db in EV:
  s=wave.open(f'/root/xmas/sfx/{name}.wav'); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  if s.getnchannels()==2: x=x.reshape(-1,2)
  else: x=np.repeat(x[:,None],2,1)
  g=10**(db/20)*2; a=int(t*SR); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/root/xmas/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok')
