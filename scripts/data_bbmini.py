# Burberry mini size (28/12/2026): phụ đề viết tay (*từ khóa*), mốc giây trên base đã cắt -> remotion/src/bbmini/data.json
import json
P=[(4.40,5.78,"Đầu tiên chúng ta sẽ có"),
(9.62,10.4,"Chai này và chai lớn"),(10.4,11.24,"cũng rất là giống nhau"),(11.24,11.95,"mọi người, *y chang* luôn"),
(12.0,12.5,"Và em này là"),(12.5,13.5,"*quà tặng không bán*"),(13.5,13.9,"nha mọi người"),(13.92,14.55,"Tiếp đến chúng ta sẽ có"),
(17.7,18.42,"Chai cũng rất là xinh"),(18.42,19.08,"đúng không mọi người?"),(19.08,20.28,"Bé bé xinh xinh đây nè"),
(20.3,21.72,"Và em này cũng rất là giống"),(21.72,23.25,"với cái *chai lớn* luôn"),
(23.28,24.18,"Chai lớn như thế nào"),(24.18,25.6,"thì *chai mini* y chang vậy luôn"),
(25.62,26.6,"Và khi mọi người mua"),(26.6,27.18,"thì mọi người được tặng"),(27.18,28.05,"*chai mini* như thế này nè"),
(28.08,28.8,"Tiếp tới chúng ta sẽ có"),
(32.34,33.18,"Và ở đây Darren có luôn"),(33.18,34.75,"cả cái phiên bản đây nè"),(34.78,35.6,"*hai phiên bản*"),
(35.64,36.75,"Rất là xinh mọi người ơi"),(36.75,38.0,"mấy chai mini *cực kỳ xinh* luôn"),
(38.1,39.36,"Tiếp theo đó chúng ta sẽ có"),(39.36,40.4,"*chai nam* nè mọi người ơi"),(40.42,41.0,"một bạn"),
(45.62,46.8,"Cái chai cũng giống như"),(46.8,48.2,"*chai lớn* đó mọi người"),
(48.3,49.6,"Bạn này cái logo, cái chữ"),(49.6,50.55,"nó sẽ *đen*"),(50.58,52.1,"gần như là *ẩn vào chai* luôn"),
(52.15,52.94,"Và hiện tại thì"),(52.94,53.86,"tùy *chương trình hóa đơn*"),(53.86,54.66,"mà các bạn sẽ được tặng"),
(54.66,55.3,"những cái *mini size*"),(55.3,55.94,"rất là dễ thương"),(55.94,56.8,"như thế này nè mọi người"),
(56.84,57.8,"Mọi người cứ *inbox Darren*"),(57.8,58.75,"để Darren gửi *contact BA*"),(58.75,59.54,"tư vấn cho mọi người"),
(59.54,60.2,"về những chương trình"),(60.2,61.15,"được tặng như thế này nha"),
(66.92,67.58,"Và *duy nhất*"),(67.58,68.75,"*Burberry Takashimaya*"),(68.75,69.9,"mới có *makeup* thôi nha"),
(70.2,70.88,"Ok, cảm ơn mọi người"),(70.88,71.6,"đã xem hết video")]
subs=[]
for a,b,t in P:
    w=[];k=0
    for x in t.split():
        if x[0]=='*':k=1
        w.append(dict(t=x.replace('*',''),k=k))
        if x.rstrip(',.?').endswith('*'):k=0
    sp=(b-a)*0.82; L=sum(len(x['t'])+2 for x in w); c=0
    for x in w: x['s']=round(a+sp*c/L,3); c+=len(x['t'])+2
    subs.append(dict(s=a,e=b,w=w))
cuts=[round(x*30) for x in (4.404,9.61,11.96,13.91,28.06,35.62,38.02,38.72,52.12)]
json.dump(dict(frames=2149,cuts=cuts,subs=subs),open(__file__.replace('scripts/data_bbmini.py','remotion/src/bbmini/data.json'),'w'),ensure_ascii=False)
