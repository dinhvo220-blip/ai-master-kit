# Rabanne 1 Million Black – phụ đề theo cụm (lời đã sửa) + timestamp từ tr.json (Whisper medium)
import json, sys
tr = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/root/rb/tr.json'))
out = sys.argv[2] if len(sys.argv) > 2 else 'src/rabanne/subs.json'
# (số token whisper, lời hiển thị; *từ khóa* = màu vàng)
P = [
 [(7,'*1 Million* đã có phiên bản *Black*'),(10,'và lần này mọi thứ trở nên táo bạo hơn'),(7,'chào mừng mọi người đã đến'),(5,'với vũ trụ *1 Million*')],
 [(7,'Hôm nay hãy cùng mình khám phá'),(5,'phiên bản mới nhất của'),(4,'*Rabanne 1 Million Black*'),(6,'một diện mạo hoàn toàn mới')],
 [(6,'Phiên bản này sẽ mang đến'),(7,'một tổ hợp hương đầy tương phản'),(6,'như là *dứa nướng* tươi mọng'),(4,'*Vanilla Overdose* ngọt béo'),(8,'và một xíu trầm ấm của *gỗ mun*')],
 [(7,'Nhưng mà điều làm nên sức hút'),(5,'của em này không chỉ'),(6,'nằm ở mùi hương không đâu'),(9,'mà còn ở tinh thần mà nó đại diện')],
 [(7,'Đó là một hình ảnh chàng trai'),(4,'tự tin, táo bạo'),(6,'và có một chút bí ẩn'),(3,'một chút ngông'),(9,'làm cho chàng trai đó trở nên nổi bật')],
 [(4,'Và tất nhiên rồi,'),(7,'khi đến với *Rabanne* trong dịp này'),(6,'các bạn còn có cơ hội'),(7,'tận hưởng những *ưu đãi đặc biệt*'),(5,'dành riêng cho khách hàng')],
 [(4,'Đừng quên ghé quầy'),(6,'để được tư vấn chi tiết'),(8,'và nhận những quyền lợi hấp dẫn nha')],
 [(6,'Và còn có cả hoạt động'),(4,'*check-in* tại quầy'),(4,'có thể nhận ngay'),(5,'một *vial* nước hoa'),(5,'và bánh *cookie 1 Million*'),(4,'hoàn toàn *miễn phí*')],
 [(6,'liên tục trong suốt *tháng 12*'),(4,'vào mỗi cuối tuần'),(6,'từ *thứ 6* đến *Chủ nhật*'),(4,'với *2 khung giờ*'),(7,'và số lượng có giới hạn nha')],
 [(8,'Ok, và xin mời các bạn ghé thăm'),(3,'*Rabanne Crescent Mall Q7*'),(8,'*check-in*, khám phá mùi hương mới nè'),(7,'và cùng tận hưởng những khoảnh khắc'),(4,'thật là đặc biệt')],
 [(7,'Hẹn gặp mọi người ở đây nha!')],
]
subs = []
for seg, ph in zip(tr, P):
    w = seg['w']; i = 0
    assert sum(n for n, _ in ph) == len(w), (seg['t'], len(w))
    for n, t in ph:
        subs.append({'s': w[i][0], 'e': w[i+n-1][1], 't': t}); i += n
for a, b in zip(subs, subs[1:]):
    a['e'] = min(max(a['e'] + 0.25, a['e']), b['s'])
subs[-1]['e'] += 0.6
json.dump(subs, open(out, 'w'), ensure_ascii=False, indent=0)
print(len(subs), 'subs')
