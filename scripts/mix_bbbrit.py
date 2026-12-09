# Burberry Brit Shine 604 (09/12): giọng base + SFX nhẹ luxury
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/home/claude/ai-master-kit/remotion/public/bbbrit/base.mp4'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('ding_luxury',1.9,-25),('shimmer',2.25,-24),('pop_soft',5.82,-25),('whoosh_soft',12.1,-26),
    ('whoosh_soft',15.6,-24),('sparkle_long',16.0,-26),('whoosh_soft',18.8,-27),('ding_luxury',19.1,-25),
    ('pop_soft',19.9,-26),('pop_soft',20.8,-26),('pop_soft',22.3,-26),('pop_soft',26.0,-25),('price_drop',30.55,-25),
    ('whoosh_soft',38.4,-24),('sparkle_long',40.62,-27)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/home/claude/vid/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
