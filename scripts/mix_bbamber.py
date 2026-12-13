# Burberry Goddess Amber Vanilla (13/12): giọng base + SFX nhẹ luxury
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/home/claude/work/in/src.mov'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('ding_luxury',0.2,-26),('whoosh_soft',2.4,-27),('shimmer',4.9,-27),('ding_luxury',7.9,-26),
    ('whoosh_soft',10.25,-27),('pop_soft',10.95,-28),('pop_soft',11.85,-28),('whoosh_soft',14.85,-28),
    ('pop_soft',16.65,-28),('pop_soft',17.0,-28),('pop_soft',17.4,-28),('sparkle_long',19.2,-27),
    ('whoosh_soft',26.0,-27),('ding_luxury',26.45,-27),('pop_soft',31.6,-28),('pop_soft',32.25,-28),('pop_soft',33.2,-28),
    ('shimmer',34.25,-27),('whoosh_soft',36.95,-28),('ding_luxury',40.65,-27)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/home/claude/bbamber/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
