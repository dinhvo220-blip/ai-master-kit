# Burberry Brit Matte Lip Veil 06/12: giọng base + SFX nhẹ (whoosh ở chỗ đổi đoạn, ding tên sản phẩm, pop chấm ý)
import numpy as np, wave, subprocess, json
SR=48000; W='/home/claude/w'; SFX='/home/claude/ai-master-kit/sfx'
v=subprocess.run(['ffmpeg','-v','error','-i',f'{W}/base.mov','-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
v=np.frombuffer(v,np.int16).reshape(-1,2).astype(np.float32)/32768; mix=v.copy(); N=len(v)
P=json.load(open(f'{W}/pieces.json'))
EV=[('whoosh_soft',P[i]['t']-0.25,-24) for i in range(1,len(P)) if P[i]['r']!=P[i-1]['r']]
EV+=[('ding_luxury',0.15,-24),('shimmer',36.3,-22),('ding_luxury',42.5,-24),('ding_luxury',55.66,-24),('ding_luxury',75.45,-24),
     ('pop_soft',29.7,-25),('pop_soft',30.6,-25),('pop_soft',31.4,-25),('pop_soft',95.9,-25),('pop_soft',97.0,-25),('pop_soft',97.5,-25),
     ('pop_soft',107.6,-24),('pop_soft',110.35,-24),('pop_soft',113.29,-24),('price_drop',132.3,-24),('sparkle_long',137.0,-26)]
for name,t,db in EV:
  s=wave.open(f'{SFX}/{name}.wav'); x=np.frombuffer(s.readframes(s.getnframes()),np.int16).astype(np.float32)/32768
  if s.getframerate()!=SR: x=np.interp(np.arange(0,len(x)/s.getnchannels(),s.getframerate()/SR), np.arange(len(x)//s.getnchannels()), x.reshape(-1,s.getnchannels())[:,0]); x=np.repeat(x[:,None],2,1)
  else: x=x.reshape(-1,2) if s.getnchannels()==2 else np.repeat(x[:,None],2,1)
  g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); mix[a:b]+=x[:b-a]*g
o=wave.open(f'{W}/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',len(EV))
