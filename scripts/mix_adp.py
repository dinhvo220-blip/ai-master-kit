# Acqua di Parma nến Holiday (09/12): giọng base + SFX nhẹ luxury
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/home/claude/ai-master-kit/remotion/public/adp/base.mp4'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('ding_luxury',0.3,-25),('whoosh_soft',8.0,-26),('shimmer',11.05,-25),('whoosh_soft',17.9,-26),
    ('ding_luxury',21.25,-25),('pop_soft',22.0,-27),('pop_soft',22.45,-27),('pop_soft',22.9,-27),
    ('ding_luxury',28.25,-25),('pop_soft',29.0,-27),('pop_soft',29.45,-27),('pop_soft',29.9,-27),
    ('ding_luxury',35.3,-25),('pop_soft',35.9,-27),('pop_soft',36.35,-27),('pop_soft',36.8,-27),
    ('sparkle_long',40.75,-27),('whoosh_soft',49.0,-26),('shimmer',52.5,-26),('ding_luxury',63.45,-26)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/home/claude/adp/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
