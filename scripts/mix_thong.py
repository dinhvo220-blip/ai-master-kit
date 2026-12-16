# Cây thông tươi Giáng Sinh (16/12): giọng gốc + SFX luxury nhẹ
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/home/claude/ai-master-kit/remotion/public/thong/base.mp4'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('sparkle_long',0.1,-27),('ding_luxury',2.64,-28),('whoosh_soft',4.9,-29),
    ('ding_luxury',7.86,-27),('shimmer',10.7,-28),('pop_soft',15.9,-29),('pop_soft',18.44,-29),
    ('whoosh_soft',21.6,-29),('ding_luxury',27.76,-28),('whoosh_soft',32.2,-28),('shimmer',34.7,-28),('pop_soft',38.4,-29),
    ('sparkle_long',42.18,-28),('ding_luxury',47.66,-28),('pop_soft',50.6,-28),
    ('ding_luxury',52.38,-28),('pop_soft',53.7,-29),('pop_soft',55.45,-29),('pop_soft',58.8,-29),('pop_soft',61.55,-29),
    ('shimmer',66.2,-28),('whoosh_soft',71.46,-29),('ding_luxury',76.66,-28),('sparkle_long',83.3,-27)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/home/claude/v/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
