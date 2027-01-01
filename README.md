# AI MASTER kit – talking-head motion (mẫu Burberry 3 dòng v4, 18/11/2026)

Lấy kit: `git clone --depth 1 https://github.com/dinhvo220-blip/ai-master-kit ~/ai-master-kit`
Thư mục làm việc: `mkdir -p /root/bb/sfx && cp sfx/*.wav /root/bb/sfx/ && ln -sfn ~/ai-master-kit/remotion /root/ai-master && mkdir -p /root/ai-master/out`
Sau mỗi video có sửa code: commit + push lại kho này.

## Cài (≈3 phút)
pip install --break-system-packages -q faster-whisper rembg onnxruntime opencv-python-headless "av>=11,<16" "click>=8.4.2,<9"
cd ~/ai-master-kit/remotion && npm i -q   # remotion@4, @remotion/noise, react 18, fonts woff2 đã có sẵn
Model tách nền: rembg tự tải u2net_human_seg (~176MB) vào ~/.rembg/models

## Luồng (đường dẫn trong script đang trỏ /root/bb, /root/ai-master – sửa biến đầu file)
1. Trích audio mỗi clip -> a{i}.wav (16k mono). `chunks.py`: tách đoạn theo năng lượng (store ồn: ngưỡng -24 dB, 50 ms) + medium transcribe từng đoạn -> chọn take.
2. `build2.py`: danh sách K=(clip,start,end,"lời đã sửa chính tả"); snap điểm cắt vào chỗ năng lượng thấp nhất ±80 ms; xuất seg 1080x1920@30 + ghép base_v.mp4/base_a.wav (độ dài audio khớp số frame).
3. `align.py`: timestamp từng từ (medium theo từng seg, ghép difflib với lời đã sửa; seg hỏng -> dùng timestamp clip gốc).
4. `matte.py` (u2net_human_seg qua onnxruntime, 540x960, ~0.5 s/frame, CHẠY NỀN ngay sau bước 2) -> `person.py` (webm VP9 alpha 1080x1920, làm sạch vệt nền sáng trên đỉnh tóc).
5. `data.py`: beat plan (titles sau người, floats 2 bên, pills, strike, pins, timeline, receipt, endcard, replace-bg iris ngắn, sfx) -> remotion/src/data.json.
6. `stills.sh 60 300 ...` duyệt bố cục (khung đỏ = vùng an toàn) -> gửi Darren duyệt.
7. Nháp: `npx remotion render ... --scale=0.5`; Bản cuối: `--concurrency=2 --muted --crf=18 --x264-preset=veryfast` (~20 phút/110 s).
8. `mix.py` (voice + sfx) -> loudnorm -14 LUFS -> mux.

## SFX v2 (21/11/2026)
- 39 file trong `sfx/` (9 bản v1 + 30 bản v2 stereo, tự tổng hợp – không bản quyền). Xem `sfx/CATALOG.md` để chọn SFX theo tình huống + mức âm lượng.
- Tạo lại: `python3 scripts/sfx2.py /root/bb/sfx`. Brand luxury: ưu tiên whoosh_soft, ding_luxury, sparkle_long, glass_clink, hit_soft.

## Bổ sung (Gucci Beauty Black Friday, 19/11/2026)
- Main.tsx: palette lấy từ data.palette (mặc định tông Gucci kem/xanh rêu/đỏ/vàng); Pins.label, Timeline a/b + dark, Receipt label/gift/giftHi/stamp, EndCard brand/sub/items đều lấy từ data – đổi brand không cần sửa code. Bản Burberry gốc: src/Main.burberry.tsx.
- data_gucci.py: beat plan mẫu Gucci (1 clip dài, chia shot giả tại các câu để có zoom-cut). Clip 1 file: dùng a0.wav, K0.json (cut0 trong data_gucci theo chunks).
- m30.py: nội suy masks15.u8 -> masks30.u8 (cần trước person.py/data.py).
- sheet.py: ghép ảnh still thành lưới 4 cột có khung vùng an toàn: `python3 sheet.py out.jpg 30 170 ...`
- Cận cảnh (đầu chiếm >50% khung): đặt thẻ/pill/timeline y≈1200–1230, ẩn phụ đề khi có thẻ lớn, tiêu đề sau người ≤150px; chữ nào bị tóc che quá nửa thì chuyển thành bigs (lớp trước) ở y≈300.

