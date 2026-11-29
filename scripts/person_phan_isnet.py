# Matte chuyên nghiệp: isnet-general-use từng frame ∩ vùng quanh u2net người + guided filter, giữ tay/cọ/hộp phấn, mép tóc nét
import numpy as np, subprocess, cv2, os
A=np.fromfile('masks15.u8',np.uint8).reshape(-1,960,540)[:438]
B=np.fromfile('masks15b.u8',np.uint8).reshape(-1,960,540)
M=np.concatenate([A,B]); N=len(M)
WIN=[(3.66,5.1),(25.5,27.0),(38.2,39.37),(56.3,58.27)]
inwin=lambda f: any(a*30-2<=f<=b*30+2 for a,b in WIN)
W,H=1080,1920
dec=subprocess.Popen(['ffmpeg','-v','error','-i','base_v.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-deadline','good','-cpu-used','4','-row-mt','1','-b:v','0','-crf','20','-auto-alt-ref','0','/root/ai-master/public/clip/person.webm'],stdin=subprocess.PIPE)
def m(x):
  x=min(max(x,0),2*N-2); i=int(x//2); t=(x-2*i)/2; j=min(i+1,N-1)
  return M[i].astype(np.float32)*(1-t)+M[j]*t
K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(121,121))
fr=0; prev=None
while True:
  b=dec.stdout.read(W*H*3)
  if len(b)<W*H*3: break
  im=np.frombuffer(b,np.uint8).reshape(H,W,3)
  if inwin(fr) and os.path.exists(f'isn/{fr}.png'):
    hum=m(fr)/255
    iv=cv2.imread(f'isn/{fr}.png',0).astype(np.float32)/255
    near=cv2.dilate((hum>0.5).astype(np.uint8),K).astype(np.float32)
    near=cv2.GaussianBlur(near,(0,0),8)
    low=np.zeros_like(iv); low[480:]=1
    mm=np.maximum(np.maximum(iv*near, np.minimum(hum,iv+0.25)), iv*(iv>0.6)*low)
    mm=cv2.resize(mm,(W,H),interpolation=cv2.INTER_CUBIC)
    g=cv2.ximgproc.guidedFilter(guide=im,src=mm.astype(np.float32),radius=6,eps=1.5e-3)
    al=np.clip((g-0.3)/0.55,0,1)**1.3
    nl,lab,st,_=cv2.connectedComponentsWithStats((al>0.5).astype(np.uint8),8)
    if nl>2:
      keep=np.zeros(nl,bool); keep[1:]=st[1:,cv2.CC_STAT_AREA]>8000
      al=al*cv2.GaussianBlur(keep[lab].astype(np.float32),(0,0),3)
    if prev is not None: al=0.7*al+0.3*prev
    prev=al
  else:
    al=np.zeros((H,W),np.float32); prev=None
  out=im
  if al.any():
    hard=(al>0.97).astype(np.float32); hard=cv2.erode(hard,np.ones((5,5),np.uint8))
    num=cv2.GaussianBlur(im.astype(np.float32)*hard[...,None],(0,0),5); den=cv2.GaussianBlur(hard,(0,0),5)[...,None]+1e-4
    F=num/den; edge=((al>0.01)&(al<0.97))[...,None]
    w=np.clip(den*3,0,1)
    out=np.where(edge,(im*(1-w)+F*w),im).astype(np.uint8)
  enc.stdin.write(np.dstack([out,(al*255).astype(np.uint8)]).tobytes()); fr+=1
enc.stdin.close(); enc.wait(); print('done',fr)
