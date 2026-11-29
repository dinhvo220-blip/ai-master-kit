import numpy as np, subprocess, cv2, os, time
from rembg import new_session
from PIL import Image
sess=new_session('isnet-general-use')
WIN=[(3.66,5.1),(25.5,27.0),(38.2,39.37),(56.3,58.27)]
need={f for a,b in WIN for f in range(int(a*30)-2,int(b*30)+3)}
os.makedirs('isn',exist_ok=True)
dec=subprocess.Popen(['ffmpeg','-v','error','-i','base_v.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
fr=0;n=0;t=time.time()
while True:
  b=dec.stdout.read(1080*1920*3)
  if len(b)<1080*1920*3: break
  if fr in need:
    im=Image.fromarray(np.frombuffer(b,np.uint8).reshape(1920,1080,3))
    m=np.array(sess.predict(im)[0])
    cv2.imwrite(f'isn/{fr}.png',cv2.resize(m,(540,960),interpolation=cv2.INTER_AREA)); n+=1
    if n%20==0: print(n,len(need),round((time.time()-t)/n,2),flush=True)
  fr+=1
print('done',n)