## Video kể chuyện không người nói (Burberry Beauty 170 năm, 21/11/2026)
- Style học từ kênh "Thế giới xa xỉ": nền tối 1 màu, kicker chữ thưa + tiêu đề serif vàng in hoa (mask-slide), ảnh khung vàng có góc, huy hiệu năm, nhãn mộc đỏ, chip nốt hương, phụ đề karaoke nhỏ ở đáy, nhãn chương "I · KHỞI NGUỒN" góc trái.
- Code: `remotion/src/story/Story.tsx` + `index.ts` (entry riêng: `npx remotion render src/story/index.ts BurberryStory ...`). Dữ liệu: `scripts/data_story_burberry.py` (đọc lời ở /home/claude/tts/lines2.py, wav từng câu), trộn: `scripts/mix_story.py` (nhạc pad+piano tự tổng hợp, duck dưới giọng).
- Giọng đọc AI: `pip install vieneu` (VieNeu-TTS v3 Turbo, chạy CPU/ONNX, đọc được tên tiếng Anh). Lỗi onnxruntime "External data path escapes model directory" → thay symlink trong ~/.cache/huggingface/hub/*/snapshots bằng file thật. Giọng dùng: "Thục Đoan" (nữ, miền Nam, kể chuyện). Piper vi_VN đọc sai nhiều, không dùng.
- Ảnh chính hãng: shell không vào được burberry.com → mở trang bằng trình duyệt trong app Claude, liệt kê ảnh assets.burberry.com bằng JS, hiển thị từng ảnh full khung (viewport 1200x1500) rồi chụp màn hình (file lưu ở /tmp/claude-tool-results, ~800px). Không commit ảnh/giọng.
- Gradient chữ (background-clip:text) cắt mất dấu tiếng Việt in hoa → thêm paddingTop 0.34em + marginTop -0.3em cho chính phần tử chữ.
- v2 (21/11): Playfair Display rớt dấu chồng tiếng Việt (MUỐN→MUÔN, hỏi trông như sắc) → tiêu đề dùng Noto Serif Display (wght variable, file trong public/fonts). Phụ đề ngắt tay theo cụm nghĩa (SPLIT trong data script), không tách từ ghép. Giọng: clone giọng Darren bằng VieNeu `ref_audio` (đoạn 5–8 s sạch từ clip cũ của Darren), `scripts/gen_clone.py` sinh lại tối đa 4 lần/câu, chọn bản Whisper chép khớp nhất. Không dùng "áo mưa" (tiếng lóng) – gọi là trench coat.
- Clip 2 (makeup, 21/11): `scripts/data_story_makeup.py` + entry `src/story/index_mk.ts` (Story nhận prop d). Không giọng: thời lượng câu ước lượng 3.7 tiếng/giây, xuất kịch bản có mốc giây cho Darren tự lồng tiếng; `mix_story.py ... novoice` (nhạc không duck, loudnorm -20 LUFS để chừa chỗ giọng). Ảnh sản phẩm: dùng preset `?$BBY_V3_SL_1$&wid=1500&hei=1500`; ảnh chụp màn hình trình duyệt chỉ lấy ~533 px CSS góc trên-trái khi viewport 800x800 → phóng ảnh 533*z và căn giữa để lấy vùng sản phẩm.

## Style "Modern Clean" – Black Friday 4 brand (23/11/2026)
- Code: `remotion/src/modern/Modern.tsx` + `index.ts`/`Root.tsx` (comp `BFMulti`, data `src/modern/bf_multi.json`, không commit). Dữ liệu: `scripts/data_bf_multi.py`; lời đã sửa + căn từ: `scripts/align_bf_multi.py` (dựa trên full.json của Whisper medium chạy cả clip, vad_filter).
- Clip đã được Darren cắt sẵn trong CapCut → không cắt lại; base = clip chuẩn hóa `src_n.mp4`. Điểm cắt thật dò bằng chênh lệch khung (54x96 gray, >6× median).
- Chữ sans Be Vietnam Pro (thêm 300/400/700), đen/trắng, kính mờ (backdrop blur). Mỗi brand mở bằng ảnh quầy Darren gửi (public/img, whip vào + zoom-through ra, shine sweep); hook = cover chữ full màn + montage 4 ảnh. Phụ đề: từ đang nói nằm trong ô trắng chữ đen. Note quà chạy suốt clip ở đáy vùng an toàn (y 1478), sáng lên khi nói "theo list".
- **KHÔNG CHỮ ĐÈ MẶT (Darren 23/11):** `face.py` (Haar, mỗi 3 frame) → hộp mặt, đối chiếu head track từ matte. Chip xét theo cửa sổ 3 s: đụng mặt → đổi bên/dời xuống, không được thì bỏ. Thẻ info đụng mặt → cover full màn (nền mờ). Tiêu đề sau người bị đầu che >8% (percentile 75) → cover full màn 1.7–2.2 s.
- Darren xác nhận: Chloé "Signature, Nomade" + dòng Atelier des Fleurs (ghi đủ tên, không viết ADF trơn); Bvlgari Man Rain Essence, Omnia, Allegra Baciami; son Gucci −20% "còn 9 trăm mấy" (9xx.000đ).
- v2 (Darren 23/11): cover full màn quá nhiều làm mất hình Darren → chỉ giữ cover ảnh quầy + hook 1.45 s. Thẻ/tiêu đề đụng mặt → **băng chữ chạy** (Ticker, kính mờ, 1–2 dòng chạy ngược chiều, mở bằng wipe) ở trên đầu (y≈252) hoặc trên ngực ngay trên phụ đề; tiêu đề sau người trùng giờ với băng chữ thì dời giờ/bỏ. Chữ hoa tiếng Việt bị cắt dấu khi overflow hidden → paddingTop 0.36em + marginTop âm.
- SFX v3 (`scripts/sfx3.py`): boom_reveal (hút ngược + sub boom, mở ảnh quầy), drumroll_crash + tada_short (bốc thăm), price_slam (giá giảm), pluck_1..4 xoay vòng cho nhãn, swish_ticker, jingle (holiday), bubble_seq; tick rất nhỏ (-25 dB) ở từ khóa phụ đề để có nhịp.

## Style "Bvlgari Holiday 2026" – gift set (23/11/2026)
- Code: `remotion/src/bvlgari/Bv.tsx` (comp `BvGift`, entry `src/bvlgari/index.ts`), dữ liệu `scripts/data_bvlgari_gift.py`, lời `scripts/align_bvlgari_gift.py`.
- Họa tiết theo bao bì nước hoa Bvlgari Holiday 2026: bầu trời sao + pháo hoa vàng, sao 8 cánh, lưới Pantheon. Chuyển cảnh: SkyWipe (màn trời sao xanh đêm quét chéo + pháo hoa + tên chương, giữ ~1 s), StarWipe (sao 8 cánh vàng phóng to rồi mở cảnh mới qua lỗ hình sao), MeshWipe (ô Pantheon lật). Chữ: Noto Serif Display vàng gradient + Be Vietnam Pro; xanh navy #0E1936 / vàng #D9B76C.
- Clip quay cận (mặt chiếm gần hết khung) → không tách nền, không tiêu đề sau người; head track lấy từ Haar (lọc hộp mặt sai: w lệch >30% median, tâm lệch >0.45w). Thẻ sản phẩm đặt thấp sát phụ đề (subTop 1360), hiện ~3.4 s rồi thu thành tag nhỏ ở mép.
- B-roll Darren gửi (lia quầy 3.3 s) làm hook, playbackRate 0.67. Đoạn không lời khoe hộp quà: SFX `musicbox` (hộp nhạc) + sao nhấp nháy.
- SFX thêm trong sfx3.py: firework, musicbox. Render 162 s phải chia ≤1400 frame/lần (timeout lệnh 10 phút).
- Darren xác nhận: Man Rain Essence, Man Wood Essence (cả đoạn 00:21–00:36), Pour Homme, Eau Parfumée Thé Blanc/Thé Vert, Omnia Crystalline EDT (hand cream + chai mini), Omnia Crystalline EDP (hoa nhài, gỗ đàn hương), Omnia Amethyste.

## Video kể chuyện tông sáng – Chloé Eau de Parfum "Vì sao luôn có một chiếc nơ" (24/11/2026)
- Code: `remotion/src/chloe/Chloe.tsx` + `index.ts` (comp `ChloeStory`). Dữ liệu: `scripts/data_story_chloe.py` (đọc `lines_chloe.py`, wav từng câu ở /home/claude/chloe/tts/vseg). Trộn: `scripts/mix_story.py remotion/src/chloe sfx out.wav` rồi loudnorm -14.
- Duyệt still nhanh 1 lần bundle: `node stills_chloe.mjs 100 250 ...` (scale 0.5). Render: `render_chloe.sh` (2 nửa ≤1230 frame, chạy nền).
- Giọng: VieNeu preset **"Thục Đoan"** (nữ, miền Nam, kể chuyện) – `scripts/gen_preset_chloe.py` (tối đa 5 lần/câu, Whisper chấm). Tên riêng viết lại cho TTS: Chloé → "Clô-ê", Gaby Aghion → "Ga-bi A-ghi-ông", Paris → "Pa-ri", năm 1952 → "một nghìn chín trăm năm mươi hai" (đọc "một chín năm hai" Whisper nghe thành "19 năm 2"). Whisper small nghe giọng Nam "chai" thành "trai" – không phải lỗi.
- Ảnh chloe.com: viewport trình duyệt 900x1200 → mở ảnh `dw/image/v2/...jpeg?sw=2000&sfrm=png&q=95` (sw tối đa ~2000, 3600 báo 400), crop phóng to bằng JS (`width:900*s; left:-x0*s`) rồi chụp màn hình (file 800x1066 trong /tmp/claude-tool-results). Ảnh lịch sử: /en-us/maison/history.html (Maison_History_1952 = Gaby Aghion). Áo nơ: tìm "lavallière blouse".
- Ảnh sản phẩm nền trắng trên nền kem: KHÔNG dùng mix-blend multiply trong khối có opacity/filter (bị cô lập, vẫn ra ô trắng) → nhân màu nền trước bằng PIL (`*_m.jpg`) + mask-image radial làm mờ mép.
- Shotcraft đã dùng: text-as-mask (chữ "Chloé" serif chứa ảnh áo bằng background-clip:text thay vì SVG mask – SVG mask không dùng được webfont), light-leak-burn (dọc, tông đào/hồng) cho chuyển cảnh mùi hương, sheen sweep, halation. Chuyển chương: dải ruy băng satin quét chéo. Cảnh mùi hương vẽ bằng code: cửa sổ Paris mở + tia nắng + sương, cánh hoa hồng rơi, lụa gợn sóng chiều tối.

## Talking-head tông Chloé nhẹ nhàng – "Vì sao luôn có một chiếc nơ" (25/11/2026)
- Code: `remotion/src/chloe/ChloeTalk.tsx` + `index_talk.ts` (comp `ChloeTalk`; dùng lại `Mood`, `loadSerif`, `C` export từ Chloe.tsx). Dữ liệu: `scripts/data_chloe_talk.py` (lời đã sửa + căn từ: `scripts/align_chloe_talk.py` trên full.json của `transcribe_full.py`, medium, 1 luồng CPU để chạy song song matte).
- Cắt im lặng bằng trim/concat (src 50.55–52.20); matte chạy trên clip GỐC (masks15), `person_chloe_talk.py` ánh xạ frame đã cắt → frame gốc khi tạo webm alpha. Model: rembg tự tải về /root/.rembg/models/u2net_human_seg/.
- Nền thay sau lưng bằng iris mềm (mask radial-gradient từ đầu x640,y760): cuộn phim tư liệu sepia (2 dải chéo chạy ngược chiều, ảnh lịch sử chloe.com) khi nói nguồn gốc/lịch sử; lụa bay (SVG 4 lớp vải gradient + sheen) khi nói áo sơ mi lụa; sáng Paris rộng (trời, nắng, mái nhà, sương); tiệm hoa (cánh hoa rơi); tối Paris (lụa gợn amber).
- Ảnh chèn: KHÔNG phủ full màn ảnh 3:4 (cover cắt mặt người mẫu dưới tiêu đề) → thẻ khung kem 690x920 trên nền kem, tiêu đề serif ở dải trên, ≤2.6 s. Không chèn khi Darren đang tự cầm chai cận (đoạn nếp gấp/nơ) – chỉ thêm thẻ tiêu đề kính mờ góc phải.
- Phụ đề trên áo sơ mi trắng: chữ trắng KHÔNG đọc được → hộp kính mờ kem, chữ mực nâu Be Vietnam Pro 600, từ khóa serif nghiêng màu hồng đất. Ngắt cụm: mệnh đề theo dấu câu, mệnh đề >6 từ tách ở từ nối, phạt tách từ ghép (danh sách PAIRS).
- Màu: brightness 1.04, contrast .95, saturate .93, sepia .06 cho cả video và người; quầng sáng kem góc trên trái + vignette nhẹ. Zoom theo câu 1.0/1.045/1.02 ease 20 frame.
- Darren xác nhận: "Ở đây có bạn nào biết…", dòng Chloé Signature, Chloé Crescent Mall quận 7.
- v2 (Darren 25/11): tách nền u2net_human_seg làm MẤT chai nước hoa trên tay + mép thô → chỉ trong các cửa sổ có nền thay/chữ sau người: chạy `isnet-general-use` (1024, ~1.5 s/frame, frame chẵn, `scripts/isnet_windows.py`), hợp với human_seg trong vùng nở 91px quanh người, guided filter (opencv-contrib ximgproc, r=5, eps=2e-3), siết alpha (g-0.22)/0.6, bỏ mảnh nhỏ <6000px (`scripts/person_v2_chloe_talk.py`). Giữ được chai, tóc nét.
- Bỏ nền lụa → thay bằng tiêu đề chữ sau người. Bỏ nền vẽ cửa sổ/hoa hồng/tối → bố cục **khung bo góc** theo mẫu Darren gửi: video thu 0.95, dịch (-6, 452), clip inset(1050 60 24 60 round 60) ở nửa dưới, lớp người (matte) cắt phía trên khung → đầu nhô ra khỏi khung; ảnh thật Paris (Unsplash, chụp qua trình duyệt) khung dọc 330x440 phía trên, lần lượt trượt phải→trái; chữ viết tay Dancing Script 700 (có tiếng Việt, @fontsource/dancing-script) gradient hồng đất, xoay -4°, lộ dần trái→phải; dòng chữ nhỏ sans nghiêng xen kẽ đậm/nhạt hiện theo lời. Phụ đề hạ 70px khi ở bố cục khung.
- Unsplash: trang tìm kiếm có màn kiểm tra trình duyệt (chờ vài giây); ảnh lấy bằng `images.unsplash.com/<id>?w=..&h=..&fit=crop`, viewport 675x1200 → chụp 800x1421.

## Gucci Beauty đứng nói "Hà Nội cũng giảm 20%" – kiểu chữ mới (25/11/2026)
- Code: `remotion/src/gucci/GucciTalk.tsx` + `index.ts`; dữ liệu `scripts/data_gucci_talk.py`, lời `scripts/align_gucci_talk.py`, phụ đề dùng chung `scripts/subs_util.py` (make_subs).
- Kiểu chữ học từ mẫu Darren gửi (kênh talking head): serif nghiêng THÂN HẸP = Noto Serif Display wdth-italic (@fontsource-variable, `fontVariationSettings "'wdth' 62.5"`), gradient xanh rêu Gucci đổ mờ ở chân chữ, quầng sáng trắng (drop-shadow 10px + 32px), hiện bằng nhòe tan (blur 18→0, giãn chữ), ẩn bằng nhòe ngang + bóng mờ lệch. Chữ nhỏ Be Vietnam Pro 300/400 viết thường, tracking âm. Số (−20%, 505, ngày) vàng đậm #7E5718→#B98A3E (vàng nhạt không đọc được trên nền hồng). Tất cả tiêu đề đặt SAU người ở dải trên.
- Phụ đề không hộp: chữ xanh rêu 600 38px + quầng trắng, từ khóa serif hẹp nghiêng vàng.
- Tốc độ: matte u2net 1.07 s/mask → clip 127 s mất ~35 phút nếu 15 fps. Đã đổi: phần sau chạy 7.5 fps (bước 4 frame, masksB) + guided filter theo ảnh gốc vẫn giữ mép nét. KHÔNG render Remotion song song với matte/person (Chrome crash "Page crashed!" do thiếu RAM).
- Darren xác nhận: son lì = Rouge à Lèvres Mat (Matte) màu 505 Janet Rust (best seller), son dưỡng có màu = Rouge de Beauté Brillant, Gucci Beauty 2 chi nhánh: Crescent Mall Q7 (HCM), Vincom Bà Triệu (Hà Nội); cả 2 có khắc tên.

### Gucci Hà Nội v2 (25/11) – bài học
- Chữ theo mẫu Darren: chồng 3 tầng (sans nhỏ lệch trái, serif nghiêng chữ thường Noto Serif Display màu xanh Gucci + glow trắng, sans nhỏ lệch phải) đặt TRƯỚC người ngang ngực → không còn bị mất chữ.
- Chữ đậm sau đầu chỉ dùng ở vài beat có matte tốt (HÀ NỘI, −20%).
- Matte: mask 15 fps (không dùng 7.5), isnet hợp u2net cho hook, guidedFilter r=7 eps=3e-3 + EMA 0.65/0.35 → tóc mượt.
- Serif tự co: fontSize = min(124, 780/(0.52*số ký tự)) để câu dài không tràn mép.
- Card layout: thêm CardWord lớn để phần trên thẻ không trống.
- Sửa đoạn ngắn: render --frames từng đoạn, cắt phần còn lại bằng select, concat demuxer rồi re-encode với setpts=N/30/TB (concat -c copy làm hỏng timestamp; filter trim nhiều lần trên 1 input bị OOM).

## Bvlgari Le Gemme Tygar – đồ hoạ soạn trước theo kịch bản voice-off (26/11/2026)
- Code: `remotion/src/tygar/Tygar.tsx` (comp `TygarGfx`, entry `src/tygar/index.ts`), duyệt still: `node stills_tygar.mjs 60 150 ...`.
- Style dynamic word reels (skill 6h) + tông mắt hổ: đen #0D0A07 / nâu #2A1A0E / hổ phách #C47A2C / vàng #D9B26A→#F3DDA2. Từ khóa khổng lồ sau đầu đổi theo lời (13tr đếm số → Tygar → Le Gemme → đá quý → mắt hổ → Kerala → Cavallier → bưởi/gừng/hổ phách → ngày & đêm → -20%), thẻ kính mờ, viên đá mắt hổ cabochon có dải sáng chạy, tháp hương, lưới chai sáng dần, timeline 20.11→30.11, màn kết.
- `preview=true` vẽ nền + bóng người giả. Khi có clip: thay PreviewBg/PreviewPerson bằng OffthreadVideo + matte, khớp BEATS theo timestamp lời thật.
## Cover ảnh thật – Bvlgari Le Gemme Tygar (26/11/2026)
- Code: `remotion/src/tygar_cover/Tygar.tsx` + `index.ts`/`Root.tsx` (comp `TygarCover`, 675 frame = 20.5→43.0 s của clip gốc, `public/tygar/seg.mp4` cắt từ clip). Duyệt still: `node stills_tygar_cover.mjs 60 150 ...`. Ghép lại: ffmpeg `overlay` với `setpts=PTS+20.5/TB` lên video gốc + SFX `adelay` (không render lại cả video).
- Ảnh THẬT, không tự tạo: chai Le Gemme từ media.bulgari.com (`image/upload/f_png/<id>.png`, Tygar 1742326, Onekh 1742328, Amunae 1742279, Gyan 1742332, Falkar 1742301, Yasep 1742329, Sahare 1742283) + Wikimedia Commons (Tiger's eye 2.jpg, Tiger's eye quartz 12.jpg, Green Park Spices plantation-WUS07412/07404 – Kerala, Citrus paradisi white bg, ginger root). Shell không vào được 2 trang này → lấy bằng trình duyệt trong app: viewport 675x1200, hiển thị ảnh full khung (JS document.body + img), chụp màn hình scale 1 (file 800x1421 trong /tmp/claude-tool-results; scale <1 thì file lưu cũng bị nhỏ). Commons API trong trình duyệt: `/w/api.php?action=query&generator=search&gsrnamespace=6&prop=imageinfo&iiurlwidth=330` (chỉ dùng cỡ thumb chuẩn 330/500/1280/3000). Chai trắng nền: trim bằng canvas rồi rembg `isnet-general-use`; quả/gừng cutout bị mờ mép → dùng khung tròn (medallion) ảnh gốc.
- Cảnh: (1) 6 chai Le Gemme trồi lên + quầng sáng nắp đá; (2) nền vân đá mắt hổ + viên đá cutout + TYGAR tracking expand; (3) Kerala rừng gia vị → iris sang dây tiêu; (4) chai Tygar giữa, note hương hiện theo lời: đường vàng vẽ từ chai ra medallion ảnh thật (01 Bưởi, 02 Gừng). Chuyển: iris vào, light leak, whip, dip đen, zoom-through ra.

## Tygar talking-head – chữ cho phần ngoài cover (26/11/2026)
- Code: `remotion/src/tygar_talk/Talk.tsx` (comp `TygarTalk`, 2396 frame) – dùng lại bộ đồ hoạ soạn trước `src/tygar` (BigWord, Glass, Pill, Pyramid, Duo, BottleGrid, Timeline, EndCard) khớp lời thật + phụ đề cụm nghĩa (từ khóa serif nghiêng vàng, nền kính tối mờ). Render `render_tygar_talk.sh` (2 phần, bỏ đoạn cover), ghép `scripts/final_tygar.py` (overlay talkA → cover → talkB + SFX), rồi loudnorm -14.
- Nền tường quầy Bvlgari cam-vàng → chữ vàng chìm: chữ lớn đổi sang nâu espresso + quầng kem; thẻ kính tối rgba(16,11,7,.62).
- Đoạn 0–21 s đầu Darren cao (đỉnh tóc ~y330) → chữ lớn đặt TRƯỚC người, ≤150px, chỉ đè tóc; từ 42 s đầu thấp hơn → chữ sau người (matte u2net 15fps + guided filter, `scripts/person_tygar_talk.py`).
- Whisper medium "ảo" chép lại initial_prompt cho cả đoạn 1.5–18 s → chạy lại không prompt cho đoạn đó. "đã đoàn thấy" = "Darren thấy"; "lông viên hương" = long diên hương; "có điều hồi" = "có deal hời".
- v2 (Darren 26/11): phụ đề PHẢI 1 dòng (cắt cụm ≤ ~30 ký tự, nowrap, cỡ tự co), viền chữ tối thay hộp nền (hộp đổi kích thước gây giật). Chữ lớn: lộ bằng mặt nạ trượt lên + giãn chữ, ra bằng mờ tan 12 frame chồng sang từ sau (không nhảy). Pill trượt + mờ, không scale nảy. KHÔNG chữ đè mặt: Haar (`/root/w/faces.json`) kiểm tra hộp mặt × khung chữ; nửa sau đầu thấp (cằm ~y1265) → thẻ/pill dời xuống y≈1300, phụ đề 1445. Chuyển cảnh cover: hoà tan chéo + zoom + nhòe (bỏ iris tròn, whip, dip đen).

## Chữ đổi mượt + 6 kiểu title mẫu (26/11/2026)
- Code: `remotion/src/titles/Titles.tsx` (comp `TitleMau`, entry `src/titles/index.ts`), duyệt still `node stills_titles.mjs 60 300 ...`. Font mới trong public/fonts: Anton, Great Vibes (đều có tiếng Việt).
- Chữ đổi mượt (SmearWord, học từ mẫu raw.to.reel): vào = vệt nhòe NGANG (SVG feGaussianBlur "x 0") co lại thành chữ, scaleX 1.35→1, 9 frame easeOutExpo; giữa = trôi ngang 14px + phóng 3.5% liên tục (không đứng khựng); ra = giãn scaleX→1.55 + nhòe ngang 90 + mờ, bắt đầu 3 frame TRƯỚC khi từ mới vào. Phụ đề ra trước 4 frame, vào sau 3 frame (không chồng 2 câu đọc được cùng lúc). Cảnh chồng nhau 12 frame.
- 6 kiểu title: (1) serif uốn + chữ tan hạt (feTurbulence + feDisplacementMap) + nhãn sans có gạch mảnh, nền tối ánh tím + grain; (2) chữ khối Anton đỏ phát sáng, chữ trồi từng ký tự + chữ viết tay Dancing Script cam đè chéo, bụi đỏ bay; (3) Great Vibes nhũ vàng (gradient + noise SVG data-URI + vệt sáng quét), lộ bằng mask trái→phải, sao 4 cánh nhấp nháy, nền đỏ rượu; (4) serif kính trong: gradient xanh-tím-trắng + viền 1.5px + glow, vệt sáng chéo 38°, lóe sáng chạy qua; (5) chữ mờ nhòe hạt: sans 900 + nhòe + bóng xanh/hồng lệch + grain 0.35, kéo nét (focus pull); (6) tường chữ lặp xanh cyan, hàng chạy ngược chiều, độ sáng ngẫu nhiên, hàng giữa trắng phát sáng.
- v2 (Darren 26/11): LỖI `background-clip:text` + `WebkitTextStroke`/`filter` trên chữ lớn → Chrome tô tràn cả khung chữ nhật khi render scale 1 (still scale 0.5 KHÔNG thấy lỗi). Chữ cần gradient + viền + glow → vẽ bằng SVG `<text>` (fill=url(#gradient), stroke, filter glow là 1 bản sao blur riêng). Luôn kiểm tra still ở scale 1 trước khi render.

## Học 3 video mẫu raw.to.reel (26/11/2026 tối) – chỉ ghi chú, chưa dựng
- Cụm chữ 2–3 tầng chồng lấn, mỗi từ xuất hiện đúng lúc nói, cả cụm rời đi cùng lúc; trộn font sans 900 / serif đậm / chữ viền / chữ lồng ảnh; chữ sau đầu.
- Vào: bay vào bằng vệt nhòe theo hướng (4–6 frame) hoặc nét dần từ mờ; ra: cả cụm mờ tan + phóng nhẹ, hoặc theo whip-blur của chuyển cảnh.
- Nhấn mạnh: nền xám + mờ, người giữ màu; câu nhẹ: phụ đề 1 từ ở ngực; icon nét vẽ dần quanh người; màn kết khung ảnh lật 3D + tên.
- Mẫu đã dựng: `remotion/src/cluster/Cluster.tsx` (comp `ClusterDemo`, still `node stills_cluster.mjs ...` scale 1). CHỮ KÍNH XUYÊN THẤU (Darren chỉnh: "1st"/"CALGARY" là chữ trong như gương, không phải chữ lồng ảnh): bản sao cảnh (với clip thật = OffthreadVideo cùng nguồn) cắt bằng CSS `clip-path: url(#svgClipPath có <text>)`, filter grayscale(1) invert(0.9) contrast(1.15), lệch/phóng 6% như thấu kính, lớp xanh `mix-blend-mode: color`, vệt sáng screen chạy qua, viền SVG text trắng 1.6px. Nền sáng → chữ xanh đậm, nền tối → chữ xanh sáng; đặt TRƯỚC người để thấy người qua chữ.

## Gucci Beauty "phấn talc free – món không nên thử" (29/11/2026)
- Code: `remotion/src/phan/Phan.tsx` + `index.ts` (comp `Phan`, `PhanSafe` có khung vùng an toàn), still `node stills_phan.mjs ...`, render `render_phan.sh` (2 nửa, chạy nền). Lời đã sửa + căn từ: `scripts/align_phan.py` (lines.json). SFX: `scripts/sfx_phan.py` → mix.py.
- Kết hợp: TƯỜNG CHỮ (title #6) làm nền thay sau người, màu theo brand (nền xanh Gucci, chữ hồng phấn, hàng sáng kem glow hồng), mở/thu bằng iris tròn từ đầu, + mask dọc mờ dần ở y 1080→1420 để tay/cọ/hộp phấn ở dưới giữ nền thật. CHỮ KÍNH XUYÊN THẤU trước người trên áo đen (tint hồng → vàng hồng). Cụm chữ 2–3 tầng theo lời ở ngực, phụ đề 1 dòng sans 700 + từ khóa serif nghiêng vàng, ẩn khi có cụm/kính.
- **Darren 29/11: tường chữ chỉ THOÁNG QUA ~1.2–1.5 s mỗi lần.**
- **Tách nền chuẩn (Darren 29/11: không lem nhem):** `scripts/isn_phan.py` chạy isnet-general-use TỪNG FRAME trong cửa sổ tường chữ (~3.3 s/frame), `scripts/person_phan_isnet.py`: max(isnet ∩ vùng nở 121px quanh u2net, min(u2net, isnet+.25), isnet>.6 ở nửa dưới cho vật cầm tay) → guidedFilter r6 eps1.5e-3 → alpha (g-.3)/.55 mũ 1.3 (siết mép) → bỏ mảnh <8000px → EMA 0.7/0.3 → KHỬ VIỀN SÁNG: thay màu pixel mép bằng màu nội suy từ lõi (blur(im·hard)/blur(hard)). VP9 crf 20 deadline good.
- Cảnh có POSTER NGƯỜI MẪU phía sau (u2net coi là người, dính liền vào đầu) → không đặt nền thay ở cảnh đó; dò cắt cảnh bằng chênh khung 54x96 trước khi chọn cửa sổ.
- Lỗi: flex `gap` đơn vị em tính theo font-size của div cha (16px) → chữ phụ đề dính nhau; dùng px theo cỡ chữ.
- **Darren góp ý sau khi duyệt (29/11) – áp dụng từ video sau:** nền chèn sau người phải TRONG hơn (nhìn thấy quầy phía sau, ví dụ lớp màu brand opacity ~0.55–0.7 thay vì phủ kín màu đặc); CHỮ KÍNH bỏ viền (không stroke trắng/tối, chỉ giữ lòng kính + tint + vệt sáng).

## Rabanne 1 Million Black – text tinh tế (01/12/2026)
- Clip Darren đã dựng sẵn trong CapCut (60 s) → chỉ thêm lớp chữ, không cắt. Code `remotion/src/rabanne/Rb.tsx` (comp `Rb`/`RbSafe`), phụ đề `scripts/data_rabanne.py` (lời đã sửa theo kịch bản + timestamp Whisper medium), still `COMP=Rb node stills_rabanne.mjs ...`.
- Style tối giản: đen–trắng–vàng nhạt #ECCE8C; tiêu đề Noto Serif Display 500 + kicker sans IN HOA giãn chữ + gạch vàng mảnh; dải tối mờ phía trên khi có tiêu đề; thẻ kính tối rgba(14,11,8,.66) viền vàng 1px cho thông tin (mùi hương, check-in, giờ, địa điểm). Phụ đề 1 dòng, viền tối 7px, chỉ vài từ khóa vàng.
- Darren muốn gửi khung ảnh text cho marketing duyệt TRƯỚC khi xuất: lưới 9 still có nhãn thời gian (PIL). SFX rất ít và nhỏ (2–3 tiếng, volume 0.12–0.18).
- Darren xác nhận: địa điểm ghi "Rabanne Crescent Mall, Q.7"; quà check-in = vial nước hoa + bánh cookie 1 Million; khung giờ 11:00–12:00 & 17:00–18:00, Thứ 6–CN tháng 12.

## Burberry Beauty makeup về Takashimaya – tối giản (05/12/2026)
- Clip Darren đã cắt sẵn (58 s) → chỉ thêm lớp chữ, không cắt, không tách nền. Code `remotion/src/bbmk/Bb.tsx` (comp `Bb`/`BbSafe`, dựa trên Rb.tsx), phụ đề `scripts/data_bbmk.py`, still `node stills_bbmk.mjs ...`, render `render_bbmk.sh` (2 nửa), trộn `scripts/mix_bbmk.py` rồi loudnorm -14.
- Tường quầy Burberry có chữ BURBERRY trắng sáng ngay dải tiêu đề → dải tối phía trên phải đậm hơn (.72→.62→.30→0 trong 36% chiều cao), kicker 700 28px mới đọc được.
- Đầu người bắt đầu ~y 430–600 → tiêu đề chỉ 1 dòng serif + kicker; danh sách món dùng chip 1 hàng (không dùng thẻ cao).
- Whisper: "đoàn đoàn" = Darren, "cái hoài" = cái quầy, "bơ bơ rì" = Burberry, "quay xơm bộ" = quay sương sương.

## Burberry son Brit Shine (ban đầu ghi nhầm Satin) + mã màu (05/12/2026) – nhiều clip thô DJI, cắt thừa + chữ tối giản
- Ghép 3 clip nói (DJI Mimo 1728x3072@59.94 → chuẩn hoá 1080x1920@30) + 2 B-roll (quầy, kệ son) đè hình khi giọng vẫn chạy. Cắt: `/root/lip/build.py` (K = clip, a, b; zoom xen kẽ 1.0/1.06 che jump cut) → base.mp4 75.8 s. Code `remotion/src/bbson/Bs.tsx` (comp `Bs`/`BsSafe`, dựa trên bbmk), phụ đề `scripts/data_bbson.py`, render `render_bbson.sh`, trộn `scripts/mix_bbson.py`.
- Bắt câu nói lại: transcribe base đã cắt bằng medium → thấy câu lặp → transcribe riêng 2 nửa đoạn nghi ngờ để xác nhận rồi mới cắt (Whisper chạy cả clip hay gộp mất câu lặp hoặc tự "ảo" lặp). Cửa hàng ồn: ngưỡng năng lượng p95-12..15 dB, cửa sổ 50 ms.
- Nhòe nhẹ 4 frame + phóng 3.5% quanh mỗi điểm cắt (CUTS) cho mượt. Đoạn mã màu: kicker "Màu 01/02/03" + số serif 112px + mô tả nghiêng + hàng 3 vòng mã (vòng đang nói sáng vàng) – KHÔNG tô màu son giả, vì màu trên màn hình không chuẩn.
- Whisper: "đại đoàn/đa đoàn/DaoRan" = Darren, "cartoon/cá truyền" = packaging, "Boppery/Taka Zimya" = Burberry/Takashimaya.
- Darren sửa: dòng son là **Brit Shine** (Whisper nghe thành "Satin"). Sửa nhanh: render lại frame 360–650 rồi ghép bằng trim + concat filter.

## Burberry Brit Matte Lip Veil – 3 màu 620/93/601 (06/12/2026) – 8 clip DJI, cắt thừa + chữ tối giản
- Dựa trên bbson. Cắt: `scripts/build_bbveil.py` (R = clip, a, b, 't' nói / 'k' giữ hình; tự bỏ khoảng lặng ≥0.36 s dưới -25 dB, cửa sổ 20 ms, chừa 0.08 s) → pieces.json → seg → concat base (139 s). Code `remotion/src/bbveil/Bv.tsx` (comp `Bv`/`BvSafe`), phụ đề `scripts/data_bbveil.py` (lời viết tay theo mốc NGUỒN, tự ánh xạ sang base qua pieces.json – không cần chạy Whisper lại trên base), render `render_bbveil.sh` (3 phần ~9.5 phút/phần), trộn `scripts/mix_bbveil.py`.
- Camera theo piece: jump cut trong cùng đoạn đổi zoom 1.0/1.06; đổi đoạn → zoom-blur 7+10 frame. B-roll swatch cổ tay (clip không lời) đè hình khi giọng nói về đầu bông / màu ở giữa.
- Tên sản phẩm "Brit Matte / Veil" serif lớn: letterSpacing 0.32→0.02em + vệt sáng mask quét.
- Whisper: VAD bỏ sót cả đoạn nói nhỏ khi đang quẹt son → chạy lại từng khúc 3–7 s không VAD; "Biony/Bionny" = Peony, "Ritish Rose" = British Rose, "Bridge Matte" = Brit Matte. Câu lặp ("Tiếp đến là một màu Darren rất thích…" nói 2 lần) bị Whisper gộp thành 1 từ dài 4 s → dấu hiệu cần tách khúc kiểm tra.

## escentials Holiday – My Top Xmas Scent (07/12/2026)
- Clip Darren đã dựng sẵn trong CapCut (72.6 s, có nhạc) → chỉ thêm chữ + đoạn quà tặng. Code `remotion/src/eschol/Es.tsx` (comp `Es`/`EsSafe`), phụ đề `scripts/data_eschol.py`, render `render_eschol.sh`, trộn `scripts/mix_eschol.py`.
- Chữ đổi đa dạng: `Smear`/`SmearSwap` (nhòe ngang SVG, chồng 3 frame, trôi đổi chiều), `MaskUp` (trồi qua mép che), `Track` (kicker giãn chữ), chip lần lượt theo lời.
- Đoạn Darren không nhìn camera (đọc chương trình 47–62 s): nền = chính video blur 30 + tối .42 + bokeh vàng; 3 thẻ quà (kicker "Quà tặng 0x/03", ngày serif 96, ảnh 560x610 bo 30 có vệt sáng lướt, tiêu đề + mô tả) – chuyển zoom → push ngang → rise. Ảnh "vẽ custom" dùng ảnh chai minh hoạ + nét cọ vàng vẽ dần + nhãn "Hình minh hoạ".
- Whisper: "Bawstray of the Lady của Faridman" = Portrait of a Lady của Frédéric Malle, "Amor Ash Dry Dance" = Amouage Guidance, "SSO" = escentials, "Trần Trợ Tây Cà Xinh Gia" = tầng trệt Takashimaya, "trái trâu gián" = quả châu Giáng Sinh.
- v2 (Darren chê đoạn chèn ảnh giật): (1) CSS `blur(30px)` trên lớp video full màn hình làm Chrome xuất KHUNG LỖI (ảnh bị nhân thành nhiều dải ngang) → nền mờ render sẵn bằng ffmpeg `scale 270 + gblur 7 + scale lên + tối màu` (`public/eschol/bg_blur.mp4`), bỏ mixBlendMode. (2) Push thẻ 1→2 dùng CÙNG easing inOut và cùng khung 18 frame cho thẻ ra/vào, dịch 1080px, không blur. (3) Thẻ cuối tắt hẳn trước khi nền mờ tan, nền tan đúng sau điểm cắt cảnh 62.27 s.
- Kiểm lỗi sau render: quét khung lẻ khác cả khung trước lẫn sau (diff >6, hai khung kề giống nhau <2.5) → render `remotion still` đúng khung đó rồi đè bằng `overlay=enable='eq(n,N)'`. Khi ghép phần render lại phải tính đúng số frame từng file (es_a chỉ tới 1088!).

## Burberry Brit Shine 604 (09/12/2026) – 1 clip DJI 43 s + B-roll quầy
- Code `remotion/src/bbbrit/Br.tsx` (comp `Br`/`BrSafe`, dựa trên bbveil), phụ đề viết tay `src/bbbrit/subs.json`, still `stills_bbbrit.mjs`, trộn `scripts/mix_bbbrit.py`. Không cắt (nói liền), chỉ trim đuôi 42.93 s.
- **Darren 09/12: CĂN GIỮA THẬT** – tâm chữ x=540 (vùng chữ left 190, width 700, đối xứng; mép phải vẫn ≤890). Không dùng tâm 480 nữa (bị chê "căn lệch").
- **KHÔNG CHE MẶT:** clip DJI cầm tay cận, cằm xuống tới y≈1100 → mọi chữ ở dải dưới: khối thông tin neo đáy y=1462, phụ đề top 1474. Kiểm bằng still scale 1. Haar trên clip này cho hộp sai (bắt nhầm tay) → tin still hơn.
- Đoạn đánh son (15.8–18.95 s): nền mờ render sẵn bằng ffmpeg (`blurwin.mp4`, scale 270 + gblur 7), người giữ nét = matte u2net_human_seg (webp RGBA từng frame), ảnh cây son tách nền isnet đặt BÊN TRÁI cạnh tay (đặt giữa thì che miệng/mũi), có vệt sáng lướt.
- Whisper: "dòng shine" = Brit Shine, "môi nan" = môi nam, "so nâng" = son này (chưa chắc), "tranh tay nhanh thủ" = nhanh tay.
- v2 (Darren 09/12): dời TẤT CẢ chữ + phụ đề lên vùng trần phía trên đầu (khối neo top 258, phụ đề top 468, lớp tối mềm 0→34% chiều cao để chữ trắng đọc được trên trần sáng) – trùm lên tóc được, không xuống trán. Đoạn lấy tay đánh môi → PHỦ KÍN bằng màn cây son lớn giữa màn trên nền video mờ (không giữ người).

## Acqua di Parma nến Holiday – pop-up escentials Takashimaya (09/12/2026)
- Code `remotion/src/adp/Ad.tsx` (comp `Ad`/`AdSafe`, dựa trên bbbrit), phụ đề `src/adp/subs.json`, still `stills_adp.mjs`, trộn `scripts/mix_adp.py`. 1 clip 65 s, không cắt.
- Chữ + phụ đề ở vùng trần trên đầu (theo feedback Brit Shine v2), căn giữa x=540. Phụ đề tách ≤ ~32 ký tự/dòng (dòng dài tự thu nhỏ chữ → khó đọc).
- Bảng NỐT HƯƠNG (Darren yêu cầu): kicker + tên mùi serif + 3 dòng "ĐẦU/GIỮA/CUỐI" (nhãn sans vàng nhỏ + nốt serif nghiêng), hiện lần lượt 0.45 s/dòng; trong lúc có bảng, phụ đề dời xuống top 582 (mảng LOW).
- Whisper: "đào đoàn" = Darren, "Pupu Esenso" = pop-up escentials, "tác thử" = test thử, "vụt mon" (đoạn Torrone) = chưa chắc.

## Burberry Beauty má hồng – chữ sau người + chèn ảnh (12/12/2026)
- 1 clip 65 s (iPhone HEVC), không cắt. Code `remotion/src/bblush/Bl.tsx` (comp `Bl`/`BlSafe`), phụ đề viết tay `src/bblush/subs.json`, đỉnh tóc mỗi 0.5 s `src/bblush/head.json` (đỉnh mask u2net trong cột mặt Haar, giới hạn từ y_mặt−0.6h, median 5), still `stills_bblush.mjs`, render `render_bblush.sh`, trộn `scripts/mix_bblush.py`.
- Matte: u2net 15 fps cả clip (~0.6 s/mask) + `scripts/isn_bblush.py` isnet chỉ ở cửa sổ nền thay (frame chẵn, ~2.4 s/frame) → `scripts/person_bblush.py` (webm alpha chỉ trong cửa sổ chữ lớn, ngoài cửa sổ alpha 0).
- Bố cục: Darren cầm palette sát camera, đầu ở y 320–460 → MỘT thứ ở dải trên tại 1 thời điểm: phụ đề top 262 HOẶC khối chữ lớn (kicker giãn chữ + serif Noto Serif Display) đặt mép dưới chồng tóc ~45 px, tự co chữ nếu đầu cao. Khi palette che dải trên → chữ lớn chuyển ra TRƯỚC người (`front: true`), vì isnet giữ palette làm chữ sau bị che mất.
- Nền thay trong suốt (nâu mật ong .62–.8 + hàng chữ viền mờ + bụi sáng), iris mở từ đầu, chỉ nửa trên (mask tắt dần 860→1240 px).
- Chèn ảnh: nền = chính video mờ (`blur.mp4` ffmpeg scale 270 + gblur 7) + thẻ ảnh bo 30, Ken Burns, vệt sáng; chú thích chấm + đường mảnh vẽ dần + chip; ảnh 1 có nét "tạo khối" vẽ dần trên gò má + quầng ửng hồng; ảnh 2 thoát bằng zoom-through. Phụ đề dời xuống top 1282 trong lúc chèn.
- Whisper: "các 3 các truyền hợp" = cái packaging hộp, "má hồng khói" = má hồng khối, "ton nút" = tone nude, "bài ca ching" = packaging, "áo tròn chain cut" = áo trench coat, "mặt ẩn hồng" = ửng hồng.
- v2 (Darren 12/12): từ 35 s trở đi matte lỗi quanh palette cầm sát camera (palette bị nhuộm/trong suốt, mép nham nhở) → bỏ nền thay + không vẽ lớp person sau 35 s, mọi chữ lớn ra TRƯỚC người. Bài học: palette/hộp cầm sát ống kính, nghiêng → isnet không ổn định; chỉ thay nền khi tay/sản phẩm ở thấp hoặc gọn trong khung.
- v3 (Darren 12/12): nhãn SỐ + TÊN MÀU bám từng ô phấn (Outdoor Blush: 32 Rose Meadow, 40 Peach Tree, 66 Earthy Rose, 93 Russet Leaves). Ô phấn trơn → matchTemplate trôi (track_bblush.py không dùng được) → keyframe tay 4 mốc (đo trên lưới 540x960 có số toạ độ) + nội suy sin. Nhãn dọc (số serif 56 / gạch / tên sans 20 IN HOA) hẹp ~190px để 2 ô sát nhau không đè nhau; kẹp trong vùng an toàn.

## Burberry Beyond Wear Perfecting Matte Foundation – test chống nước (12/12/2026)
- 1 clip 97.6 s, không cắt. Code `remotion/src/bbwear/Bw.tsx` (comp `Bw`/`BwSafe`, dựa trên bblush), phụ đề `src/bbwear/subs.json`, `head.json`, still `stills_bbwear.mjs`, render `render_bbwear.sh` (3 phần), trộn `scripts/mix_bbwear.py`, matte `scripts/isn_bbwear.py` + `scripts/person_bbwear.py`.
- Đoạn cận mặt (0–14 s) và test tay (41–68 s): chữ lớn ra TRƯỚC, đặt trên tóc/nền phía trên. Đoạn đứng nói: chữ sau đầu nhưng chỉ chồng tóc ~15 px (`OV`), vì chữ thường nghiêng chồng 45 px bị đầu che mất giữa chữ ("Beyond _ear").
- Nền thay chỉ 4 lần ngắn khi chai/cọ ở thấp; mask nền tắt dần 760→1060 px.
- Ảnh trench coat chèn 14.1–18.75 s ("lấy cảm hứng từ chiếc áo trench coat huyền thoại"), chú thích trench coat / vải gabardine đặt trong vùng an toàn (lx 885 / 75).
- Thông tin sản phẩm (burberry.com): Trench Protect Technology, thuần chay, bột tre (bamboo powder), hoa hồng Damask. Whisper: "trống nước, trống tròi" = chống nước, chống trôi; "ảo tròn trench coat nguyên thoại" = áo trench coat huyền thoại; "ớt toàn" = áo choàng; "bột trúc" = bột tre; "đổ hôi" = mồ hôi; "movable … hạt phóng khai" = (không chắc tên công nghệ) hạt phấn co giãn theo da; đoạn 81–97 s Whisper ảo "đăng ký kênh" → chạy lại từng khúc 4 s không VAD.

## Bvlgari Eau Parfumée – Calendar 2027 (7 ngày 25→31) unboxing (13/12/2026)
- Clip Darren đã dựng sẵn trong CapCut (132.6 s) → chỉ thêm lớp chữ, KHÔNG cắt, KHÔNG tách nền (Darren dặn tránh lỗi xoá phông, lỗi font, chữ bị cắt, sai chính tả). Code `remotion/src/bvcal/Bc.tsx` (comp `Bc`/`BcSafe`), phụ đề viết tay `scripts/data_bvcal.py` (ngắt cụm bằng `|@giây` → `src/bvcal/subs.json`), still `stills_bvcal.mjs`, render `render_bvcal.sh` (3 phần), trộn `scripts/mix_bvcal.py` rồi loudnorm -14.
- Đầu Darren rất cao (đỉnh tóc y≈120–200) → mọi chữ ở nửa dưới, khối neo đáy y=1338, phụ đề top 1388, lớp tối mềm 50%→80% chiều cao. Hàng 7 ô ngày (DayRow: ngày đang mở vàng + gạch chân, đã qua trắng, chưa tới mờ) + dòng serif đổi theo lời (Swap). Kicker giãn chữ nhẹ 0.34→0.22em, gạch vàng mảnh vẽ ra.
- Đoạn cầm bảng "Ngày hội thành viên Takashimaya" (từ 122.57 s, mép bảng y≈1080, cằm y≈1000) → phụ đề nằm ở phần trơn đầu bảng (top 1098) trong viên thuốc tối mờ, không viền; bỏ hết chip.
- Chuyển cảnh nhẹ tại điểm cắt CapCut: phóng 3.5% + nhòe 4px, 4 frame trước/6 frame sau. SFX chỉ 12 tiếng, -27…-30 dB.
- Whisper: "Sigrid/xích rệt" = secret (box quà bí mật), "trái nút hoa" = chai nước hoa, "kèm heo/hê" = kèm theo, "khui" (mở hộp) bị nghe thành "full", "Hãy qua/quam ước" = (đã viết) Hãy chào đón, "mùa ngày 30 mốt" = ngày 31; đoạn 107–132 s Whisper ảo "Hãy subscribe cho kênh Ghiền Mì Gõ" → chạy lại từng khúc 2.5–4 s không VAD bằng medium + small rồi ghép. Ngày 29: Whisper nghe "cái cọp / cái cổ của người" → tạm ghi "cái cổng" (chờ Darren xác nhận).

## Burberry Goddess Amber Vanilla – review + bảng note hương động (13/12/2026)
- Clip Darren đã cắt sẵn (43.5 s) → chỉ thêm lớp chữ. Code `remotion/src/bbamber/Amber.tsx` (comp `Amber`/`AmberSafe`), phụ đề viết tay `src/bbamber/subs.json`, still `stills_bbamber.mjs`, trộn `scripts/mix_bbamber.py` rồi loudnorm -14.
- Note hương theo mô tả chính hãng: đầu oải hương (lavender essence) + siro lá phong (maple syrup accord); giữa bộ tứ vanilla Infusion/Caviar/Absolute + vanilla rang (roasted, MỚI); cuối hổ phách (ambery accord); nhóm hương hổ phách.
- BẢNG NOTE HIỆN ĐẠI (NotesCard): thẻ kính mờ 700x470 (video mờ render sẵn bằng ffmpeg, cắt đúng toạ độ), tab 3 tầng có thanh tiến trình chạy theo lời, mỗi note = huy chương tròn với icon nét vàng vẽ dần (SVG pathLength=1 + dashoffset; icon tự vẽ: cành lavender, lá phong + giọt, quả vani + giọt/hạt/hoa/khói, viên hổ phách) + tên serif nghiêng + tên EN nhỏ. Note mới có nhãn MỚI + quầng sáng thở + sao 4 cánh. Đổi tầng = vệt nhòe ngang (Group).
- `Grow`: mục trong hàng chữ nới maxWidth 0→520 khi hiện → hàng luôn căn giữa theo các mục đã hiện (Reveal thường giữ chỗ mục chưa hiện nên hàng lệch).
- Whisper: "đoàn" = Darren, "ỏi hương" = oải hương, "si rô" = siro, "một lá xa hình" = một lát sau, "Vanilla Rain" = vanilla rang, "hổ phát" = hổ phách, "tra này" = chai này, "Takasimiya" = Takashimaya.

## Cây thông tươi Giáng Sinh – quà tặng nhiều quầy (16/12/2026)
- Clip Darren đã cắt sẵn (85 s, có sticker chuyển cảnh CapCut ở 25.8 s) → chỉ thêm lớp chữ + tuyết rơi nhẹ, không cắt, không tách nền. Code `remotion/src/thong/Th.tsx` (comp `Th`/`ThSafe`), phụ đề `scripts/data_thong.py`, still `node stills_thong.mjs ...`, render `render_thong.sh` (1 lần ~14 phút), trộn `scripts/mix_thong.py` rồi loudnorm -14.
- Đầu người cao nhiều cảnh (đỉnh tóc y≈260–660, mặt to tới y≈1200) → khối chữ neo đáy y=1392 trên áo đen, phụ đề top 1418; danh sách 4 quầy dời xuống dải phụ đề (đáy 1528) và ẩn phụ đề trong lúc hiện.
- Không khí Noel: tuyết rơi (46 bông, random() theo frame, opacity .35–.75), sao 4 cánh vàng lấp lánh quanh chữ "cây thông tươi", kicker giãn chữ + gạch vàng vẽ ra. Mũi tên "→" không có trong Noto Serif Display → dùng chữ "đến".
- Whisper: "đôi đôi/Dragon" = Darren, "cái hông tươi" = cây thông tươi, "nút ho 50 e-mail" = nước hoa 50ml, "Gucci Grand Salon nguyện 7" = Gucci Crescent Mall quận 7, "Resson Mall vùng 7" = Crescent Mall Q.7, "Takasimeya" = Takashimaya, "chân chơi gì" = chần chừ gì, "Rin" = rinh, "u đại" = ưu đãi.

## Bvlgari Takashimaya – trang trí cây thông Noel (16/12/2026)
- Clip Darren đã dựng sẵn trong CapCut (29.8 s, sticker "BVLGARI Takashimaya" 5.3–8.6 s, chuyển cảnh light leak 20.2–21 s) → chỉ thêm chữ, không cắt, không tách nền. Code `remotion/src/bvtree/Tr.tsx` (comp `Tr`/`TrSafe`, dựa trên thong/Th.tsx), phụ đề `scripts/data_bvtree.py`, still `node stills_bvtree.mjs ...`, render `render_bvtree.sh` (~4 phút), trộn `scripts/mix_bvtree.py` rồi loudnorm -14.
- **Darren dặn: KHÔNG hiệu ứng tuyết rơi** (đã bỏ Snow). Khối chữ ở vùng trần phía trên đầu (top 262) + lớp tối mềm chỉ hiện khi có chữ; phụ đề top 1418 trên quầy/hộp ornament. Không đặt chữ trong lúc sticker CapCut hiện.
- Ưu đãi: 17–20/12, hoá đơn 4 triệu tặng 1 cây thông Noel, khách tự tay thiết kế cây, số lượng có hạn. Whisper: "có giá hạn" = có giới hạn, "nhanh chừng" = nhanh chân.

## Dynamic Text Overlay – review 3 chai (19/12/2026)
- Code: `remotion/src/dto/Dto.tsx` + `index.ts` (comp `Dto3Chai`), dữ liệu `scripts/data_3chai.py` (lời đã sửa + căn từ + beat plan), trộn `scripts/mix_3chai.py`, render `render_dto.sh` (3 phần ≤1230 frame, chạy nền), still `node stills_dto.mjs ...` (scale 1).
- Chuẩn Darren: Pop-up (mở đầu, headline lò xo + thanh swipe) → Word-by-word (phụ đề 1 dòng ≤28 ký tự, từng từ hiện đúng timestamp: mờ→nét + nhích lên 5 frame) → Highlight Swipe (thanh màu brand quét trái→phải sau từ khóa, chữ đổi màu khi thanh >45%). Tỉ lệ 70/20/10; headline hiện thì ẩn phụ đề.
- PiP: clip thu về khung 360x640 góc trên-trái (bo 28, viền trắng), thẻ ảnh chính hãng bên phải, kicker + tiêu đề serif + chip highlight ở dưới; vào 13 frame / ra 11 frame; ≥10 s giữa 2 lần.
- Ảnh chính hãng lấy bằng cloud browser: chụp element/region scale 2–3 (file ở /tmp/claude-tool-results). penhaligons.com (ảnh chai + ảnh still life may đo), acquadiparma.com, burberry.com (prod page). Không dùng ảnh campaign có người mẫu/người nổi tiếng.
- Clip quay cận, mặt y≈250–950 → không đặt gì ở dải tiêu đề; headline ở ngực y≈1000–1250, phụ đề y≈1370.
- Whisper medium ảo "Hãy đăng ký kênh…" đoạn 45–75 s → chạy lại riêng đoạn đó không prompt.
- XUẤT FILE CUỐI (Darren 19/12 – bản đầu bị lỗi hình lặp dải khi xem trên iPhone): luôn mux với `-profile:v high -level 4.2 -g 30 -keyint_min 30 -sc_threshold 0 -maxrate 12M -bufsize 24M -tag:v avc1 -movflags +faststart` (keyframe mỗi 1 s). Không dùng GOP mặc định 250.
- LỖI GIẬT/LẶP DẢI (19/12): Chrome render đôi khi sinh khung lỗi (ảnh lặp thành nhiều dải) ở cảnh có ảnh lớn + CSS `filter: blur(46px)` + nhiều lớp transform. Cách tránh: (1) làm mờ ảnh nền TRƯỚC bằng PIL (`bg_*.jpg`), không blur CSS ảnh full màn; (2) `filter` = 'none' khi blur ≈ 0 (helper `bl()`); (3) render `--gl=swangle`; (4) SAU MỖI RENDER chạy `python3 scripts/glitch_scan.py video.mp4` – khung nào lỗi thì render lại riêng đoạn đó `--concurrency=1` và ghép bằng trim/concat. (5) Ken Burns phải dao động mượt (cos), không dùng `t % N` (nhảy zoom mỗi N giây).

## Burberry Kisses Liquid Matte – 3 màu đỏ 97 / 118 / 108 (23/12/2026)
- 1 clip iPhone 63 s → cắt lặng còn 54 s + màn kết 2 s. `scripts/build_bbkiss.py <clip>` làm hết: dò lặng (-30 dB, 0.3 s), dựng base, ánh xạ phụ đề viết tay từ mốc NGUỒN sang base, bám 3 vệt son → `src/bbkiss/data.json`. Code `remotion/src/bbkiss/Bk.tsx` (comp `Bk`/`BkSafe`), still `stills_bbkiss.mjs`, render `render_bbkiss.sh` (~9 phút, 1 lần), trộn `scripts/mix_bbkiss.py`.
- Clip quay cận, tay + son che nửa trên → MỌI chữ nằm trên ngực áo đen (y 1120–1500), căn giữa x=540, không tách nền. Thẻ mã màu: kicker "Màu 01/03" + số serif 196 + tên màu trên thanh đỏ swipe.
- Nhãn mã màu bám vệt son: tách màu HSV + connected components từng khung (đủ 3 vệt 70/70 khung), làm mượt 5 khung – tốt hơn matchTemplate khi vệt màu đậm trên da. Trong đoạn này tắt camera zoom để nhãn khớp.
- PiP: dùng chính khung cận vệt son trong clip làm ảnh lớn, không cần ảnh ngoài.
- Remotion xuất yuvj420p FULL range + bt601 (ffprobe: pc, bt470bg) → luôn mux bằng `scripts/mux_709.sh` (in_range=pc!) để màu son khớp clip gốc; kiểm bằng so RGB vài điểm với base.
- Whisper: "đỏ kem đất" = đỏ cam đất, "thiên kem" = thiên cam, "full mode" = full môi, "bán rất tốt" = bám rất tốt, "ba bài hồi / 3 vay" = 3 vial nước hoa, "mùa lấy họ" = mùa lễ hội.

## Burberry Hero khắc tên + ưu đãi cuối năm (27/12/2026)
- 1 clip iPhone 68 s → 32 s + màn kết giữ thêm 1 s. `scripts/build_bbhero.py <clip>`: bảng R = (mốc hình, mốc tiếng, độ dài) nên ĐẢO được hook lên đầu và chèn hình cận chai (38.8 s) dưới lời "khắc hoàn toàn bằng tay" (39.8 s) khi mặt bị chai che, không lộ lệch môi. Code `remotion/src/bbhero/Bh.tsx` (dựa trên bbkiss), still `stills_bbhero.mjs`, render `render_bbhero.sh` (~5 phút), trộn `scripts/mix_bbhero.py`.
- Chai + son cầm ngang ngực → chữ + phụ đề ở dải trần (top 246–262), riêng lúc cận chai chữ xuống dưới (y 1225–1530). Thanh highlight nâu hổ phách #8A4518 theo màu chai.
- Whisper: "như xong thì" = như son thì, "3 vnd" = 3 vial, "contact BI" = contact BA, "lạc đoàn đoàn" = là Darren. Chưa chắc: "tặng hay/hai mini size" → phụ đề chỉ ghi "mini size".

## Burberry 4 mini size quà tặng (28/12/2026)
- 6 clip DJI (98 s) → cắt còn 71.6 s + màn kết 2 s. Cắt `scripts/build_bbmini.py`, phụ đề viết tay `scripts/data_bbmini.py`, code `remotion/src/bbmini/Mini.tsx` (dựa trên bbhero), still `stills_bbmini.mjs`, render `render_bbmini.sh` (2 phần ~8 phút), trộn `scripts/mix_bbmini.py`, mux `mux_709.sh`.
- Chai/hộp cầm ngang mặt → mọi chữ ở ngực áo đen (y 1225–1535), căn giữa x=540. Thẻ `Prod`: số thứ tự + tên serif + nốt hương hiện theo lời, màu nhấn theo từng chai. PiP: lưới 4 chai cắt từ chính clip.
- Whisper: "Herbafilm" = Her Parfum, "ADT/Edity" = EDT, "God There's" = Goddess, "Bowery Hero" = Burberry Hero, "gia thuộc" = da thuộc, "contact me" = contact BA. Chưa chắc: câu "Mô Phật… cướp" ở clip 1 (thay bằng nhãn "Ôm quà chạy luôn!").

## Vlog lồng tiếng theo 5 ý (1/1/2027)
- `scripts/vlog_5y.py`: dựng nhanh không cần Remotion (~2 phút): cắt khoảng lặng, punch in, chèn B-roll từ chính clip, phụ đề tối đa 6 chữ tô vàng 1 cụm từ trong vùng an toàn. Sửa CUTS, S (hình), P (punch in), C (phụ đề).
