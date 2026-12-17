# escentials cây thông tươi (17/12): giọng gốc + SFX luxury nhẹ
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/home/claude/w/main.mov'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('sparkle_long',0.1,-27),('ding_luxury',7.12,-28),('pop_soft',8.9,-29),('pop_soft',9.6,-29),
    ('shimmer',11.34,-28),('whoosh_soft',17.1,-27),('ding_luxury',17.3,-29),('whoosh_soft',20.45,-29),('whoosh_soft',22.55,-28),
    ('sparkle_long',22.9,-29),('whoosh_soft',27.45,-29),('whoosh_soft',30.7,-29),('whoosh_soft',33.95,-29),('ding_luxury',34.94,-28),
    ('shimmer',37.24,-28),('whoosh_soft',41.5,-30),('ding_luxury',44.74,-28),('pop_soft',48.1,-29),('whoosh_soft',51.3,-29),
    ('pop_soft',55.7,-29),('pop_soft',57.2,-29),('pop_soft',58.4,-29),('ding_luxury',59.24,-28),('pop_soft',65.4,-29),('sparkle_long',65.6,-28)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/home/claude/w/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
