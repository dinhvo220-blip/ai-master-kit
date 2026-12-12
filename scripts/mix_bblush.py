# Burberry má hồng (12/12): giọng base + SFX rất nhẹ
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/root/bl/base.mp4'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('whoosh_soft',0.95,-28),('shimmer',2.9,-27),('ding_luxury',4.95,-27),('pop_soft',12.95,-28),
    ('whoosh_soft',19.45,-27),('shimmer',19.55,-29),('pop_soft',22.1,-28),('whoosh_soft',26.7,-28),('swish',30.2,-29),
    ('sparkle_long',35.2,-28),('swish',36.95,-29),('shimmer',41.85,-27),
    ('whoosh_soft',44.15,-26),('pop_soft',45.35,-29),('pop_soft',46.55,-29),('whoosh_soft',49.45,-28),
    ('whoosh_soft',51.8,-29),('whoosh_soft',53.15,-29),('shimmer',54.85,-28),
    ('whoosh_soft',57.15,-26),('pop_soft',58.6,-29),('pop_soft',60.25,-29),('whoosh_soft',60.8,-27),('ding_luxury',61.0,-28),
    ('sparkle_long',63.1,-28),('ding_luxury',64.6,-27)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/root/bl/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
