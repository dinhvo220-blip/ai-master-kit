# Bvlgari cây thông Noel (16/12): giọng gốc + SFX luxury nhẹ
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/home/claude/in/src.mov'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('sparkle_long',0.1,-27),('ding_luxury',8.6,-28),('pop_soft',11.2,-29),('pop_soft',11.85,-29),
    ('shimmer',12.6,-28),('ding_luxury',16.02,-28),('whoosh_soft',21.0,-29),('ding_luxury',24.2,-28),('pop_soft',27.2,-29),('sparkle_long',28.9,-28)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/home/claude/in/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
