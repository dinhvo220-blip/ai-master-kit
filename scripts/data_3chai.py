# Review 3 chai (Penhaligon's The Cut / Acqua di Parma Mandorlo di Sicilia / Burberry Hero EDP) – 19/12/2026
# Dynamic Text Overlay: Pop-up mở đầu -> Word-by-word phụ đề -> Highlight Swipe từ khóa; PiP thu nhỏ clip + ảnh chính hãng.
import json, re, difflib
W = '/root/w/'
OUT = '/home/claude/ai-master-kit/remotion/src/dto/data.json'
S = json.load(open(W + 'segs.json'))
TX = [
 "3 chai nước hoa Darren vừa sở hữu được mọi người ơi, bây giờ cái kệ nước hoa nó chật kín luôn rồi.",
 "Đầu tiên chúng ta sẽ có Penhaligon's The Cut, một em thuộc nhóm hương thơm thảo mộc tươi mát mọi người.",
 "Và em này được lấy cảm hứng từ nghệ thuật may đo, mọi người có thể thấy là cái kim nè, và cái máy may ở đây nữa nè.",
 "Và em này Darren cực kỳ thích luôn mọi người ơi, một nốt hương tươi mát, lịch lãm, kiểu quý ông, rất là dễ dùng hàng ngày luôn.",
 "Và em này sẽ có cái nốt hương là bạc hà, húng quế và tuyết tùng.",
 "Và câu chuyện này cũng rất là hay, một cái nốt hương miêu tả là một cái nhà may đo ở Anh Quốc.",
 "Một cái mùi vải mới, một cái mùi bàn là, một cái mùi hơi của cái bàn là hơi nước mọi người.",
 "Thì cái hương của em này á, nó sẽ cho chúng ta một cái cảm giác là fresh, nhưng mà không bị mờ nhạt.",
 "Mọi người thì lúc đầu mọi người nhìn cái bình xịt mọi người tưởng của nữ đúng không?",
 "Nhưng mà thật ra cái này, cái này là của nam, hoặc là unisex, nữ dùng vẫn ok.",
 "Tuy nhiên cái nơ này là thắt kiểu cái nơ của mấy người mặc suit á, sẽ có một cái nơ.",
 "Tiếp theo chúng ta sẽ có em Acqua di Parma Mandorlo.",
 "Mọi người, một nốt hương hơi béo béo nhẹ.",
 "Cái nốt hương này hay lắm nha, nó sẽ ngọt, hơi bùi bùi một xíu và nó sẽ hơi ngọt ngọt một xíu của hạnh nhân.",
 "Và em này sẽ thích hợp dùng cho xuân hè, kiểu cảm giác se se se lạnh dùng em này rất là phù hợp luôn.",
 "Và em này tới 150ml luôn mọi người ơi.",
 "Và Darren cũng có cái body lotion nhưng mà khác mùi.",
 "Và cũng có luôn, Darren cũng có luôn cả cái em diffuser gần hết rồi nè mọi người.",
 "Nói chung là trong những cái nốt hương của nhà em này rất là dễ dùng,",
 "nếu mọi người chưa thử thì có cơ hội mọi người thử thử nha.",
 "Và tiếp đến là cái brand gần đây mà Darren làm clip rất là nhiều, đó là Burberry.",
 "Cái này là Burberry mọi người ơi, cuối cùng Darren cũng có em đó, em này là Burberry Hero Eau de Parfum.",
 "Thì cái nốt hương của em này cũng rất là dễ dùng.",
 "Và em này là một cái nốt hương gỗ cay nồng ấm.",
 "Tuy nhiên thì mọi người nghe nồng rồi đừng sợ nha,",
 "tại vì theo cảm nhận của Darren thì nó sẽ có nhựa thơm.",
 "Vì thế nó sẽ hơi gỗ, 3 loại gỗ tuyết tùng",
 "và một xíu nhựa thơm, nó sẽ hơi ngọt ngọt.",
 "Gỗ gỗ nhẹ, nó không bị nồng, không bị gắt đâu.",
 "Em này cũng sử dụng phù hợp cho thời tiết se se lạnh,",
 "đi văn phòng cũng rất là ok.",
 "Mọi người chỉ xịt ít ít em này thôi, còn khi nào mọi người đi trời lạnh hoặc đi Đà Lạt,",
 "trong dịp cuối năm này mọi người xịt nhiều em đó rất là ok, rất là dễ dùng.",
 "Ok và tóm lại mọi người một xíu nha, thì đó là 3 chai đúng không?",
 "3 chai đúng không? 3 chai mới sở hữu, 3 chai rất là vui, 3 chai đó là 3 chai Darren rất là thích.",
 "Và sắp tới Darren sẽ lên nhiều video về chương trình khuyến mãi,",
 "tại vì gần đây Darren ít lên chương trình khuyến mãi cho mọi người đúng không?",
 "Sắp tới đây mọi người cùng xem chương trình khuyến mãi của các store là cái gì nha.",
 "Ok, cảm ơn mọi người đã xem hết video.",
]
assert len(TX) == len(S), (len(TX), len(S))
norm = lambda s: re.sub(r'[^\wÀ-ỹ%]', '', s.lower())
# chặn chồng thời gian giữa các đoạn (đoạn ghép từ 2 lần chạy Whisper)
for i in range(len(S) - 1):
    if S[i]['e'] > S[i + 1]['s']: S[i]['e'] = S[i + 1]['s']
