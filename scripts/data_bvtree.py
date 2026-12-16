# Bvlgari Takashimaya – trang trí cây thông Noel (16/12/2026): phụ đề viết tay theo timestamp Whisper medium
import json
S = [
(0.00,1.10,'Hello, xin chào mọi người!'),(1.12,2.12,'Hôm nay cùng *Darren*'),
(2.14,3.26,'đến *Bvlgari Takashimaya*'),(3.28,4.80,'trang trí *cây thông Noel* nha'),
(8.50,10.60,'Ngoài các chương trình quà tặng'),(10.62,12.56,'thì từ ngày *17 đến 20/12*'),
(12.58,13.90,'với hoá đơn *4 triệu*'),(13.92,15.98,'còn nhận thêm *1 cây thông Noel*'),
(16.02,17.58,'Đặc biệt, khách hàng còn được'),(17.60,18.42,'*tự tay thiết kế*'),
(18.44,20.10,'cây thông *của chính mình*'),
(20.52,21.68,'Và mọi người ơi'),(21.70,22.82,'số lượng *cây thông Noel*'),
(22.84,24.18,'của cửa hàng *có giới hạn*'),(24.20,25.74,'Nên các bạn hãy *nhanh chân*'),
(25.76,27.14,'đến *Bvlgari Takashimaya*'),(27.16,29.40,'mua sắm để *nhận quà* nha!'),
]
for a,b,t in S: assert len(t.replace('*',''))<=34, t
json.dump([{'s':a,'e':b,'t':t} for a,b,t in S],open('/home/claude/ai-master-kit/remotion/src/bvtree/subs.json','w'),ensure_ascii=False,indent=0)
print(len(S))
