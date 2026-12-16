# Cây thông tươi Giáng Sinh – quà tặng nhiều quầy (16/12/2026): phụ đề viết tay theo timestamp Whisper medium
import json
S = [
(0.00,1.22,'Cùng Darren đi nhận'),(1.24,2.60,'*cây thông tươi* mùa Giáng Sinh'),
(2.64,4.80,'Đây là *quà tặng*, không bán nha'),
(4.90,6.24,'Các quầy có tặng cây thông'),(6.26,7.70,'Darren để ở *cuối clip* nha'),
(7.86,9.34,'Đầu tiên là *Gucci Beauty*'),(9.36,10.68,'giảm *15%* toàn bộ'),
(10.70,12.58,'hoá đơn sau giảm *trên 4 triệu*'),(12.60,14.50,'tặng *1 cây thông tươi* rất xinh'),
(15.16,17.10,'Mua *nước hoa 50ml*'),(17.12,18.40,'bốc thăm trúng *1 cây son*'),
(18.44,19.66,'Mua *nước hoa 100ml*'),(19.68,21.50,'trúng *1 chai nước hoa* bất kỳ'),
(21.60,23.90,'Cứ tham gia là *trúng* nha'),(23.98,25.70,'Không có hên xui gì hết'),
(25.76,27.70,'Còn chần chừ gì nữa mọi người ơi'),
(27.76,29.02,'*Gucci Crescent Mall Q.7*'),(29.04,31.60,'còn rất nhiều *cây thông* đợi rinh về'),
(32.20,33.22,'Tiếp theo là'),(33.26,34.66,'*Burberry* và *Chloé*'),
(34.70,35.78,'cũng tặng *cây thông mini*'),(35.80,36.92,'cho hoá đơn *4 triệu*'),
(36.94,38.50,'Ngoài ra còn tặng'),(38.52,40.40,'*quà mini size* nữa nha'),
(40.52,42.10,'Dịp này quá là rộn ràng luôn'),
(42.18,43.26,'Đây là *cây thông tươi* nha'),(43.28,45.10,'Nhắc lại: *cây thông tươi* đó'),
(45.18,47.50,'còn rất nhiều cây đang chờ mọi người'),
(47.66,49.24,'Chương trình tặng cây thông tươi'),(49.26,52.30,'từ *hôm nay* đến *20/12*'),
(52.38,53.26,'Tại các cửa hàng sau'),(53.28,55.10,'thứ nhất: *Generic Takashimaya*'),
(55.18,56.56,'thứ hai: *Burberry Takashimaya*'),(56.60,58.48,'thứ ba: các quầy Darren vừa nói'),
(58.50,60.70,'ở *Crescent Mall Q.7*'),(60.76,62.90,'và *Aeon Tân Phú* nữa nè'),
(63.14,64.60,'Rất nhiều cửa hàng luôn'),(64.62,66.18,'ai ở gần thì ghé nha'),
(66.20,67.86,'mua hàng được *ưu đãi giảm giá*'),(67.92,69.80,'còn được thêm *cây thông tươi*'),
(69.82,71.30,'tuyệt vời đúng không?'),
(71.46,73.06,'Cảm ơn mọi người đã xem hết video'),(73.08,74.62,'nhớ follow *Darren* để cập nhật'),
(74.64,76.50,'thêm nhiều chương trình tại store'),(76.66,79.30,'đặc biệt là *quà tặng có giới hạn*'),
(79.36,80.76,'để mọi người kịp mua sắm'),(80.78,82.90,'và nhận *quà tặng* thật ý nghĩa'),
(83.32,84.70,'Cảm ơn mọi người đã xem!'),
]
for a,b,t in S: assert len(t.replace('*',''))<=36, t
json.dump([{'s':a,'e':b,'t':t} for a,b,t in S],open('/home/claude/ai-master-kit/remotion/src/thong/subs.json','w'),ensure_ascii=False,indent=0)
print(len(S))
