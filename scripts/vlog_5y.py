import subprocess,sys,numpy as np,cv2,json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
import os
U='/mnt/user-data/uploads/'
A=U+'copy_76C67DAD-50F4-4636-AC60-F16B50BD68A1.mov'; N=U+'copy_0C44DCC5-EE05-4619-8F17-FB76EDC03FE7.mov'
if not os.path.exists('bvp.ttf'):
    ps=[]
    for s in('vietnamese','latin-ext','latin'):
        f=TTFont(f'../ai-master-kit/remotion/public/fonts/be-vietnam-pro-{s}-800-normal.woff2');f.flavor=None
        for t in('GSUB','GPOS','GDEF'):
            if t in f: del f[t]
        f.save(f'_{s}.ttf');ps.append(f'_{s}.ttf')
    Merger().merge(ps).save('bvp.ttf')
FPS=30;W,H=1080,1920
CUTS=[(5.66,5.99),(18.13,18.70),(30.42,30.66),(69.42,69.66)]   # doan lang bi cat (giay goc)
END=79.34;TAIL=0.9
def m(t): return t-sum(min(max(t-a,0),b-a) for a,b in CUTS)
# (bat dau theo giong, file, giay nguon, toc do, zoom, cx, cy)
S=[(0,N,0,1,1,540,960),(3.80,N,18.5,1,1.0,540,960),(5.05,N,5.05,1,1,540,960),
(5.66,N,6.25,.72,1.0,540,960),(7.80,N,6.75,.65,1.7,560,1060),(9.12,N,3.85,1,1.25,540,800),(10.12,N,10.12,1,1,540,960),
(12.0,N,12.0,1,1,540,960),(15.2,N,15.2,1,1,540,960),(18.13,N,18.70,1,1,540,960),(23.267,N,23.267,1,1,540,960),
(37.267,N,37.267,1,1,540,960),(44.45,N,1.0,1,1.35,450,1230),(46.0,N,46.0,1,1,540,960),
(48.12,N,57.0,1,1.25,460,1030),(48.62,N,19.8,1,1.1,540,900),(49.08,N,33.3,1,1.5,900,1050),
(49.52,N,49.9,1,1,540,960),(51.633,N,51.633,1,1,540,960),(54.7,N,54.7,1,1,540,960),(58.867,N,58.867,1,1,540,960),
(61.833,N,61.833,1,1,540,960),(62.95,N,13.3,1,1,540,960),(64.66,N,64.66,1,1,540,960),(67.0,N,20.5,1,1.12,540,800),
(69.42,N,69.72,1,1,540,960),(72.62,N,56.9,1,1.45,450,1030),(73.95,N,33.4,.8,1.45,880,1050),(75.84,N,18.5,1,1,540,960),(78.15,A,86.75,1,1,540,960)]
# punch in: (vao, ra, zoom, cx, cy)
P=[(1.95,3.1,1.16,540,860),(17.0,18.13,1.3,860,850),(22.25,23.267,1.55,520,880),(26.4,28.35,1.3,860,820),(31.9,33.9,1.35,860,900),
(37.9,39.5,1.6,500,980),(41.5,43.2,1.4,580,700),(53.1,54.0,1.3,560,760),(56.0,58.4,1.3,460,1000),(59.55,61.0,1.35,520,780),(65.5,67.0,1.4,580,780),(71.0,72.62,1.35,420,800)]
Y=(255,210,63)
# phu de: (bat dau, ket thuc, chu) *..* = cum to mau
C=[(0,1.5,'Hôm nay là *1/1/2027*'),(1.5,3.0,'tranh thủ *Sài Gòn đang vắng*'),(3.0,3.85,'chúng ta cùng nhau'),(3.85,4.5,'*xách xe máy*'),(4.5,5.66,'ra đường *dạo một vòng* nha'),
(6.1,7.15,'Từ ngày mà *có bé Ba*'),(7.15,7.85,'thì em *chiến mã* này'),(7.85,8.85,'bị *cất trong nhà* luôn'),(8.9,10.05,'tại vì Darren *sợ xẹp tóc*'),(10.05,10.9,'mà đi với em này'),(10.9,11.85,'thì phải *đội nón bảo hiểm*'),
(12.1,12.9,'Vừa *lên cầu* thì thấy'),(12.9,14.0,'*đường vắng* thiệt nha'),(14.0,15.7,'trời xanh, gió mát, *đã ghê*'),(15.8,16.7,'Chạy vô *một xíu*'),(16.7,18.1,'thì thấy *cũng không vắng lắm*'),
(18.75,19.8,'Chắc là ai cũng nghĩ'),(19.8,20.5,'là *Sài Gòn vắng*'),(20.5,21.3,'cho nên chắc là'),(21.3,22.3,'*rủ nhau ra đường* hết trơn'),(22.4,23.2,'trong đó *có Darren*'),
(23.5,24.5,'Bây giờ mình sẽ ghé'),(24.5,25.7,'chợ hoa *Hồ Thị Kỷ*'),(26.2,27.2,'Lúc nào trong nhà Darren'),(27.2,28.4,'cũng *có hoa* hết trơn á'),(28.5,29.72,'Vô đây mới biết người ta'),(29.72,30.42,'*có đi đâu đâu*'),(30.7,31.85,'người ta *ở đây hết* nè'),
(32.0,32.85,'Nhìn *bó nào* thì Darren'),(32.85,33.95,'cũng muốn *rước về* hết'),(33.95,34.75,'Nhưng mà may là'),(34.75,35.75,'xe mình *chở không nổi*'),
(35.85,37.1,'*Lựa tới lựa lui*'),(37.1,38.2,'thì *chốt được* bó hoa'),(38.2,39.5,'cho em ngồi *ghế trước* luôn'),(39.55,40.8,'Ai coi tới đây cũng biết'),(40.8,42.1,'*lâu rồi* Darren không đăng'),
(42.1,43.2,'kiểu *khoảnh khắc đời thường*'),(43.2,44.4,'này rồi đúng không?'),(44.5,45.95,'Toàn đăng *nước hoa* không thôi'),(46.15,47.1,'Chắc năm nay Darren'),(47.1,48.1,'sẽ *đăng nhiều hơn*'),(48.1,49.5,'*đời thường* như vầy nè'),
(49.6,50.35,'Như một *thói quen*'),(50.35,51.75,'ghé *tiệm nước sâm* một ly'),(51.9,52.85,'Vòng vòng Sài Gòn nãy giờ'),(52.85,53.8,'cũng *đói rồi*'),(53.8,55.1,'giờ mình vô *ăn chè* nha'),
(55.25,56.5,'Làm chén *chè trôi nước*'),(56.5,58.4,'cả năm *tròn trịa, trôi chảy*'),(58.6,59.55,'*Tiền vô* thì tròn'),(59.55,60.9,'*việc khó* thì trôi nha'),
(61.05,62.4,'Darren thì *ít đi xe máy*'),(62.4,63.4,'chỉ đợi mấy cái ngày'),(63.4,64.85,'mà *đường vắng vẻ* vầy nè'),(64.85,66.35,'thì mình chạy *thong dong*'),(66.45,67.3,'Gặp bữa nay thì'),(67.3,68.2,'*trời Sài Gòn*'),(68.2,69.4,'cũng *mát mẻ, dễ chịu* nữa'),
(69.75,70.5,'Và hôm nay cũng là'),(70.5,71.95,'*ngày đầu tiên* của 2027'),(72.0,72.62,'Chúc mọi người'),(72.62,73.75,'*tròn* như viên trôi nước'),(74.05,75.5,'*tươi* như bó hoa'),(75.8,76.7,'và đường đời'),(76.7,78.1,'*ít kẹt xe* hơn hôm nay'),(78.25,END+.75,'*Happy New Year* mọi người!')]
def cap(txt):
    parts=[p for p in txt.split('*')];size=62
    while True:
        f=ImageFont.truetype('bvp.ttf',size);w=f.getlength(txt.replace('*',''))
        if w<=790: break
        size-=1
    w0=int(w)+80;h0=size*2
    im=Image.new('RGBA',(w0,h0));d=ImageDraw.Draw(im);b=int(size*1.35)
    for layer in(0,1):
        x=40
        for i,p in enumerate(parts):
            col=Y if i%2 else (255,255,255)
            if layer==0: d.text((x,b),p,font=f,fill=(20,18,16,255),anchor='ls',stroke_width=9,stroke_fill=(20,18,16,255))
            else: d.text((x,b),p,font=f,fill=col+(255,),anchor='ls')
            x+=f.getlength(p)
    sh=Image.new('RGBA',im.size);sh.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(8)).point(lambda v:v*.45))
    im=Image.alpha_composite(sh,im)
    return np.array(im).astype(np.float32),size