words = []
for i, seg in enumerate(S):
    rec = [(w['s'], w['e'], norm(w['w'])) for w in seg['w'] if w['s'] < seg['e'] - 0.02]
    st, en = seg['s'], seg['e']
    toks = TX[i].split(); nt = [norm(t) for t in toks]
    sm = difflib.SequenceMatcher(a=nt, b=[r[2] for r in rec], autojunk=False)
    tm = [None] * len(toks)
    for bl in sm.get_matching_blocks():
        for j in range(bl.size): tm[bl.a + j] = [rec[bl.b + j][0], min(rec[bl.b + j][1], en)]
    L = [max(1, len(t)) for t in toks]; res = list(tm)
    idx = [j for j, x in enumerate(tm) if x]
    bounds = [(-1, st)] + [(j, tm[j][0]) for j in idx] + [(len(toks), en)]
    for (ja, ta), (jb, tb) in zip(bounds[:-1], bounds[1:]):
        gap = list(range(ja + 1, jb))
        if not gap: continue
        t0 = res[ja][1] if ja >= 0 else ta; t1 = tb
        if t1 <= t0 + 0.1 * len(gap): t1 = t0 + 0.18 * len(gap)
        tot = sum(L[g] for g in gap); c = t0
        for g in gap:
            d = (t1 - t0) * L[g] / tot; res[g] = [c, c + d]; c += d
    for j in range(1, len(res)):
        if res[j][0] < res[j - 1][0]: res[j][0] = res[j - 1][0]
        if res[j][1] < res[j][0] + 0.06: res[j][1] = res[j][0] + 0.06
    words.append([[round(x[0], 3), round(x[1], 3), t] for x, t in zip(res, toks)])

# ---------- Highlight Swipe: cụm từ khóa (~20%) ----------
SEC = [(0, 4.4, 'gold'), (4.4, 44.5, 'cut'), (44.5, 75.3, 'adp'), (75.3, 106.3, 'hero'), (106.3, 200, 'gold')]
KEYS = ["3 chai", "chật kín", "The Cut", "thảo mộc", "may đo", "lịch lãm", "quý ông", "bạc hà", "húng quế", "tuyết tùng",
        "Anh Quốc", "vải mới", "bàn là", "fresh", "của nữ", "unisex", "suit", "Mandorlo", "béo béo", "bùi bùi", "hạnh nhân",
        "xuân hè", "150ml", "body lotion", "diffuser", "dễ dùng", "Burberry.", "Hero Eau de Parfum", "gỗ cay nồng ấm", "đừng sợ",
        "nhựa thơm", "3 loại gỗ", "không bị gắt", "se se lạnh", "văn phòng", "Đà Lạt", "cuối năm", "khuyến mãi", "các store"]
KN = [[norm(x) for x in k.split()] for k in KEYS]
flat = [(s, e, t) for seg in words for (s, e, t) in seg]
key = [0] * len(flat)
used = set()
for k in KN:
    n = len(k)
    for i in range(len(flat) - n + 1):
        if [norm(flat[i + j][2]) for j in range(n)] == k:
            # "dễ dùng", "khuyến mãi" chỉ nhấn lần đầu
            if ' '.join(k) in ('dễ dùng', 'khuyến mãi') and ' '.join(k) in used: continue
            used.add(' '.join(k))
            for j in range(n): key[i + j] = 1
