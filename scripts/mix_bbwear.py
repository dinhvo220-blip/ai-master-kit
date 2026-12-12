# Burberry Beyond Wear (12/12): giọng base + SFX rất nhẹ
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/root/b2/base.mp4'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('ding_luxury',1.4,-28),('whoosh_soft',2.85,-29),('swish',8.8,-29),('pop_soft',12.42,-29),
    ('whoosh_soft',14.07,-26),('pop_soft',16.3,-29),('pop_soft',17.0,-29),('whoosh_soft',18.55,-27),
    ('shimmer',20.15,-27),('whoosh_soft',23.05,-29),('whoosh_soft',24.57,-29),('ding_luxury',26.0,-28),('swish',29.7,-29),
    ('sparkle_long',35.25,-28),('whoosh_soft',36.57,-29),('whoosh_soft',38.15,-29),
    ('swish',44.55,-29),('pop_soft',50.7,-29),('whoosh_soft',53.15,-29),('ding_luxury',55.8,-28),('ding_luxury',65.55,-28),
    ('shimmer',72.0,-27),('whoosh_soft',76.6,-29),('sparkle_long',78.33,-28),('swish',80.35,-29),
    ('ding_luxury',90.0,-27),('whoosh_soft',94.15,-28),('sparkle_long',96.2,-28)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/root/b2/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
