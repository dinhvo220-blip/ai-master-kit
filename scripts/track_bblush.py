import cv2, numpy as np, json
cap=cv2.VideoCapture('base.mp4'); F={}
need=set(range(int(12.85*30),int(15.0*30)))|set(range(int(21.8*30),int(23.8*30)))
n=0
while True:
  ok,im=cap.read()
  if not ok: break
  if n in need: F[n]=cv2.resize(im,(540,960))
  n+=1
def track(ref,pts,lo,hi):
  out={}
  for name,(x,y) in pts.items():
    x/=2;y/=2; tw,th=40,50
    tr={}
    for rng in (range(ref,hi+1),range(ref,lo-1,-1)):
      cx,cy=x,y; tpl=F[ref][int(cy-th):int(cy+th),int(cx-tw):int(cx+tw)]
      for f in rng:
        R=40; x0=int(cx-tw-R); y0=int(cy-th-R)
        reg=F[f][max(0,y0):y0+2*th+2*R, max(0,x0):x0+2*tw+2*R]
        if reg.shape[0]<2*th or reg.shape[1]<2*tw: tr[f]=[cx*2,cy*2]; continue
        r=cv2.matchTemplate(reg,tpl,cv2.TM_CCOEFF_NORMED); _,mv,_,ml=cv2.minMaxLoc(r)
        cx=max(0,x0)+ml[0]+tw; cy=max(0,y0)+ml[1]+th
        tr[f]=[round(cx*2),round(cy*2)]
        tpl=F[f][int(cy-th):int(cy+th),int(cx-tw):int(cx+tw)] if mv>0.5 else tpl
    out[name]={k:tr[k] for k in sorted(tr)}
  return out
T={}
T.update(track(400,{'32':(370,560),'40':(770,560),'66':(430,1470),'93':(720,1450)},int(12.85*30),int(15.0*30)-1))
T2=track(678,{'66b':(560,1010),'93b':(780,1300)},int(21.8*30),int(23.8*30)-1)
T.update(T2)
json.dump(T,open('/root/ai-master/src/bblush/track.json','w'))
for k,v in T.items():
  ks=list(v); print(k,[ (f,v[f]) for f in ks[::10]])
