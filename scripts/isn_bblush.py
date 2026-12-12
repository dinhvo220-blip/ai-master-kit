import numpy as np, subprocess, cv2, os, time
from rembg import new_session
from PIL import Image
sess=new_session('isnet-general-use')
WIN=[(2.9,4.65),(19.4,21.05),(35.15,36.3),(41.8,44.0),(54.8,57.25)]
need={f for a,b in WIN for f in range(int(a*30)-2,int(b*30)+3) if f%2==0}
os.makedirs('isn',exist_ok=True)
dec=subprocess.Popen(['ffmpeg','-v','error','-i','base.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
fr=0;n=0;t=time.time()
while True:
  b=dec.stdout.read(1080*1920*3)
  if len(b)<1080*1920*3: break
  if fr in need and not os.path.exists(f'isn/{fr}.png'):
    im=Image.fromarray(np.frombuffer(b,np.uint8).reshape(1920,1080,3))
    m=np.array(sess.predict(im)[0])
    cv2.imwrite(f'isn/{fr}.png',cv2.resize(m,(540,960),interpolation=cv2.INTER_AREA)); n+=1
    if n%20==0: print(n,len(need),round((time.time()-t)/n,2),flush=True)
  fr+=1
print('done',n)
