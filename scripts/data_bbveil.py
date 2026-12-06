# Burberry Brit Matte Lip Veil (06/12/2026) – phụ đề viết tay theo mốc nguồn (clip, giây) -> ánh xạ qua pieces.json sang base đã cắt
import json, sys
P = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/w/pieces.json'))
out = sys.argv[2] if len(sys.argv) > 2 else 'remotion/src/bbveil/subs.json'

def m(c, t, end=False):
    best = None
    for p in P:
        if p['c'] != c: continue
        a, b = p['a'], p['a'] + p['d']
        if a - 1e-3 <= t <= b + 1e-3: return p['t'] + (t - a)
        if not end and t < a and (best is None or a < best[0]): best = (a, p['t'])
        if end and t > b and (best is None or b > best[0]): best = (b, p['t'] + p['d'])
    return best[1] if best else None

L = [
 (1, 0.3, 1.1, 'Trên tay Darren là'), (1, 3.32, 5.66, '*3 tông* son lì của *Burberry*'), (1, 5.66, 7.44, 'mà Darren nghĩ mọi người sẽ thích'), (1, 7.44, 8.36, 'và rất là *dễ tặng*'),
 (1, 8.36, 9.42, 'Mọi người hãy *lưu clip* này lại đi'), (1, 9.44, 10.9, 'biết đâu một ngày mọi người sẽ cần'),
 (1, 10.9, 12.74, 'Và đặc biệt của cây son này'), (1, 12.74, 13.64, 'là chất *son lì*'), (1, 13.7, 15.0, 'tuy nhiên thì ở trên'), (1, 15.0, 16.7, 'một *dạng lỏng* như thế này nè'),
 (1, 16.94, 18.94, 'Và cái dạng lì này'), (1, 18.94, 20.86, 'không làm *khô môi* và *rít môi* đâu'), (1, 20.94, 22.24, 'đặc biệt *đầu bông* cũng khá thú vị'), (1, 22.34, 23.5, 'Darren *test* cho mọi người xem'),
 (1, 27.61, 29.59, 'Mọi người cảm nhận trên video thôi'), (1, 29.69, 31.45, 'mọi người sẽ thấy được'), (1, 31.45, 32.6, 'chất son này'), (1, 32.6, 34.23, 'sẽ *mềm* và *mướt*'),
 (1, 34.23, 35.51, 'Và nó *mỏng* nữa'), (1, 35.55, 36.97, 'nó là *dạng lì* nha mọi người'), (1, 36.97, 39.07, 'Cái tên của em này nó là'), (1, 40.41, 41.9, '*Brit Matte Lip Veil*'),
 (2, 3.9, 6.3, 'Và màu Darren đang quẹt'), (2, 6.3, 8.5, 'cho mọi người xem đó là màu'), (2, 8.58, 10.95, '*Peony 620*'),
 (2, 11.0, 12.0, 'Màu này rất là *xinh* mọi người'), (2, 12.08, 13.37, 'một màu *hồng hồng*'), (2, 13.72, 14.95, 'pha một xíu *ánh cam* thôi'), (2, 15.12, 16.3, 'nhưng mà lên màu rất là xinh'), (2, 16.52, 17.5, 'Chất *lì* nha mọi người'),
 (2, 18.32, 20.2, 'Chất lì nhưng lần đầu Darren thấy'), (2, 20.2, 22.3, 'có *đầu bông* trên son dạng này nè'),
 (3, 1.86, 3.27, '*Russet 93*'), (3, 3.63, 7.55, 'một màu *cam*, tông cam'), (3, 9.19, 10.85, 'đỏ đỏ cam cam'), (3, 10.85, 12.95, 'màu này mọi người có thấy *quen* không?'),
 (3, 13.67, 15.07, 'Lên cũng rất là *xinh* mọi người'), (3, 15.17, 16.93, 'chất của em này mỗi khi mọi người'), (3, 16.93, 19.05, 'chấm lên rất là *dễ tán*'), (3, 19.05, 20.5, 'và chất *mỏng* nha'),
 (3, 33.3, 35.6, 'Tiếp đến là màu Darren rất thích'), (3, 35.9, 37.4, '*British Rose 601*'), (3, 37.85, 38.68, 'Mọi người không nhớ tên'),
 (4, 0.0, 2.38, 'thì có thể *đọc mã* nha'), (4, 2.38, 4.14, 'Màu này lên môi của nam'), (4, 4.14, 5.1, 'rất là *tự nhiên*'), (4, 5.1, 7.16, 'đặc biệt có thể làm *lớp nền* nữa'), (4, 7.16, 9.48, '*mix* được tất cả các màu khác luôn'),
 (4, 9.48, 11.52, 'Với chất của em này mọi người sẽ thấy'), (4, 12.24, 13.4, '*dạng kem lì*'), (4, 13.56, 15.36, 'một xíu nữa sẽ *set* lên môi'), (4, 15.36, 16.9, 'và chất cũng rất *mỏng mướt*'),
 (4, 16.9, 19.38, 'Đây là *3 màu* Darren thấy rất dễ dùng'), (4, 19.5, 20.44, '*dễ tặng* và *dễ đánh*'), (4, 20.44, 22.28, 'Đặc biệt màu ở giữa'), (4, 22.28, 24.64, 'có thể *mix* được bất kỳ màu nào'),
 (4, 24.64, 26.06, 'Và đầu bông của em này'), (4, 26.06, 27.72, 'cũng khá *đặc biệt* đúng không mọi người'),
 (7, 3.16, 5.2, 'Darren tổng hợp *3 màu* cho dễ nhớ nè'), (7, 5.36, 7.8, 'Đầu tiên là *British Rose 601*'), (7, 8.08, 10.85, 'Thứ hai là *93 Russet*'), (7, 11.02, 13.45, 'và *620 Peony*'), (7, 13.7, 14.4, 'rất dễ thương'),
 (4, 32.11, 33.81, 'Hiện tại *Burberry Beauty*'), (4, 33.81, 35.23, 'đã về rất nhiều *makeup* rồi'), (4, 35.23, 38.25, 'Có mặt ở store *Takashimaya* nha'),
 (4, 38.25, 39.89, 'Store duy nhất ở *Takashimaya*'), (4, 39.89, 41.03, 'có *Burberry makeup*'), (4, 41.03, 42.73, 'Còn rất nhiều chất son khác nữa'), (4, 42.73, 44.39, 'mà Darren chưa kịp test'), (4, 44.39, 46.27, 'Darren sẽ lên nhiều *test* tiếp theo ha'),
 (8, 0.48, 1.74, 'Hiện tại đang có chương trình'), (8, 1.74, 3.9, '*giảm 10%* đến hết tháng này'), (8, 3.9, 4.56, 'nha mọi người ơi'), (8, 4.62, 6.0, '*nhanh tay* rinh ngay nha'),
 (4, 46.32, 46.91, 'Hẹn gặp mọi người ở'), (4, 46.91, 48.7, '*Burberry Beauty Takashimaya*'),
]
subs = []
for c, a, b, t in L:
    s, e = m(c, a), m(c, b, True)
    if s is None or e is None or e - s < 0.2: print('skip', c, a, b, t); continue
    subs.append({'s': round(s, 3), 'e': round(e, 3), 't': t})
subs.sort(key=lambda x: x['s'])
for x, y in zip(subs, subs[1:]):
    x['e'] = min(x['e'] + 0.25, y['s'])
json.dump(subs, open(out, 'w'), ensure_ascii=False, indent=0)
cuts = [round(p['t'], 3) for p in P[1:]]
json.dump(cuts, open(out.replace('subs.json', 'cuts.json'), 'w'))
print(len(subs), 'subs', len(cuts), 'cuts')
