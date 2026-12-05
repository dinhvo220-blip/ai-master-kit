# Burberry son Satin (05/12): danh sách đoạn giữ lại -> base.mp4 (zoom xen kẽ che jump cut)
import subprocess, json
K=[(0,0.10,7.35),(0,7.55,13.15),(0,13.45,23.35),(0,23.95,30.0),(0,40.55,42.8),(0,49.5,52.2),(0,55.98,59.45),(0,63.25,67.75),(0,74.8,76.7),(0,79.5,81.3),
   (1,8.55,11.05),(1,12.35,16.25),(1,16.65,22.5),
   (2,5.05,10.8),(2,21.45,29.45),(2,30.9,33.85),(2,34.1,35.45)]
Z=[1.0,1.07,1.0,1.06,1.0,1.0,1.06,1.0,1.06,1.0, 1.0,1.06,1.0, 1.0,1.06,1.0,1.07]
fl=open('l.txt','w'); T=0; meta=[]
for n,((c,a,b),z) in enumerate(zip(K,Z)):
  a=round(a*30)/30; b=round(b*30)/30; d=b-a
  vf=f"crop=iw/{z}:ih/{z},scale=1080:1920,setsar=1" if z!=1 else "null"
  subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-i',f'c{c}.mp4','-t',f'{d:.4f}','-vf',vf,'-af',f'afade=t=in:d=0.015,afade=t=out:st={d-0.02:.3f}:d=0.02','-r','30','-c:v','libx264','-preset','veryfast','-crf','16','-c:a','pcm_s16le','-ar','48000',f'seg{n}.mov'],check=True)
  fl.write(f"file seg{n}.mov\n"); meta.append({'c':c,'a':a,'b':b,'T0':round(T,4),'T1':round(T+d,4)}); T+=d
fl.close()
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','l.txt','-c:v','libx264','-preset','veryfast','-crf','16','-c:a','pcm_s16le','-vf','setpts=N/30/TB','base.mov'],check=True)
json.dump(meta,open('K.json','w'),indent=0); print('total',round(T,2))
