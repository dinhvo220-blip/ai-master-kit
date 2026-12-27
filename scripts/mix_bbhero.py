# Burberry Hero khắc tên (27/12): giọng + SFX nhẹ, đuôi 62 frame cho màn kết
import numpy as np, wave, json, subprocess
K='/home/claude/ai-master-kit'; SR=48000; D=json.load(open(K+'/remotion/src/bbhero/data.json')); B=D['b']; N=int((D['frames']+62)/30*SR)
def rd(p,ar=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(ar),'-f','s16le','-'],capture_output=True).stdout,np.int16).reshape(-1,2).astype(np.float32)/32768
# chuẩn hóa giọng trước rồi mới cộng SFX
subprocess.run(['ffmpeg','-v','error','-y','-i',K+'/remotion/public/bbhero/voice.wav','-af','loudnorm=I=-14.5:TP=-1.5:LRA=7','-ar',str(SR),'/home/claude/w/vn.wav'],check=True)
v=rd('/home/claude/w/vn.wav'); m=np.zeros((N,2),np.float32); n=min(N,len(v)); m[:n]=v[:n]
E=[('ding_luxury',0.1,-24),('sparkle_long',0.35,-27),('swish',0.25,-25),('whoosh_soft',B['hook1']-0.2,-23)]
E+=[('whoosh_soft',B['off0']-0.2,-24),('pop',B['off0'],-22),('swish',B['off0']+0.67,-26),('whoosh_soft',B['pip0']-0.1,-22),('swish',B['g1'],-25)]
E+=[('glass_clink',B['g2']+0.1,-27)]+[('pop_soft',B['g2']+0.1+i*0.13,-23) for i in range(3)]+[('whoosh_soft',B['pip1']-0.05,-24)]
E+=[('whoosh_soft',B['loc0']-0.15,-24),('swish',B['loc0']+0.33,-26),('ding',B['eng0']+0.6,-27),('success_arp',D['frames']/30-0.15,-19)]
for name,t,db in E:
    x=rd(f'{K}/sfx/{name}.wav'); g=10**(db/20)*2; a=max(0,int(t*SR)); b=min(N,a+len(x)); m[a:b]+=x[:b-a]*g
fd=int(.35*SR); m[-fd:]*=np.linspace(1,0,fd)[:,None]
o=wave.open('/home/claude/w/mix.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes())
