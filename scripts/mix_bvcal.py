# Bvlgari Calendar 2027 (13/12): giọng gốc + SFX rất ít, nhỏ
import numpy as np, wave, subprocess
SR=48000; SFX='/home/claude/ai-master-kit/sfx'; BASE='/home/claude/ai-master-kit/remotion/public/bvcal/base.mp4'
v=subprocess.run(['ffmpeg','-v','error','-i',BASE,'-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
EV=[('ding_luxury',0.2,-27),('shimmer',15.5,-29),('pop_soft',26.7,-30),('pop_soft',34.45,-30),('pop_soft',41.95,-30),('pop_soft',49.7,-30),('pop_soft',58.6,-30),('pop_soft',69.05,-30),('pop_soft',82.5,-30),('sparkle_long',93.8,-30),('ding_luxury',107.1,-28),('ding_luxury',130.6,-29)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); ch=s.getnchannels(); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  x=x.reshape(-1,ch); x=x if ch==2 else np.repeat(x,2,1)
  if s.getframerate()!=SR:
    n=int(len(x)*SR/s.getframerate()); idx=np.linspace(0,len(x)-1,n); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in range(2)],1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open('/root/bv/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
