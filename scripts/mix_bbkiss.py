# Burberry Kisses Liquid Matte (23/12): giọng + SFX nhẹ, đuôi 62 frame cho màn kết
import numpy as np, wave, json, subprocess
K='/home/claude/ai-master-kit'; SR=48000; D=json.load(open(K+'/remotion/src/bbkiss/data.json')); B=D['b']; N=int((D['frames']+62)/30*SR)
def rd(p,ar=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(ar),'-f','s16le','-'],capture_output=True).stdout,np.int16).reshape(-1,2).astype(np.float32)/32768
# chuẩn hóa giọng trước rồi mới cộng SFX
subprocess.run(['ffmpeg','-v','error','-y','-i',K+'/remotion/public/bbkiss/voice.wav','-af','loudnorm=I=-14.5:TP=-1.5:LRA=7','-ar',str(SR),'/home/claude/w/vn.wav'],check=True)
v=rd('/home/claude/w/vn.wav'); m=np.zeros((N,2),np.float32); n=min(N,len(v)); m[:n]=v[:n]
E=[('ding_luxury',0.15,-25),('swish',0.25,-25)]
for c in ('c97a','c118a','c108a'): E+=[('whoosh_soft',B[c]-0.15,-23),('pop_soft',B[c]+0.1,-24),('swish',B[c]+0.47,-27)]
E+=[('pop_soft',B['sw0']+0.1+i*0.2,-23) for i in range(3)]
E+=[('whoosh_soft',B['pip0']-0.1,-22),('whoosh_soft',B['pip1']-0.05,-24)]+[('tick',B[k],-22) for k in ('p1','p2','p3','p4')]
E+=[('whoosh_soft',B['loc0']-0.15,-24),('swish',B['loc0']+0.53,-26),('pop',B['gift0'],-23),('coin',B['gift0']+0.45,-25),('coin',B['gift0']+0.65,-25),('coin',B['gift0']+0.85,-25),('success_arp',D['frames']/30-0.15,-19)]
for name,t,db in E:
    x=rd(f'{K}/sfx/{name}.wav'); g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); m[a:b]+=x[:b-a]*g
fd=int(.35*SR); m[-fd:]*=np.linspace(1,0,fd)[:,None]
o=wave.open('/home/claude/w/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes())
