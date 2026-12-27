# Burberry Hero khắc tên + ưu đãi cuối năm (27/12/2026): cắt, đảo hook lên đầu, ánh xạ phụ đề -> data.json
import subprocess, json, sys
SRC=sys.argv[1]; K='/home/claude/ai-master-kit'; P=K+'/remotion/public/bbhero'; W='/home/claude/w'
F=lambda t: round(t*30)
# (mốc hình, mốc tiếng, độ dài) – hook: hình cận chai chèn dưới lời "khắc hoàn toàn bằng tay"
R=[(38.8,39.8,1.667),(41.467,41.467,1.233),(6.867,6.867,2.867),(16.367,16.367,4.3),(20.9,20.9,1.367),(23.133,23.133,2.333),(30.533,30.533,3.2),(37.9,37.9,1.7),(43.5,43.5,.867),(44.6,44.6,4.267),(55.933,55.933,5.667),(65.2,65.2,.8)]
R=[tuple(F(x)/30 for x in r) for r in R]
fc='';off=0;M=[];cuts=[]
for i,(v,a,d) in enumerate(R):
    fc+=f'[0:v]fps=30,trim=start_frame={F(v)}:end_frame={F(v)+F(d)},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{a+d},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d-.015}:d=0.015[a{i}];'
    M.append((a,a+d,off)); off+=F(d)/30; cuts.append(F(off))
N=len(R)
# mỗi đoạn mở input riêng (tránh OOM khi đảo thứ tự)
cmd=['ffmpeg','-v','error','-y'];fc=''
for i,(v,a,d) in enumerate(R):
    cmd+=['-ss',f'{v:.4f}','-t',f'{d:.4f}','-i',SRC,'-ss',f'{a:.4f}','-t',f'{d:.4f}','-i',SRC]
    fc+=f'[{2*i}:v]fps=30,setpts=PTS-STARTPTS,trim=end_frame={F(d)}[v{i}];[{2*i+1}:a]aresample=48000,asetpts=PTS-STARTPTS,apad,atrim=0:{d},afade=t=in:d=0.012,afade=t=out:st={d-.015}:d=0.015[a{i}];'
fc+=''.join(f'[v{i}][a{i}]' for i in range(N))+f'concat=n={N}:v=1:a=1[v][a]'
subprocess.run(cmd+['-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','14','-g','15','-pix_fmt','yuv420p','-c:a','pcm_s16le',W+'/base.mov'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',W+'/base.mov','-an','-c','copy',P+'/base.mp4','-vn','-c:a','copy',P+'/voice.wav'],check=True)
def m(t):
    for a,b,o in M:
        if a-.06<=t<=b+.06: return round(o+min(max(t-a,0),b-a),3)
    raise SystemExit(f'miss {t}')
# phụ đề: (bắt đầu, hết, lời) – *từ* = highlight; đo từ words.json
words=json.load(open('/home/claude/words.json'))
L=[(41.47,42.68,'Cái này là *Darren* *khắc*'),(7.0,7.75,'Hiện tại Burberry đang'),(16.38,17.7,'Còn được *tặng* *quà* nữa nha'),
(20.92,22.2,'Còn với hóa đơn'),(23.18,23.85,'*đủ* *điều* *kiện*'),(23.86,25.45,'sẽ được tặng *mini* *size* nữa'),
(30.56,32.1,'Store *duy* *nhất* có makeup'),(37.92,38.36,'Có chương trình'),(38.37,39.58,'*khắc* *tên* nữa nha'),
(43.52,44.34,'Hiện tại thì'),(44.7,45.8,'chương trình đang diễn ra'),(45.82,46.94,'vào những *ngày* *cuối* *năm*'),(46.96,48.85,'*nhanh* *tay* tranh thủ nha'),
(55.96,56.62,'Hoặc là mọi người'),(56.63,57.2,'có thể *mua* *online*'),(57.21,58.3,'có thể *inbox* cho *Darren*'),(58.36,59.84,'sẽ gửi *contact* *BA*'),(59.86,60.38,'cho mọi người'),
(60.42,61.0,'tất cả các *brand*'),(61.05,61.6,'tất cả các *store*'),(65.25,65.99,'Nhớ *follow* *Darren* nha')]
S=[]
for a,b,t in L:
    tk=t.split(); ws=[w for w in words if a-.12<=w[0]<b-.05]
    if len(ws)==len(tk): st=[max(a,w[0]) for w in ws]
    else:
        # gán theo tỉ lệ trên các mốc từ thật
        g=[max(a,w[0]) for w in ws] or [a]; st=[g[min(len(g)-1,round(i*(len(g)-1)/max(1,len(tk)-1)*.9))] for i in range(len(tk))]
    S.append({'s':m(a),'e':m(b),'w':[{'t':x.strip('*'),'k':int('*' in x),'s':m(min(s,b))} for x,s in zip(tk,st)]})
S.sort(key=lambda x:x['s'])
for x,y in zip(S,S[1:]):
    if 0<y['s']-x['e']<.35: x['e']=y['s']
b=dict(hook0=0,hook1=F(R[0][2])/30,off0=m(7.76),off1=m(9.72),pip0=m(17.74),g1=m(18.72),g2=m(19.58),pip1=m(20.64),loc0=m(32.2),loc1=m(33.72),eng0=m(37.9),eng1=m(39.58))
json.dump({'frames':F(off),'cuts':cuts[:-1],'subs':S,'b':b},open(K+'/remotion/src/bbhero/data.json','w'),ensure_ascii=False,indent=0)
print(F(off),off,b); [print(x['s'],x['e'],' '.join(w['t'] for w in x['w'])) for x in S]
