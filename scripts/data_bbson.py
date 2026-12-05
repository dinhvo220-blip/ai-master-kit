# Burberry son Satin + mã màu (05/12/2026) – phụ đề theo cụm (lời đã sửa) + timestamp Whisper medium trên base đã cắt (fullb.json)
import json, sys
tr = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/root/lip/fullb.json'))
out = sys.argv[2] if len(sys.argv) > 2 else 'src/bbson/subs.json'
P = [
 [(5,'Hello, xin chào mọi người'),(6,'Darren đang ở *Burberry Takashimaya*'),(4,'và hiện tại *Burberry*'),(9,'đã có *makeup* rồi nha mọi người ơi')],
 [(8,'Trên tay Darren đang cầm'),(5,'một cây *son* nè')],
 [(8,'Hiện tại *son* đang có chương trình'),(6,'giảm *10%* nha mọi người')],
 [(6,'Tất cả *makeup* luôn'),(5,'chứ không riêng son nữa'),(8,'tất cả *makeup* giảm *10%*')],
 [(10,'Ở đây Darren có dòng *Brit Shine*')],
 [(8,'Dòng này là dòng *bán lì*')],
 [(4,'vừa *lên màu*'),(10,'vừa đủ *che khuyết điểm môi* nè')],
 [(8,'Ở đây Darren có một màu'),(7,'cũng rất là *xinh* nè mọi người')],
 [(3,'Vừa *căng bóng*'),(10,'vừa làm môi *shine* hơn'),(4,'cũng nhiều *dưỡng* hơn')],
 [(11,'*Packaging* của em này cũng rất xinh nha')],
 [(10,'Mỗi dòng sẽ có *packaging* khác nhau')],
 [(10,'Tiếp theo Darren sẽ *test* cho mọi người')],
 [(11,'Ở đây có vài màu mà mọi người'),(5,'có thể tham khảo thử')],
 [(10,'Rất là *xinh* luôn, mọi người thấy không?')],
 [(10,'Darren test lên tay, vân tay rất nhiều')],
 [(9,'nhưng mọi người thấy *chất son* này')],
 [(5,'Tiếp đến là một màu')],
 [(12,'Mọi người thấy chất nó *mướt* nè')],
 [(10,'Màu *hồng baby* đầu tiên là *634*')],
 [(5,'Tiếp đến là màu *626*')],
 [(7,'Màu này rất là *xinh*')],
 [(10,'Nếu mọi người *tông Tây* hơn một xíu'),(7,'có thể chọn màu này'),(4,'màu *93*')],
 [(5,'số *93* nha mọi người')],
 [(6,'Ok, Darren hy vọng'),(9,'mọi người sớm thấy clip này'),(8,'để ra ngay *Takashimaya*'),(11,'test *makeup Burberry* nha mọi người')],
 [(11,'Đặc biệt cuối tuần *Thứ 7 & Chủ nhật*'),(7,'tức là ngày *5* và *6*'),(4,'sẽ có *Personal Color*')],
 [(3,'nghĩa là'),(13,'cho mọi người test *màu sắc cá nhân*'),(11,'để chọn *makeup* ok hơn nha')],
 [(15,'và chọn *màu tóc*, *quần áo* cũng ok hơn')],
 [(8,'Hẹn gặp mọi người ở *Burberry* nha')],
]
assert len(P) == len(tr), (len(P), len(tr))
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
