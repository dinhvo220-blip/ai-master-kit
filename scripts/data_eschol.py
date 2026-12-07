# escentials Holiday pop-up – My Top Xmas Scent (07/12/2026): phụ đề theo cụm + timestamp Whisper medium (full.json)
import json, sys
tr = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/root/esc/full.json'))
out = sys.argv[2] if len(sys.argv) > 2 else 'src/eschol/subs.json'
P = [
 [(7,'Cùng theo chân Darren đến với'),(4,'pop-up của *escentials*'),(10,'cùng nhiều *quà tặng* & hoạt động thú vị'),(6,'trong mùa lễ hội này nha')],
 [(8,'Lần đầu tiên luôn nha mọi người ơi'),(8,'*escentials* gom *3 nhà hương niche*'),(9,'về chung một pop-up mùa lễ hội')],
 [(6,'Đầu tiên là *Acqua di Parma*'),(9,'mang trọn *tinh thần sống kiểu Ý*'),(4,'thanh lịch, tinh tế')],
 [(7,'Bộ sưu tập *Holiday* năm nay'),(11,'có *set quà*, *nến thơm* & *tinh dầu khuếch tán*')],
 [(7,'*Hộp quà* cũng rất rực rỡ'),(11,'rất hợp cho mùa lễ hội nha')],
 [(7,'Tiếp theo là *Portrait of a Lady*'),(2,'của *Frédéric Malle*'),(5,'mùi hương *nhân vật chính*'),(5,'trong *bữa tiệc Giáng Sinh*'),(7,'với *hoa hồng đỏ* quyện *hoắc hương*')],
 [(5,'cùng *trầm* và *gỗ*'),(7,'mùi này cực kỳ *quyến rũ* nha')],
 [(7,'Cuối cùng là *Amouage Guidance*'),(10,'mình gọi vui là *mùi Noel đóng chai*')],
 [(8,'Mở ra là *quả lê ngọt*'),(4,'với *hạt phỉ* ấm')],
 [(7,'Sau đó là *trầm hương* và *vanilla*'),(7,'càng về sau càng ngọt, càng ấm')],
 [(11,'*Amouage* thì lưu hương khỏi phải bàn'),(8,'đi *tiệc tối* là cực kỳ hợp')],
 [(10,'Ghé pop-up dịp này còn có'),(8,'rất nhiều *quà tặng* luôn')],
 [(7,'Từ *15 – 24/12*'),(9,'*check-in* nhận ngay *quả châu Giáng Sinh*'),(10,'kèm *ảnh in cá nhân* siêu xinh')],
 [(8,'Từ *15 – 20/12*'),(11,'hoá đơn từ *6 triệu* tặng *cây thông mini*')],
 [(8,'Và từ *25 – 27/12*'),(12,'được *vẽ custom* riêng cho chai nước hoa')],
 [(11,'Nhanh tay ghé ngay pop-up *escentials*'),(7,'tại *tầng trệt Takashimaya*'),(8,'từ giờ đến *10/1/2027*')],
 [(9,'Thử hết các mùi hương *escentials*'),(6,'cùng rất nhiều *quà*')],
 [(9,'Còn bạn, mùi nào là *Xmas scent* của bạn?'),(7,'*Comment* cho Darren biết nha')],
]
assert len(P) == len(tr)
subs = []
for seg, ph in zip(tr, P):
    w = seg['w']; i = 0
    assert sum(n for n, _ in ph) == len(w), (seg['t'], len(w), sum(n for n, _ in ph))
    for n, t in ph:
        subs.append({'s': w[i]['s'], 'e': w[i+n-1]['e'], 't': t}); i += n
for a, b in zip(subs, subs[1:]):
    a['e'] = min(a['e'] + 0.3, b['s'])
subs[-1]['e'] += 0.4
json.dump(subs, open(out, 'w'), ensure_ascii=False, indent=0)
print(len(subs), 'subs')
