import glob,subprocess as S,os
F=sorted(glob.glob("/mnt/user-data/uploads/dji_mimo_20261228_*.mp4"))
seg=[(1,.3,4.7),(2,.05,5.25),(2,9.5,11.85),(2,13.3,15.25),(3,.05,14.2),(4,.5,8.05),(4,8.8,11.2),(5,.85,1.55),(5,3.0,16.4),(6,.12,19.65)]
fps=60000/1001;L=open("list.txt","w");af=[];t=0
for k,(c,a,b) in enumerate(seg):
    n=round((b-a)*fps);d=n/fps
    S.run(["ffmpeg","-v","error","-y","-ss",str(a),"-i",F[c-1],"-map","0:v:0","-frames:v",str(n),"-vf","fps=60000/1001,format=yuv420p","-c:v","libx264","-preset","veryfast","-crf","18","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-video_track_timescale","60000",f"s{k}.mp4"],check=True)
    S.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",f"{d:.6f}","-i",F[c-1],"-vn","-ac","2","-ar","48000","-af",f"apad,atrim=0:{d:.6f},afade=t=in:d=0.015,afade=t=out:st={d-.02:.4f}:d=0.02",f"s{k}.wav"],check=True)
    L.write(f"file s{k}.mp4\n");af.append(f"s{k}.wav");t+=d;print(k,c,a,b,"-> ends %.2f"%t,flush=True)
L.close()
inp=sum([["-i",x] for x in af],[])
S.run(["ffmpeg","-v","error","-y",*inp,"-filter_complex",f"concat=n={len(af)}:v=0:a=1,loudnorm=I=-14:TP=-1:LRA=7,aresample=48000","a.wav"],check=True)
S.run("ffmpeg -v error -y -f concat -i list.txt -i a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart Burberry_mini_size_ban_cat.mp4",shell=True,check=True)
print("DONE")
