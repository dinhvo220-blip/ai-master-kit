import numpy as np, subprocess, cv2, os, json
M=np.fromfile('masks15.u8',np.uint8).reshape(-1,960,540); N=len(M)
FW=[(20.2,21.3),(23.1,25.68),(26.0,28.6),(29.72,31.42),(35.3,39.25),(72.05,73.58),(76.64,79.92),(80.4,82.3)]
inwin=lambda f: any(a*30-6<=f<=b*30+12 for a,b in FW)
W,H=1080,1920
dec=subprocess.Popen(['ffmpeg','-v','error','-i','base.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-deadline','good','-cpu-used','5','-row-mt','1','-b:v','0','-crf','22','-auto-alt-ref','0','/root/ai-master/public/bbwear/person.webm'],stdin=subprocess.PIPE)
def m(x):
  i=min(x//2,N-1); j=min(i+1,N-1); t=(x%2)/2
  return M[i].astype(np.float32)*(1-t)+M[j]*t
def isn(fr):
  for g in (fr,fr-1,fr+1):
    p=f'isn/{g}.png'
    if os.path.exists(p): return cv2.imread(p,0).astype(np.float32)/255
  return None
K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(121,121))
fr=0; prev=None; Z=np.zeros((H,W,4),np.uint8).tobytes()
while True:
  b=dec.stdout.read(W*H*3)
  if len(b)<W*H*3: break
  if not inwin(fr):
    enc.stdin.write(Z); fr+=1; prev=None; continue
  im=np.frombuffer(b,np.uint8).reshape(H,W,3)
  hum=m(fr)/255; iv=isn(fr)
  if iv is not None:
    near=cv2.GaussianBlur(cv2.dilate((hum>0.5).astype(np.uint8),K).astype(np.float32),(0,0),8)
    mm=np.maximum(np.maximum(iv*near,np.minimum(hum,iv+0.25)),iv*(iv>0.6))
  else: mm=hum
  mm=cv2.resize(mm.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
  g=cv2.ximgproc.guidedFilter(guide=im,src=mm,radius=6,eps=1.5e-3)
  al=np.clip((g-0.3)/0.55,0,1)**1.3
  nl,lab,st,_=cv2.connectedComponentsWithStats((al>0.5).astype(np.uint8),8)
  if nl>2:
    keep=np.zeros(nl,bool); keep[1:]=st[1:,cv2.CC_STAT_AREA]>8000
    al=al*cv2.GaussianBlur(keep[lab].astype(np.float32),(0,0),3)
  if prev is not None: al=0.7*al+0.3*prev
  prev=al
  hard=cv2.erode((al>0.97).astype(np.float32),np.ones((5,5),np.uint8))
  num=cv2.GaussianBlur(im.astype(np.float32)*hard[...,None],(0,0),5); den=cv2.GaussianBlur(hard,(0,0),5)[...,None]+1e-4
  edge=((al>0.01)&(al<0.97))[...,None]; w=np.clip(den*3,0,1)
  out=np.where(edge,im*(1-w)+(num/den)*w,im).astype(np.uint8)
  enc.stdin.write(np.dstack([out,(al*255).astype(np.uint8)]).tobytes()); fr+=1
enc.stdin.close(); enc.wait(); print('done',fr)
