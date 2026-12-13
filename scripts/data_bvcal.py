# Bvlgari Eau Parfumée Calendar 2027 (13/12/2026) – phụ đề viết tay theo mốc Whisper (medium + small từng khúc)
# Mỗi dòng: (bắt đầu, kết thúc, lời đã sửa chính tả). Từ khoá bọc *...* (màu nhấn). Tự tách cụm ≤ MAX ký tự.
import json, re
MAX = 30
L = [
 (0.10, 3.78, 'Set *Calendar 2027* của *Bvlgari*|@1.95 vừa về, cùng Darren *unboxing* nha'),
 (3.78, 7.54, 'Set calendar này vẫn là những|@5.65 *hoa văn vàng ánh kim* đặc trưng'),
 (7.54, 10.52, 'Và lần này là màu *xanh pastel*|@9.45 rất xinh mọi người ơi'),
 (10.52, 13.36, 'Và những hoa văn|@11.70 rất đặc trưng của *nước Ý* luôn'),
 (13.36, 15.46, 'Set này chỉ có *7 ngày* thôi nha'),
 (15.46, 17.14, 'Từ ngày *25* đến ngày *31*'),
 (17.14, 20.64, 'Để đảm bảo *bí mật*|@18.60 đảm bảo bất ngờ cho mọi người'),
 (20.64, 22.10, 'Darren cùng mọi người *đoán* nha'),
 (22.10, 24.40, 'Darren sẽ không mở ra|@23.30 coi bên trong có gì'),
 (24.40, 26.66, 'Mà cùng mọi người|@25.30 *đoán xem* trong đó là gì'),
 (26.66, 28.58, 'Đầu tiên chúng ta có *ngày 25*'),
 (28.58, 29.95, 'Đây, *25* đây mọi người ơi'),
 (29.95, 33.56, 'Mọi người đoán xem *25*|@31.40 trong một cái box như thế này|@32.20 sẽ là gì?'),
 (34.40, 36.80, 'Tiếp đến chúng ta có *ngày 26*'),
 (36.80, 38.95, '26 giống như một cái *ngăn kéo*'),
 (38.95, 40.08, 'một cái *ngăn kéo bí mật*'),
 (41.92, 45.08, 'Tiếp đến là *ngày 27*|@43.60 27 *to hơn* đây'),
 (45.08, 47.00, '27 không biết là cái gì ha'),
 (47.00, 49.64, 'Mọi người đoán xem|@48.25 để lại *comment* cho Darren biết'),
 (49.64, 51.30, 'Tiếp đến là *ngày 28*'),
 (51.30, 53.96, '28 cũng là một cái *ống dài*|@53.00 mọi người ơi'),
 (55.20, 58.58, 'Set calendar lần này|@56.55 Darren thấy *rất vui* luôn'),
 (58.58, 61.88, 'Và tiếp đến là *ngày 29*'),
 (61.88, 66.28, '29 giống như một cái *cổng*|@64.40 rất đặc trưng của *nước Ý* luôn'),
 (69.00, 71.24, 'Rồi, mình tới *ngày 30* nha'),
 (72.36, 74.54, '30 đây, Darren thấy *to lắm*'),
 (75.42, 77.62, 'Mọi người đoán xem|@76.40 *30* sẽ là cái gì?'),
 (78.04, 80.76, 'Ui, ngày *31* còn *to hơn*|@79.30 cả ngày 30 nữa'),
 (80.76, 82.46, 'Đây là ngày 30'),
 (82.46, 85.86, 'Đây là *ngày 31* mọi người|@84.00 Darren đoán là một|@84.80 *chai nước hoa full size* đó'),
 (86.72, 90.76, 'Cái box này ngoài mua|@88.90 để *khui, chung vui*'),
 (90.76, 93.74, 'mọi người có thể mua để *tặng*|@92.00 Darren thấy cũng rất phù hợp'),
 (93.74, 96.34, 'Nó giống như một|@94.70 *box quà bí mật* vậy đó'),
 (96.34, 98.26, 'Kết thúc năm cũ|@97.10 bước sang *năm mới* rồi'),
 (98.26, 103.02, 'Hãy chào đón *năm mới*|@99.40 bằng những điều *bất ngờ*, vui vẻ|@101.10 với set calendar như thế này'),
 (103.02, 107.00, 'Ngoài việc mua được|@104.60 món *siêu hiếm* như set này'),
 (107.00, 111.95, 'mọi người còn được *tặng quà kèm*|@108.30 một là *sữa tắm full size*|@109.80 hai là *body lotion full size*'),
 (111.95, 113.45, 'tùy theo list của cửa hàng nha'),
 (113.50, 116.05, 'Nhanh tay nha|@114.40 Darren chỉ sợ *hết set* này thôi'),
 (116.05, 119.55, 'Còn quà tặng thì vẫn còn|@117.60 cho mọi người *1 trong 2* cái này'),
 (119.70, 122.30, 'Ngoài ra còn chương trình|@120.70 *khuyến mãi* của *Takashimaya*'),
 (122.40, 125.40, 'Mua kịp *hôm nay*|@123.90 được *giảm thêm 10%* nữa'),
 (125.45, 127.50, 'Nếu không kịp ra store'),
 (127.50, 130.55, 'mọi người *liên hệ Darren*|@128.70 Darren gửi contact cho mọi người'),
 (130.60, 132.50, 'Cảm ơn đã *xem hết video* nha!'),
]
def plain(t): return t.replace('*', '')
def split(t):
    if len(plain(t)) <= MAX: return [t]
    w = t.split(' '); best = None
    for i in range(1, len(w)):
        a, b = ' '.join(w[:i]), ' '.join(w[i:])
        if a.count('*') % 2: continue  # không tách giữa cụm nhấn
        sc = max(len(plain(a)), len(plain(b)))
        if re.search(r'[,:]$', plain(a)): sc -= 6  # ưu tiên ngắt sau dấu phẩy
        if best is None or sc < best[0]: best = (sc, a, b)
    return split(best[1]) + split(best[2])
out = []
for s, e, t in L:
    parts = t.split('|'); times = [s]; texts = [parts[0]]
    for q in parts[1:]:
        m = re.match(r'@([\d.]+) (.*)', q); times.append(float(m.group(1))); texts.append(m.group(2))
    times.append(e)
    for i, tx in enumerate(texts):
        out.append({'s': round(times[i], 2), 'e': round(times[i + 1], 2), 't': tx.strip()})
json.dump(out, open('/home/claude/ai-master-kit/remotion/src/bvcal/subs.json', 'w'), ensure_ascii=False, indent=0)
for o in out: print(o['s'], o['e'], len(plain(o['t'])), o['t'])