# ---------- chia phụ đề word-by-word: 1 dòng, ≤ 28 ký tự, ngắt theo mệnh đề, không tách từ ghép ----------
PAIRS = set("mọi người|nước hoa|sở hữu|chật kín|nốt hương|thảo mộc|tươi mát|may đo|nghệ thuật|cảm hứng|cực kỳ|lịch lãm|quý ông|dễ dùng|hàng ngày|bạc hà|húng quế|tuyết tùng|câu chuyện|miêu tả|anh quốc|vải mới|bàn là|hơi nước|cảm giác|mờ nhạt|lúc đầu|bình xịt|đúng không|thật ra|tuy nhiên|tiếp theo|chúng ta|béo béo|bùi bùi|một xíu|ngọt ngọt|hạnh nhân|thích hợp|xuân hè|se se|phù hợp|body lotion|gần hết|nói chung|cơ hội|thử thử|tiếp đến|gần đây|cuối cùng|cay nồng|nồng ấm|đừng sợ|cảm nhận|nhựa thơm|loại gỗ|gỗ tuyết|thời tiết|văn phòng|ít ít|trời lạnh|đà lạt|cuối năm|tóm lại|sắp tới|chương trình|khuyến mãi|cảm ơn|xem hết|hết video|rất là|em này|the cut|di parma|eau de|de parfum|hero eau|burberry hero|acqua di|3 chai|3 loại|gỗ cay|không bị|kiểu quý|xịt nhiều".split('|'))
def chop(ids):
    txt = lambda c: ' '.join(flat[i][2] for i in c)
    if len(txt(ids)) <= 28 or len(ids) < 4: return [ids]
    best = None; tot = len(txt(ids))
    for j in range(2, len(ids) - 1):
        a, b = ids[:j], ids[j:]
        pen = abs(len(txt(a)) - len(txt(b))) / tot * 10
        pr = norm(flat[ids[j - 1]][2]) + ' ' + norm(flat[ids[j]][2])
        if pr in PAIRS: pen += 12
        if key[ids[j - 1]] and key[ids[j]]: pen += 12
        if norm(flat[ids[j]][2]) in ('và', 'mà', 'thì', 'nhưng', 'của', 'cho', 'là', 'nó', 'một', 'hoặc', 'còn', 'trong', 'tại', 'nếu', 'kiểu', 'rất'): pen -= 2
        if best is None or pen < best[0]: best = (pen, j)
    j = best[1]
    return chop(ids[:j]) + chop(ids[j:])
subs = []
gi = 0
for seg in words:
    cl = []
    for (s, e, t) in seg:
        cl.append(gi); gi += 1
        if re.search(r'[,.:?!]$', t): subs.append(cl); cl = []
    if cl: subs.append(cl)
m = []
for c in subs:
    if m and len(c) <= 2 and len(' '.join(flat[i][2] for i in m[-1] + c)) <= 30: m[-1] = m[-1] + c
    else: m.append(c)
subs = [x for c in m for x in chop(c)]
mm = []
for c in subs:
    d = flat[c[-1]][1] - flat[c[0]][0]
    if mm and d < 0.35 and len(' '.join(flat[i][2] for i in mm[-1] + c)) <= 32: mm[-1] = mm[-1] + c
    else: mm.append(c)
subs = mm
def sec(t):
    for a, b, n in SEC:
        if a <= t < b: return n
    return 'gold'
SUBS = []
for c in subs:
    SUBS.append({'s': flat[c[0]][0], 'e': flat[c[-1]][1], 'sec': sec(flat[c[0]][0]),
                 'w': [{'t': flat[i][2], 's': flat[i][0], 'k': key[i]} for i in c]})
for i in range(len(SUBS) - 1):
    gap = SUBS[i + 1]['s'] - SUBS[i]['e']
    SUBS[i]['e'] = SUBS[i + 1]['s'] if gap < 0.7 else SUBS[i]['e'] + 0.35
SUBS[-1]['e'] += 0.6

