import json, difflib, re
full=json.load(open('full.json'))
L=[
(0.0,3.56,"Một trong những món makeup không nên thử ở Gucci đó chính là phấn"),
(3.56,7.42,"Với một lớp phấn rất là mỏng luôn mọi người ơi, và phấn talc free"),
(7.42,13.0,"Đặc biệt là kiềm dầu tốt và cho một cái finish matte vừa phải, không bị quá matte"),
(13.0,16.4,"Và đặc biệt là làm mờ lỗ chân lông nữa. Để Darren test cho mọi người xem nha"),
(16.4,18.66,"Hạt phấn cực kỳ mịn và làm mờ lỗ chân lông"),
(18.66,23.24,"Và đặc biệt là phủ lên một nền da dầu ướt át như của Darren đây cũng không bị bết dính luôn"),
(23.24,27.04,"Và cái điều mà không nên thử đó chính là mọi người thử, mọi người sẽ mua đi mua lại, mua đi mua lại"),
(27.04,29.18,"và nhiều khi không có hàng để cho mọi người mua luôn á"),
(29.18,30.04,"mọi người coi nè"),
(31.0,34.08,"và hôm nay Darren vừa bán cho một chị khách"),
(34.08,37.14,"mà chị khách đã mua hầu như là trên 10 hộp rồi đó mọi người"),
(37.64,39.4,"không nên thử nha, thử là ghiền đó"),
(39.4,41.14,"phấn về số lượng ít ở store rồi mọi người"),
(41.14,43.52,"Crescent Mall quận 7, Hà Nội có ở Vincom Bà Triệu"),
(43.52,46.46,"mọi người nhanh tay đến thử xem chất phấn có đúng như Darren nói không nha mọi người"),
(46.46,49.28,"phấn talc free, hạt phấn mịn, làm blur lỗ chân lông tốt"),
(49.28,53.14,"kiềm dầu ok, dặm lại không bị bết, không bị mốc mọi người"),
(53.14,56.32,"và cho mình một cái lớp phấn nhẹ mỏng như lụa trên da luôn"),
]
norm=lambda w: re.sub(r'[^\wà-ỹđ]','',w.lower())
out=[]
for (s,e,t),seg in zip(L,full):
  ws=[w for w in t.split()]
  ww=[x for x in seg['w']]
  a=[norm(x) for x in ws]; b=[norm(x['w']) for x in ww]
  tm=[None]*len(ws)
  for blk in difflib.SequenceMatcher(None,a,b).get_matching_blocks():
    for k in range(blk.size): tm[blk.a+k]=(ww[blk.b+k]['s'],ww[blk.b+k]['e'])
  # interpolate missing
  st=seg['w'][0]['s'] if ww else s; en=seg['w'][-1]['e'] if ww else e
  for i in range(len(ws)):
    if tm[i] is None:
      j=i-1
      while j>=0 and tm[j] is None: j-=1
      k=i+1
      while k<len(ws) and tm[k] is None: k+=1
      t0=tm[j][1] if j>=0 else st; t1=tm[k][0] if k<len(ws) else en
      n=k-j-1; d=(t1-t0)/max(n,1); p=i-j-1
      tm[i]=(t0+d*p,t0+d*(p+1))
  out.append({'s':s,'e':e,'t':t,'w':[[w,round(a_,2),round(b_,2)] for w,(a_,b_) in zip(ws,tm)]})
json.dump(out,open('/root/ai-master/src/phan/lines.json','w'),ensure_ascii=False,indent=0)
for o in out: print(' '.join(f"{w}@{a}" for w,a,b in o['w']))
