# Burberry Beauty makeup về Takashimaya (05/12/2026) – phụ đề theo cụm (lời đã sửa) + timestamp Whisper medium (full.json)
import json, sys
tr = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/root/xmas/full.json'))
out = sys.argv[2] if len(sys.argv) > 2 else 'src/bbmk/subs.json'
P = [
 [(5,'*Burberry Beauty* đã có son'),(8,'và *makeup* rồi nha mọi người ơi'),(7,'Darren đang ở *Burberry Takashimaya*'),(4,'thì đợt này')],
 [(7,'*Burberry* về cả *makeup*'),(6,'*nước hoa* và quầy này'),(10,'cũng là một quầy mới luôn mọi người')],
 [(6,'Sẽ có luôn cả *cushion*'),(4,'*kem nền*, *kem lót*')],
 [(6,'Nói chung là hầu như'),(6,'*makeup* sẽ có đủ hết'),(6,'và Darren sẽ quay sương sương'),(5,'vài món trong BST')],
 [(6,'Darren sẽ test chi tiết'),(6,'từng món cho mọi người nha')],
 [(7,'Nhớ *follow* Darren nha'),(4,'như cây son này'),(4,'có *đầu bông mút*')],
 [(6,'Mọi người thấy rất là *xinh*'),(6,'và lần test thử lên môi'),(3,'thì màu son'),(7,'cũng rất là *mướt* luôn'),(4,'và *tự nhiên* nữa')],
 [(5,'Đặc biệt là đánh lên môi'),(3,'là *mềm môi*')],
 [(5,'Ngoài *kem nền*'),(3,'*kem lót*, *son*'),(4,'thì còn có cả'),(5,'những *bảng phấn mắt*'),(6,'*tông hồng* rất là xinh'),(6,'như thế này nè mọi người')],
 [(4,'Đây là *tester*'),(6,'tại cửa hàng nha'),(5,'hiện tại đang có sẵn'),(4,'những màu ở đây'),(5,'để mọi người *test*')],
 [(5,'Còn có cả *phấn bột*'),(3,'*che khuyết điểm*')],
 [(10,'Nói chung rất là nhiều *makeup* luôn')],
 [(4,'Và *lần đầu tiên*'),(6,'*Burberry* về *Việt Nam*'),(4,'và có *makeup*'),(7,'rất là nhiều như thế này luôn')],
 [(5,'Hiện tại mọi người'),(7,'đang hứng thú món nào ở *Burberry*'),(3,'để lại *comment*'),(6,'để Darren test ở clip sau'),(5,'cho mọi người xem nha')],
 [(6,'Hẹn gặp mọi người'),(4,'ở *Burberry Takashimaya* nha')],
]
subs = []
for seg, ph in zip(tr, P):
    w = seg['w']; i = 0
    assert sum(n for n, _ in ph) == len(w), (seg['t'], len(w), sum(n for n, _ in ph))
    for n, t in ph:
        subs.append({'s': w[i]['s'], 'e': w[i+n-1]['e'], 't': t}); i += n
for a, b in zip(subs, subs[1:]):
    a['e'] = min(a['e'] + 0.25, b['s'])
subs[-1]['e'] += 0.4
json.dump(subs, open(out, 'w'), ensure_ascii=False, indent=0)
print(len(subs), 'subs')