ease=lambda x:1-(1-min(max(x,0),1))**3
caps=[(m(a),m(b),*cap(t)) for a,b,t in C]
bad=[t for a,b,t in C if len(t.replace('*','').split())>6];assert not bad,bad
small=[(t,c[3]) for (a,b,t),c in zip(C,caps) if c[3]<60]; print('chu nho:',small)
total=round((m(END)+TAIL)*FPS);st=[round(m(s[0])*FPS) for s in S]+[total]
inv=lambda o: next((t for t in [o+sum(b-a for a,b in CUTS[:k]) for k in range(len(CUTS),-1,-1)] if abs(m(t)-o)<1e-6),o)
def frames(s,n):
    _,f,ss,sp,*_r=s;dur=n/FPS*sp+.2
    p=subprocess.Popen(['ffmpeg','-v','error','-ss',f'{ss:.3f}','-t',f'{dur:.3f}','-i',f,'-vf','fps=30','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
    cur=None;k=-1
    for i in range(n):
        while k<int(i*sp+1e-6):
            b=p.stdout.read(W*H*3)
            if len(b)<W*H*3: break
            cur=np.frombuffer(b,np.uint8).reshape(H,W,3);k+=1
        yield cur
    p.stdout.close();p.wait()
def crop(fr,z,cx,cy):
    w,h=W/z,H/z;x=min(max(cx-w/2,0),W-w);y=min(max(cy-h/2,0),H-h)
    if z<1.0005: return fr.copy()
    return cv2.warpAffine(fr,np.float32([[z,0,-x*z],[0,z,-y*z]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def main():
    out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','v.mp4'],stdin=subprocess.PIPE)
    for i,s in enumerate(S):
        n=st[i+1]-st[i]
        for j,fr in enumerate(frames(s,n)):
            o=(st[i]+j)/FPS;t=inv(o);z,cx,cy=s[4:]
            if z>1: z*=1+.03*j/n
            else:
                for a,b,pz,px,py in P:
                    if a-.01<=t<=b:
                        k=ease((t-a)/.3)*(1 if b-t>.3 else ease((b-t)/.3)) if b<END else 1
                        # diem cat trung voi cuoi punch: giu nguyen
                        if any(abs(x[0]-b)<.12 for x in S): k=ease((t-a)/.3)
                        z=1+(pz-1)*k;cx=540+(px-540)*min(1,k*1.0);cy=960+(py-960)*min(1,k)
            im=crop(fr,z,cx,cy)
            for a,b,c,sz in caps:
                if a<=o<b:
                    u=ease((o-a)/.13);sc=.9+.1*u;al=min(1,.35+.65*u)
                    g=cv2.resize(c,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA) if sc<.999 else c
                    h,w=g.shape[:2];x0=int(480-w/2);y0=int(1425-h/2)
                    aa=g[...,3:]/255*al;r=im[y0:y0+h,x0:x0+w];r[:]=(r*(1-aa)+g[...,2::-1]*aa).astype(np.uint8)
            out.stdin.write(im.tobytes())
    out.stdin.close();out.wait()
    # tieng
    seg=[];p=0
    for a,b in CUTS+[(END,END)]: seg.append((p,a));p=b
    fc=''.join(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[a{i}];' for i,(a,b) in enumerate(seg))
    last='a0'
    fx=''
    for i in range(1,len(seg)): fx+=f'[{last}][a{i}]acrossfade=d=0.02:c1=tri:c2=tri[x{i}];';last=f'x{i}'
    fc+=fx+f'[{last}]afade=t=out:st={m(END)-.3}:d=0.25,apad=pad_dur=1,atrim=0:{total/FPS},loudnorm=I=-14:TP=-1.2:LRA=7,aresample=44100[o]'
    subprocess.run(['ffmpeg','-v','error','-y','-i',N,'-i','v.mp4','-filter_complex',fc,'-map','1:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-ac','2','-movflags','+faststart','Vlog 1-1-2027 Sai Gon.mp4'],check=True)
if __name__=='__main__': main()
