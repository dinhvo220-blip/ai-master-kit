# Burberry Kisses Liquid Matte (23/12): cắt khoảng lặng, dựng base, phụ đề ánh xạ từ mốc NGUỒN, bám vệt son
import subprocess, json, re, sys, os
import numpy as np, cv2
SRC=sys.argv[1]; R='/home/claude/ai-master-kit/remotion'; P=R+'/public/bbkiss'; FPS=30; END=63.40
o=subprocess.run(['ffmpeg','-hide_banner','-i',SRC,'-af','silencedetect=n=-30dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
KEEP={30:0.75}                       # đoạn tán son bằng tay: giữ hình 0.75 s
cuts=[]
for a,b in zip(ss,se):
    x=a+KEEP.get(int(a),0.12); y=b-0.10
    if y-x>=0.18 and b<63: cuts.append((x,y))
pcs=[];t=0.0
for x,y in cuts+[(END,None)]:
    fa,fb=round(t*FPS),round(x*FPS); pcs.append((fa,fb)); t=y
off=[];n=0
for a,b in pcs: off.append(n); n+=b-a
TOTAL=n
def mp(t):                           # giây nguồn -> giây base
    f=t*FPS
    for (a,b),k in zip(pcs,off):
        if f<a: return k/FPS
        if f<=b: return (k+f-a)/FPS
    return TOTAL/FPS
if not os.path.exists(P+'/base.mp4') or '--force' in sys.argv:
    v=';'.join(f'[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]' for i,(a,b) in enumerate(pcs))
    au=';'.join(f'[0:a]atrim={a/FPS:.5f}:{b/FPS:.5f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={(b-a)/FPS-0.012:.5f}:d=0.012[a{i}]' for i,(a,b) in enumerate(pcs))
    N=len(pcs)
    fc=v.replace('[0:v]trim','[0:v]fps=30,trim')+';'+''.join(f'[v{i}]' for i in range(N))+f'concat=n={N}:v=1[v];'+au+';'+''.join(f'[a{i}]' for i in range(N))+f'concat=n={N}:v=0:a=1[a]'
    subprocess.run(['ffmpeg','-v','error','-y','-i',SRC,'-filter_complex',fc,'-map','[v]','-c:v','libx264','-preset','veryfast','-crf','14','-g','15','-pix_fmt','yuv420p',P+'/base.mp4','-map','[a]','-ar','48000',P+'/voice.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss','49.6','-i',SRC,'-frames:v','1','-vf','crop=820:560:60:640','-q:v','2',P+'/swatch.jpg'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss','58.3','-i',SRC,'-frames:v','1','-vf','scale=270:-2,gblur=9,scale=1080:1920,eq=brightness=-0.16:saturation=0.9','-q:v','2',P+'/end.jpg'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss','49.6','-i',SRC,'-frames:v','1','-vf','scale=270:-2,gblur=12,scale=1080:1920,eq=brightness=-0.22:saturation=0.8','-q:v','2',P+'/pipbg.jpg'],check=True)
# phụ đề (mốc nguồn, *từ khóa*)
S=[(2.06,3.70,'Lần này là *chất kem* nha'),
(6.52,8.15,'Ai là fan của *môi trầm* đâu'),(9.02,9.33,'Đây!'),
(9.34,10.25,'Cho mọi người xem cái chất'),(10.28,11.2,'rất là *mướt* luôn'),(11.22,12.4,'đặc biệt là *mỏng nhẹ*'),(12.62,13.55,'*không* khô cằn'),
(14.76,16.3,'Và màu này là *màu 97* nha'),
(19.8,21.2,'nhưng không quá đất nữa'),(21.6,22.1,'Đó, xem nè'),(22.9,24.24,'Cam đất mà không bị quá'),(24.26,25.4,'màu này rất là *dễ dùng*'),
(25.42,26.25,'Mọi người có thể'),(26.26,27.6,'đánh *full môi* rất là xinh'),(27.7,29.05,'đánh *1 lớp mỏng* cũng đẹp'),(29.12,30.75,'Để Darren tán cho xem thử nha'),
(32.5,33.42,'Rồi'),(33.44,34.8,'sẽ thiên *ánh cam* nhiều'),(35.6,36.45,'trên tay Darren nè'),(37.4,38.7,'Darren thấy rất *dễ dùng* nha'),
(42.28,43.68,'Không thể thiếu màu *đỏ tươi*'),(43.9,45.1,'trong bộ sưu tập son được'),(45.12,46.2,'ngay cả *son kem* đây'),
(47.3,48.6,'Một màu đỏ tươi cho mọi người'),(48.72,49.46,'*không* thiên hồng'),(49.48,50.4,'*không* thiên cam'),(50.7,51.95,'Thấy không, *thuần đỏ* luôn'),
(56.7,57.44,'Hiện tại đã có sẵn'),(60.05,61.33,'Cảm ơn mọi người đã xem hết video')]
subs=[]
for a,b,t in S:
    ws=[];k=False
    for tok in t.split(' '):
        st=tok.startswith('*'); 
        if st: k=True; tok=tok[1:]
        en=tok.endswith('*'); tok=tok.rstrip('*')
        ws.append([tok,k]); 
        if en: k=False
    A,B=mp(a),mp(b); span=min(B-A,0.24*len(ws))
    subs.append(dict(s=round(A,3),e=round(B,3),w=[dict(t=w,k=int(q),s=round(A+span*i/len(ws),3)) for i,(w,q) in enumerate(ws)]))
for i in range(len(subs)-1):          # câu sau vào ngay thì câu trước nhường chỗ
    g=subs[i+1]['s']-subs[i]['e']
    if g<0.05: subs[i]['e']=round(subs[i+1]['s']-0.03,3)
    elif g<0.45: subs[i]['e']=round(subs[i]['e']+min(g-0.05,0.25),3)
T=lambda *k:{n:round(mp(v),3) for n,v in k}
beats=T(('hook0',0),('hook1',2.0),('c97a',4.3),('c97b',6.45),('c118a',16.42),('c118b',19.05),('c108a',39.0),('c108b',41.75),
 ('sw0',49.3),('sw1',52.0),('pip0',52.42),('pip1',56.62),('p1',53.24),('p2',53.9),('p3',55.16),('p4',55.66),('loc0',57.44),('loc1',60.0),('gift0',61.4),('gift1',63.4),('n118',18.2),('n108',40.72))
# bám 3 vệt son (đoạn khoe bàn tay)
a0,b0=round(beats['sw0']*FPS),round(beats['sw1']*FPS)
cap=cv2.VideoCapture(P+'/base.mp4'); cap.set(1,a0); tr=[];prev=None
for f in range(a0,b0+1):
    ok,im=cap.read()
    if not ok: break
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); m=(((h[...,0]<9)|(h[...,0]>168))&(h[...,1]>165)&(h[...,2]>90)).astype(np.uint8)
    m[:760]=0; m[1230:]=0; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15))); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)))
    n_,_,st,ce=cv2.connectedComponentsWithStats(m); c=sorted([(st[i][4],*ce[i],st[i][1]+st[i][3]) for i in range(1,n_)],reverse=True)[:3]
    c=sorted([x[1:] for x in c if x[0]>6000]); 
    if len(c)==3: prev=c
    tr.append(None if len(c)<3 else [list(map(float,x)) for x in c])
good=[i for i,x in enumerate(tr) if x]; print('track ok',len(good),'/',len(tr))
A=np.array([tr[i] for i in good]).reshape(len(good),9); full=np.stack([np.interp(range(len(tr)),good,A[:,j]) for j in range(9)],1)
ker=np.array([1,2,3,2,1])/9; pad=np.pad(full,((2,2),(0,0)),'edge'); full=np.stack([np.convolve(pad[:,j],ker,'valid') for j in range(9)],1)
json.dump(dict(frames=TOTAL,cuts=off[1:],subs=subs,b=beats,trackFrom=a0,track=[[round(v) for v in r] for r in full.tolist()]),open(R+'/src/bbkiss/data.json','w'),ensure_ascii=False)
print(TOTAL,TOTAL/FPS,off); print(beats); print(full[::10].round())
