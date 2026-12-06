import numpy as np,wave,json,subprocess,os
SRC={i+1:l.split()[1] for i,l in enumerate(open("map.txt"))}
R=[(1,0.0,10.95,'t'),(1,10.9,24.35,'t'),(1,24.4,26.4,'k'),(1,27.55,37.0,'t'),(1,36.97,42.15,'t'),
   (2,3.9,22.4,'t'),(3,1.7,20.6,'t'),(3,33.22,38.68,'t'),(4,0.0,27.8,'t'),(7,3.1,14.5,'t'),
   (4,32.0,46.3,'t'),(8,0.1,6.05,'t'),(4,46.25,48.7,'t')]
def env(c):
    w=wave.open(f"a{c}.wav");a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.0
    h=320; n=len(a)//h
    return 20*np.log10(np.sqrt((a[:n*h].reshape(n,h)**2).mean(1))+1e-9)  # 20ms
E={c:env(c) for c in SRC}
pieces=[]
for ri,(c,a,b,m) in enumerate(R):
    if m=='k': pieces.append((ri,c,a,b)); continue
    e=E[c]; i0,i1=int(a/0.02),int(b/0.02)
    q=e[i0:i1]<-25
    # trim edges
    segs=[];cur=None
    k=0
    # find silences >=0.36s
    sil=[];s=None
    for j,v in enumerate(q):
        if v and s is None: s=j
        if (not v or j==len(q)-1) and s is not None:
            ln=j-s
            if ln>=18: sil.append((s,j))
            s=None
    st=a
    for (s,j) in sil:
        ss=a+s*0.02; ee=a+j*0.02
        if s==0: st=ee-0.08; continue
        if j>=len(q)-1: break
        pieces.append((ri,c,st,ss+0.08)); st=ee-0.08
    en=b
    if sil and sil[-1][1]>=len(q)-1: en=a+sil[-1][0]*0.02+0.1
    pieces.append((ri,c,st,en))
pieces=[p for p in pieces if p[3]-p[2]>0.25]
t=0;out=[]
for p in pieces:
    d=round((p[3]-p[2])*30)/30
    out.append(dict(r=p[0],c=p[1],a=round(p[2],3),d=d,t=round(t,3))); t+=d
json.dump(out,open("pieces.json","w"),indent=0)
print(len(out),"pieces, total",round(t,2))
for o in out: print(o)
