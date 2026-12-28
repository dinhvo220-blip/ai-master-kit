# Burberry 4 mini size (28/12): giọng (đã loudnorm) + SFX nhẹ + đuôi 62 frame
import numpy as np, wave, subprocess
K='/home/claude/ai-master-kit'; SR=48000; N=int(2211/30*SR)
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-vn','-ac','2','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).reshape(-1,2).astype(np.float32)/32768
v=rd('/home/claude/work/a.wav'); m=np.zeros((N,2),np.float32); n=min(N,len(v)); m[:n]=v[:n]*0.92
E=[('ding_luxury',.1,-24),('swish',.25,-25),('whoosh_fast',3.05,-20),('pop',3.12,-22)]
for t in (4.4,13.91,28.06,38.02,52.12): E.append(('whoosh_soft',t-.25,-22))
for t in (5.8,14.58,28.85,41.05): E.append(('sparkle_long',t,-25))
for t in (7.45,8.15,8.95,15.95,16.9,29.75,31.15,43.15,44.05): E.append(('pop_soft',t,-22))
E+=[('glass_clink',35.0,-27),('whoosh_soft',61.05,-21)]+[('pop_soft',61.35+i*.17,-23) for i in range(4)]+[('swish',63.2,-24),('whoosh_soft',64.3,-24),('swish',65.75,-25),('success_arp',71.4,-19)]
for name,t,db in E:
    x=rd(f'{K}/sfx/{name}.wav'); g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); m[a:b]+=x[:b-a]*g
fd=int(.35*SR); m[-fd:]*=np.linspace(1,0,fd)[:,None]
o=wave.open('/home/claude/work/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes())