# ---------- Pop-up headline (~10%) & PiP ----------
HEAD = [
 {'s': 0.05, 'e': 4.35, 'kind': 'hook', 'small': 'Darren vừa sở hữu', 'big': '3 CHAI MỚI', 'tail': 'kệ nước hoa chật kín luôn rồi'},
 {'s': 4.45, 'e': 7.95, 'kind': 'sec', 'num': '01', 'brand': "PENHALIGON'S", 'name': 'The Cut', 'sec': 'cut'},
 {'s': 116.3, 'e': 121.2, 'kind': 'cta', 'small': 'sắp tới trên kênh', 'big': 'KHUYẾN MÃI', 'tail': '@darrenbeauty01'},
]
PIP = [
 {'s': 8.3, 'e': 12.2, 'img': 'cut_story.jpg', 'fit': 'cover', 'sec': 'cut', 'kicker': 'Cảm hứng', 'title': 'Nghệ thuật may đo', 'chips': ['Kéo', 'Kim chỉ', 'Savile Row']},
 {'s': 19.5, 'e': 22.6, 'img': 'cut_bottle.jpg', 'fit': 'contain', 'sec': 'cut', 'kicker': 'Nốt hương', 'title': 'The Cut', 'chips': ['Bạc hà', 'Húng quế', 'Tuyết tùng'], 'chipAt': [19.95, 20.95, 21.55]},
 {'s': 44.55, 'e': 48.4, 'img': 'adp_bottle.jpg', 'fit': 'contain', 'sec': 'adp', 'num': '02', 'kicker': 'Acqua di Parma', 'title': 'Mandorlo di Sicilia', 'chips': ['Blu Mediterraneo']},
 {'s': 75.4, 'e': 79.9, 'img': 'hero_bottle.jpg', 'fit': 'contain', 'sec': 'hero', 'num': '03', 'kicker': 'Burberry', 'title': 'Hero', 'chips': ['Eau de Parfum']},
 {'s': 88.0, 'e': 92.6, 'img': 'hero_bottle.jpg', 'fit': 'contain', 'sec': 'hero', 'kicker': 'Nốt hương', 'title': 'Gỗ cay ấm', 'chips': ['3 loại gỗ tuyết tùng', 'Nhựa thơm', 'Ngọt nhẹ'], 'chipAt': [88.6, 90.5, 92.0]},
 {'s': 106.35, 'e': 112.4, 'img': 'trio', 'fit': 'trio', 'sec': 'gold', 'kicker': 'Tóm lại', 'title': '3 chai Darren mê', 'chips': ['The Cut', 'Mandorlo', 'Hero']},
]
# phụ đề bị ẩn khi headline hiện (1 thông điệp chính)
FPS = 30
dur = 122.8
SFX = []
for h in HEAD: SFX.append({'t': h['s'], 'f': 'pop_soft' if h['kind'] != 'hook' else 'hit_soft', 'v': -12})
for h in HEAD:
    if h['kind'] == 'hook': SFX.append({'t': h['s'] + 0.35, 'f': 'sparkle_long', 'v': -20})
for p in PIP:
    SFX.append({'t': p['s'] - 0.1, 'f': 'whoosh_soft', 'v': -14}); SFX.append({'t': p['e'] - 0.25, 'f': 'whoosh_soft', 'v': -18})
    SFX.append({'t': p['s'] + 0.35, 'f': 'ding_luxury' if p.get('num') or p['img'] == 'trio' else 'pop_soft', 'v': -18})
    for t in p.get('chipAt', []): SFX.append({'t': t, 'f': 'tick', 'v': -20})
# tick nhỏ cho highlight swipe (chỉ đầu cụm từ khóa, cách nhau ≥1.5 s)
last = -9
for sb in SUBS:
    for i, w in enumerate(sb['w']):
        if w['k'] and (i == 0 or not sb['w'][i - 1]['k']) and w['s'] - last > 1.5:
            SFX.append({'t': w['s'], 'f': 'swish', 'v': -24}); last = w['s']
json.dump({'frames': int(round(dur * FPS)), 'subs': SUBS, 'heads': HEAD, 'pips': PIP, 'sfx': SFX}, open(OUT, 'w'), ensure_ascii=False)
nk = sum(w['k'] for s in SUBS for w in s['w']); nw = sum(len(s['w']) for s in SUBS)
print('subs', len(SUBS), 'key words', nk, '/', nw, 'max len', max(len(' '.join(w['t'] for w in s['w'])) for s in SUBS))
for s in SUBS[:12]: print(round(s['s'], 2), round(s['e'], 2), ' '.join(('*' if w['k'] else '') + w['t'] for w in s['w']))
