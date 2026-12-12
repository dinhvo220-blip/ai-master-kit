// Burberry Beauty má hồng (12/12/2026) – 1 clip 65 s, không cắt.
// v2 (Darren 12/12): từ 35 s trở đi matte lỗi quanh palette → bỏ nền thay, mọi chữ lớn ra TRƯỚC người.
// Chữ chính nằm SAU người (matte) ở vùng trần trên đầu, nền thay trong suốt (iris từ đầu) ở vài điểm nhấn,
// phụ đề 1 dòng trên đầu (ẩn khi có chữ lớn), chèn ảnh 1 (má hồng khối) + ảnh 2 (vân check / trench coat).
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, Easing, interpolate, staticFile, useCurrentFrame, random, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';
import HEAD from './head.json';

export const FPS = 30;
export const TOTAL_F = 1955;
const CX = 190; const CW = 700; // vùng chữ đối xứng quanh x=540
const HONEY = '#E7C896';
const CREAM = '#FBF1E2';
const RED = '#B3242F';
const SANS = 'Be Vietnam Pro';
const SERIF = 'NSD';
const SH = '0 2px 4px rgba(0,0,0,.45), 0 0 22px rgba(0,0,0,.4)';

const VI = 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB';
const LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212, U+FEFF, U+FFFD';
const LEXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';
let serifLoaded = false;
const loadSerif = () => {
  if (serifLoaded) return; serifLoaded = true;
  const h = delayRender('serif');
  const jobs: Promise<any>[] = [];
  for (const st of ['normal', 'italic']) for (const [sub, r] of [['latin', LAT], ['latin-ext', LEXT], ['vietnamese', VI]]) {
    const f = new FontFace(SERIF, `url(${staticFile(`fonts/noto-serif-display-${sub}-wght-${st}.woff2`)}) format('woff2')`, {weight: '100 900', style: st, unicodeRange: r});
    jobs.push(f.load().then((ff) => (document as any).fonts.add(ff)));
  }
  Promise.all(jobs).then(() => continueRender(h)).catch((e) => {console.error(e); continueRender(h);});
};

const EIN = Easing.bezier(0.16, 1, 0.3, 1);
const EOUT = Easing.bezier(0.7, 0, 0.84, 0);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const S = (s: number) => Math.round(s * FPS);
const ip = (f: number, a: number, b: number, x = 0, y = 1, e = EIN) => interpolate(f, [a, b], [x, y], {...cl, easing: e});

// đỉnh tóc theo thời gian (đo từ matte, mỗi 0.5 s)
const headTop = (t: number) => {
  const H = HEAD as number[];
  const i = Math.max(0, Math.min(H.length - 1, Math.round(t * 2)));
  return H[i];
};

// ---------- camera: đẩy nhẹ theo câu (ease, không cắt) ----------
const SENT = (SUBS as {s: number}[]).map((s) => s.s);
const camScale = (f: number) => {
  let k = 0;
  for (let i = 0; i < SENT.length; i++) if (f >= S(SENT[i])) k = i;
  const z = (i: number) => [1.0, 1.035, 1.015, 1.05][i % 4];
  const p = ip(f, S(SENT[k]), S(SENT[k]) + 20, 0, 1, Easing.inOut(Easing.cubic));
  return z(k - 1 < 0 ? 0 : k - 1) * (1 - p) + z(k) * p;
};

// ---------- chữ lớn SAU người ----------
type Feat = {a: number; b: number; kick?: string; word: React.ReactNode; len: number; size?: number; italic?: boolean; color?: string; anim?: 'smear' | 'letters' | 'track'; bg?: boolean; strike?: number; dir?: 1 | -1; front?: boolean};
const FEAT: Feat[] = [
  {a: 1.0, b: 1.93, kick: 'Darren tại', word: 'Burberry', len: 8, anim: 'track'},
  {a: 2.95, b: 4.58, kick: 'Packaging hộp', word: 'má hồng', len: 7, italic: true, anim: 'letters', bg: true},
  {a: 4.95, b: 5.98, kick: 'Quá là', word: 'sang', len: 4, italic: true, color: HONEY, anim: 'smear', dir: -1},
  {a: 12.95, b: 13.98, kick: 'Có sẵn', word: <>4 <span style={{fontStyle: 'italic'}}>màu</span></>, len: 5, anim: 'letters', front: true},
  {a: 19.5, b: 21.0, kick: 'Rất xinh · rất', word: 'trendy', len: 6, italic: true, anim: 'smear', bg: true, front: true},
  {a: 22.1, b: 23.28, kick: 'Một tone', word: 'nude', len: 4, italic: true, color: HONEY, anim: 'letters', front: true},
  {a: 26.75, b: 28.22, kick: 'Má hồng khối', word: 'vô shape', len: 8, italic: true, anim: 'smear', dir: -1},
  {a: 30.2, b: 31.32, kick: 'Mix thêm', word: 'màu đậm', len: 7, anim: 'track'},
  {a: 35.25, b: 36.24, kick: 'Má lên màu', word: 'tươi', len: 4, italic: true, color: HONEY, anim: 'letters', front: true},
  {a: 36.5, b: 37.86, kick: 'Không bị', word: 'trầm', len: 4, anim: 'smear', strike: 36.95, front: true},
  {a: 41.9, b: 44.0, kick: 'Đặc biệt', word: 'má hồng khối', len: 12, italic: true, anim: 'letters', front: true},
  {a: 51.85, b: 53.2, kick: 'Thích tông', word: 'cam', len: 3, italic: true, color: '#F2B58A', anim: 'smear', dir: 1, front: true},
  {a: 53.2, b: 54.62, kick: 'Chọn màu', word: 'cam · hồng', len: 10, italic: true, color: '#F3B9B4', anim: 'smear', dir: -1, front: true},
  {a: 54.9, b: 57.0, kick: 'Burberry làm', word: 'packaging', len: 9, italic: true, anim: 'track', front: true},
  {a: 61.0, b: 62.72, kick: 'Vân check', word: 'trên hộp má', len: 11, italic: true, color: HONEY, anim: 'letters', front: true},
  {a: 63.15, b: 65.17, kick: 'Burberry Beauty · Takashimaya', word: 'rất là xinh', len: 11, italic: true, anim: 'smear', dir: 1, front: true},
];
const featAt = (t: number) => FEAT.some((x) => t >= x.a - 0.12 && t <= x.b + 0.1);

const Letters: React.FC<{text: string; at: number}> = ({text, at}) => {
  const f = useCurrentFrame();
  return <>{Array.from(text).map((ch, i) => {
    const p = ip(f, S(at) + i * 1.6, S(at) + i * 1.6 + 12);
    return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: p, transform: `translateY(${(1 - p) * 38}px) scale(${1.15 - 0.15 * p})`, filter: `blur(${(1 - p) * 10}px)`}}>{ch}</span>;
  })}</>;
};

const FeatBlock: React.FC<{x: Feat; id: string}> = ({x, id}) => {
  const f = useCurrentFrame();
  const A = S(x.a), B = S(x.b);
  if (f < A - 1 || f > B + 10) return null;
  const t = f / FPS;
  const anim = x.anim ?? 'smear';
  const dir = x.dir ?? 1;
  let size = Math.min(x.size ?? 176, Math.floor(CW / (0.5 * x.len)));
  const ht = headTop(Math.min(x.a + 0.4, x.b));
  // mép dưới chữ chồng lên tóc ~45px, khối không cao hơn mép vùng an toàn (250)
  let top = ht + 45 - 40 - size * 0.98;
  if (top < 252) { size = Math.max(110, size - (252 - top)); top = ht + 45 - 40 - size * 0.98; if (top < 252) top = 252; }
  const pin = ip(f, A, A + 10, 0, 1, Easing.out(Easing.exp));
  const pout = ip(f, B - 3, B + 8, 0, 1, Easing.in(Easing.quad));
  const drift = interpolate(f, [A, B], [0, 14 * dir], cl);
  const grow = interpolate(f, [A, B], [1, 1.035], cl);
  const smearIn = anim === 'smear' ? (1 - pin) * 60 : 0;
  const blurH = smearIn + pout * 80;
  const sx = 1 + (anim === 'smear' ? (1 - pin) * 0.35 : 0) + pout * 0.5;
  const op = (anim === 'letters' ? 1 : Math.min(1, pin * 1.4)) * (1 - pout);
  const tx = (anim === 'smear' ? (1 - pin) * 60 * dir : 0) + drift + pout * 40 * dir;
  const ls = anim === 'track' ? ip(f, A, A + 24, 0.28, -0.01) : -0.01;
  const sweep = interpolate(f, [A + 10, A + 34], [-30, 130], cl);
  const kp = ip(f, A + 2, A + 18);
  const color = x.color ?? CREAM;
  const strikeP = x.strike ? ip(f, S(x.strike), S(x.strike) + 8) : 0;
  return (
    <div style={{position: 'absolute', left: CX, width: CW, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: op,
      transform: `translateX(${tx}px) scaleX(${sx}) scale(${grow})`, transformOrigin: '50% 100%', filter: blurH > 0.5 ? `url(#${id})` : undefined}}>
      <svg width="0" height="0" style={{position: 'absolute'}}><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${blurH} 0`} /></filter></svg>
      {x.kick && <div style={{height: 40, fontFamily: SANS, fontWeight: 700, fontSize: 27, letterSpacing: `${0.5 - kp * 0.26}em`, color: HONEY, opacity: kp, textTransform: 'uppercase', whiteSpace: 'nowrap', textShadow: SH, marginRight: `-${0.5 - kp * 0.26}em`}}>{x.kick}</div>}
      <div style={{position: 'relative', fontFamily: SERIF, fontWeight: x.italic ? 400 : 500, fontStyle: x.italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.0, color, letterSpacing: `${ls}em`,
        whiteSpace: 'nowrap', fontVariantNumeric: 'lining-nums', paddingTop: '0.12em', marginTop: '-0.12em',
        textShadow: `0 4px 18px rgba(0,0,0,.42), 0 0 30px rgba(0,0,0,.22)`,
        WebkitMaskImage: `linear-gradient(100deg, #000 0%, #000 ${sweep - 12}%, rgba(0,0,0,.5) ${sweep}%, #000 ${sweep + 12}%, #000 100%)`}}>
        {anim === 'letters' && typeof x.word === 'string' ? <Letters text={x.word} at={x.a} /> : x.word}
        {x.strike && <div style={{position: 'absolute', left: '-4%', top: '58%', height: 7, width: `${108 * strikeP}%`, background: RED, borderRadius: 4, boxShadow: '0 2px 10px rgba(0,0,0,.4)', transform: 'rotate(-4deg)', transformOrigin: '0 50%'}} />}
      </div>
    </div>
  );
};


// ---------- số + tên màu bám theo từng ô phấn (Outdoor Blush) ----------
type KF = [number, number, number][]; // [giây, x, y]
type Sw = {n: string; name: string; at: number; until: number; kf: KF; dy?: number};
const SW: Sw[] = [
  {n: '32', name: 'Rose Meadow', at: 13.1, until: 14.9, kf: [[12.9, 265, 650], [13.3, 285, 560], [14.0, 225, 570], [14.8, 280, 570]]},
  {n: '40', name: 'Peach Tree', at: 13.3, until: 14.9, kf: [[12.9, 645, 640], [13.3, 675, 555], [14.0, 620, 550], [14.8, 645, 480]]},
  {n: '66', name: 'Earthy Rose', at: 13.5, until: 14.9, dy: -40, kf: [[12.9, 280, 1520], [13.3, 350, 1490], [14.0, 375, 1430], [14.8, 460, 1430]]},
  {n: '93', name: 'Russet Leaves', at: 13.7, until: 14.9, dy: -40, kf: [[12.9, 585, 1490], [13.3, 635, 1460], [14.0, 660, 1420], [14.8, 725, 1490]]},
  {n: '66', name: 'Earthy Rose', at: 22.15, until: 23.35, kf: [[22.0, 540, 1020], [22.2, 560, 1020], [23.0, 675, 1020], [23.4, 720, 1020]]},
  {n: '93', name: 'Russet Leaves', at: 22.45, until: 23.35, kf: [[22.0, 750, 1300], [22.2, 770, 1300], [23.0, 850, 1300], [23.4, 890, 1300]]},
];
const kfAt = (kf: KF, t: number) => {
  if (t <= kf[0][0]) return [kf[0][1], kf[0][2]];
  for (let i = 0; i < kf.length - 1; i++) {
    const [t0, x0, y0] = kf[i], [t1, x1, y1] = kf[i + 1];
    if (t <= t1) { const u = Easing.inOut(Easing.sin)((t - t0) / (t1 - t0)); return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]; }
  }
  const l = kf[kf.length - 1]; return [l[1], l[2]];
};
const Swatch: React.FC<{w: Sw}> = ({w}) => {
  const f = useCurrentFrame();
  const A = S(w.at), B = S(w.until);
  if (f < A - 1 || f > B + 1) return null;
  const t = f / FPS;
  const [x, y0] = kfAt(w.kf, t);
  const y = y0 + (w.dy ?? 0);
  const p = ip(f, A, A + 10, 0, 1, Easing.out(Easing.exp));
  const q = ip(f, B - 7, B, 0, 1, Easing.in(Easing.quad));
  const nm = ip(f, A + 4, A + 16);
  // giữ trong vùng an toàn (tâm 150px tính từ mép)
  const cx = Math.max(70 + 110, Math.min(890 - 110, x));
  const cy = Math.min(1535 - 60, y);
  return (
    <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${(0.88 + 0.12 * p) * (1 - q * 0.06)})`, opacity: Math.min(1, p * 1.5) * (1 - q), filter: `blur(${(1 - p) * 8 + q * 8}px)`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 20px 12px', borderRadius: 22, background: 'rgba(20,14,10,.56)', border: `1.5px solid ${HONEY}`, boxShadow: '0 10px 26px rgba(0,0,0,.35)', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 56, lineHeight: 1, color: CREAM, fontVariantNumeric: 'lining-nums', letterSpacing: '-0.02em'}}>{w.n}</div>
      <div style={{width: 40 * nm, height: 1.5, background: HONEY, margin: '7px 0 6px'}} />
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: `${0.2 - nm * 0.08}em`, color: HONEY, textTransform: 'uppercase', opacity: nm, transform: `translateY(${(1 - nm) * 6}px)`}}>{w.name}</div>
    </div>
  );
};

// ---------- nền thay trong suốt (chỉ phủ nửa trên, iris mở từ đầu) ----------
const BgLayer: React.FC<{x: Feat; i: number}> = ({x, i}) => {
  const f = useCurrentFrame();
  const A = S(x.a) - 2, B = S(x.b) + 4;
  if (f < A || f > B) return null;
  const open = ip(f, A, A + 12, 0, 1, Easing.out(Easing.cubic));
  const close = ip(f, B - 10, B, 0, 1, Easing.in(Easing.cubic));
  const r = 1500 * open * (1 - close);
  const ht = headTop(x.a + 0.3);
  const iris = `radial-gradient(circle at 540px ${ht + 260}px, #000 ${Math.max(0, r - 90)}px, transparent ${r}px)`;
  const rows = 9;
  return (
    <AbsoluteFill style={{WebkitMaskImage: iris}}>
      <AbsoluteFill style={{WebkitMaskImage: 'linear-gradient(180deg, #000 0, #000 860px, transparent 1240px)'}}>
        <AbsoluteFill style={{background: 'radial-gradient(70% 45% at 50% 26%, rgba(120,88,54,.62), rgba(36,24,15,.74) 72%, rgba(20,13,8,.8))'}} />
        {/* hàng chữ viền rất mờ chạy ngược chiều – tạo chất liệu, không lấn chữ chính */}
        {Array.from({length: rows}).map((_, k) => {
          const d = k % 2 ? 1 : -1;
          const xx = d * (f - A) * 1.4 - 300 - random(`r${i}${k}`) * 300;
          return <div key={k} style={{position: 'absolute', left: 0, top: 70 + k * 128, whiteSpace: 'nowrap', transform: `translateX(${xx}px)`, fontFamily: SERIF, fontStyle: 'italic', fontSize: 96, color: 'transparent', WebkitTextStroke: '1.2px rgba(231,200,150,.16)'}}>
            {Array.from({length: 6}).map((__, j) => <span key={j} style={{marginRight: 60}}>Burberry Beauty</span>)}
          </div>;
        })}
        {/* bụi sáng vàng */}
        {Array.from({length: 16}).map((_, k) => {
          const bx = random(`bx${i}${k}`) * 1080, by = 120 + random(`by${i}${k}`) * 800, sz = 8 + random(`bs${i}${k}`) * 26;
          return <div key={k} style={{position: 'absolute', left: bx, top: by - (f - A) * (0.4 + random(`bv${i}${k}`)), width: sz, height: sz, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,226,170,.55), rgba(255,226,170,0) 70%)'}} />;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- phụ đề 1 dòng trên đầu ----------
const renderRich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, color: '#F3D9AE', fontSize: '1.1em'}}>{p}</span> : <span key={i}>{p}</span>));
const INS = [{a: 44.2, b: 49.56}, {a: 57.2, b: 60.98}];
const inIns = (t: number) => INS.some((x) => t >= x.a && t <= x.b - 0.1);
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <>
      {(SUBS as {s: number; e: number; t: string}[]).map((s, i) => {
        const a = S(s.s) + 1, b = S(s.e) + 1;
        if (f < a - 1 || f > b + 4) return null;
        const ins = inIns(s.s + 0.05);
        if (!ins && (featAt(t) || featAt(s.s + 0.3))) return null;
        const pi = ip(f, a, a + 5);
        const po = ip(f, b - 1, b + 3, 1, 0, Easing.linear);
        const p = Math.min(pi, po);
        const len = s.t.replace(/\*/g, '').length;
        const fs = Math.min(46, Math.floor(CW / (0.55 * len)));
        return (
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: ins ? 1282 : 262, textAlign: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, color: '#fff', whiteSpace: 'nowrap',
            WebkitTextStroke: '7px rgba(14,10,7,.5)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            {renderRich(s.t)}
          </div>
        );
      })}
    </>
  );
};

// ---------- đoạn chèn ảnh: nền mờ của chính video + thẻ ảnh ----------
const BlurBg: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const A = S(a), B = S(b);
  const p = Math.min(ip(f, A, A + 10), ip(f, B - 4, B + 6, 1, 0, Easing.in(Easing.quad)));
  return (
    <AbsoluteFill style={{opacity: p}}>
      <Sequence from={A} durationInFrames={B - A + 8} layout="none">
        <OffthreadVideo src={staticFile('bblush/blur.mp4')} startFrom={A} muted style={{width: 1080, height: 1920, transform: 'scale(1.12)'}} />
      </Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(60% 40% at 50% 45%, rgba(251,238,218,.28), rgba(20,14,10,.38) 80%)'}} />
    </AbsoluteFill>
  );
};
const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{padding: '9px 22px', borderRadius: 999, background: 'rgba(22,15,10,.66)', border: `1.5px solid ${HONEY}`, fontFamily: SANS, fontWeight: 600, fontSize: 28, color: CREAM, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(0,0,0,.35)'}}>{children}</div>
);
// chú thích có chấm + đường mảnh vẽ dần
const Callout: React.FC<{at: number; until: number; x: number; y: number; lx: number; ly: number; label: string; anchor?: 'l' | 'r'}> = ({at, until, x, y, lx, ly, label, anchor = 'l'}) => {
  const f = useCurrentFrame();
  const out = ip(f, S(until) - 8, S(until), 1, 0, Easing.in(Easing.quad));
  if (out <= 0) return null;
  const p = ip(f, S(at), S(at) + 10);
  const q = ip(f, S(at) + 6, S(at) + 16);
  const r = ip(f, S(at), S(at) + 14, 0, 1, Easing.out(Easing.cubic));
  const L = Math.hypot(lx - x, ly - y);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out, filter: out < 1 ? `blur(${(1 - out) * 8}px)` : undefined}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <circle cx={x} cy={y} r={7 * p} fill={CREAM} />
        <circle cx={x} cy={y} r={10 + 26 * r} fill="none" stroke={CREAM} strokeWidth={2} opacity={(1 - r) * 0.9} />
        <line x1={x} y1={y} x2={lx} y2={ly} stroke={CREAM} strokeWidth={2} strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, transform: `translate(${anchor === 'l' ? '-100%' : '0%'}, -50%) translateY(${(1 - q) * 10}px)`, opacity: q, filter: `blur(${(1 - q) * 6}px)`}}><Chip>{label}</Chip></div>
    </div>
  );
};
const Card: React.FC<{a: number; b: number; src: string; w: number; h: number; top: number; children?: React.ReactNode; exitZoom?: boolean}> = ({a, b, src, w, h, top, children, exitZoom}) => {
  const f = useCurrentFrame();
  const A = S(a), B = S(b);
  const p = ip(f, A + 2, A + 18);
  const q = ip(f, B - 9, B + 1, 0, 1, Easing.in(Easing.cubic));
  const kb = interpolate(f, [A, B], [1.08, 1.0], cl);
  const sweep = interpolate(f, [A + 14, A + 40], [-40, 140], cl);
  const sc = exitZoom ? 1 + q * 0.5 : 1 - q * 0.06;
  return (
    <div style={{position: 'absolute', left: 540 - w / 2, top, width: w, height: h, opacity: p * (1 - q), transform: `translateY(${(1 - p) * 70}px) scale(${(0.96 + 0.04 * p) * sc})`, filter: `blur(${(1 - p) * 10 + q * 12}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,.45)', border: '1.5px solid rgba(251,241,226,.7)'}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`}} />
        <AbsoluteFill style={{background: `linear-gradient(110deg, transparent ${sweep - 14}%, rgba(255,255,255,.35) ${sweep}%, transparent ${sweep + 14}%)`, mixBlendMode: 'screen'}} />
      </div>
      {children}
    </div>
  );
};
const InsTitle: React.FC<{a: number; b: number; kick: string; items: [number, number, string][]}> = ({a, b, kick, items}) => {
  const f = useCurrentFrame();
  const A = S(a), B = S(b);
  const p = ip(f, A + 3, A + 18);
  const q = ip(f, B - 7, B + 1, 0, 1, Easing.in(Easing.quad));
  return (
    <div style={{position: 'absolute', left: CX, width: CW, top: 258, textAlign: 'center', opacity: p * (1 - q), filter: `blur(${q * 10}px)`}}>
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 27, letterSpacing: `${0.5 - p * 0.26}em`, color: HONEY, textTransform: 'uppercase', textShadow: SH, whiteSpace: 'nowrap'}}>{kick}</div>
      <div style={{position: 'relative', height: 100}}>
        {items.map(([s, e, w], i) => {
          const pi = ip(f, S(s) + 2, S(s) + 12, 0, 1, Easing.out(Easing.exp));
          const po = e >= b ? 0 : ip(f, S(e) - 5, S(e) + 2, 0, 1, Easing.in(Easing.quad));
          if (f < S(s) - 1 || pi <= 0) return null;
          const d = i % 2 ? -1 : 1;
          return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 4, fontFamily: SERIF, fontStyle: 'italic', fontSize: 84, lineHeight: 1.1, color: CREAM, whiteSpace: 'nowrap', textShadow: SH,
            opacity: Math.min(1, pi * 1.4) * (1 - po), transform: `translateX(${(1 - pi) * 50 * d + po * 40 * d}px) scaleX(${1 + (1 - pi) * 0.3 + po * 0.4})`, filter: `blur(${(1 - pi) * 12 + po * 14}px)`}}>{w}</div>;
        })}
      </div>
    </div>
  );
};

// ảnh 1: má hồng khối – nét tạo khối vẽ dần trên gò má
const CARD1 = {w: 560, h: 840, top: 400};
const k1 = CARD1.w / 730;
const Contour: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const p = ip(f, S(at), S(at) + 22, 0, 1, Easing.inOut(Easing.cubic));
  const g = ip(f, S(at) + 4, S(at) + 30);
  const blush = ip(f, S(46.5), S(46.5) + 16);
  const P = (x: number, y: number) => `${x * k1},${y * k1}`;
  const d = `M ${P(565, 445)} Q ${P(480, 505)} ${P(395, 565)}`;
  return (
    <svg width={CARD1.w} height={CARD1.h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id="ctg" x1="0" x2="1"><stop offset="0" stopColor="#B9714F" /><stop offset="1" stopColor="#E59A8C" /></linearGradient>
        <filter id="ctb"><feGaussianBlur stdDeviation="9" /></filter>
        <radialGradient id="bl"><stop offset="0" stopColor="#F29A9A" stopOpacity=".55" /><stop offset="1" stopColor="#F29A9A" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx={365 * k1} cy={485 * k1} r={70 * k1 * (0.7 + 0.3 * blush)} fill="url(#bl)" opacity={blush} />
      <path d={d} fill="none" stroke="url(#ctg)" strokeWidth={34} strokeLinecap="round" filter="url(#ctb)" opacity={0.55 * g} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={d} fill="none" stroke={CREAM} strokeWidth={2.2} strokeDasharray="7 9" opacity={0.9 * g} />
    </svg>
  );
};
const Insert1: React.FC = () => {
  const f = useCurrentFrame();
  const {a, b} = INS[0];
  if (f < S(a) - 1 || f > S(b) + 8) return null;
  const ox = 540 - CARD1.w / 2, oy = CARD1.top;
  return (
    <>
      <BlurBg a={a} b={b} />
      <Card a={a} b={b} src="bblush/img1.jpg" w={CARD1.w} h={CARD1.h} top={CARD1.top}>
        <Contour at={45.0} />
      </Card>
      <Callout until={b} at={45.35} x={ox + 480 * k1} y={oy + 505 * k1} lx={ox + CARD1.w + 30} ly={oy + 250} label="tạo khối" anchor="r" />
      <Callout until={b} at={46.55} x={ox + 365 * k1} y={oy + 485 * k1} lx={ox - 40} ly={oy + 560} label="ửng hồng" anchor="l" />
      <InsTitle a={a} b={b} kick="Má hồng khối" items={[[44.3, 46.5, 'nên có'], [46.5, 47.6, 'ửng hồng'], [47.6, 49.56, 'gọn mặt']]} />
    </>
  );
};
// ảnh 2: vân check + trench coat
const CARD2 = {w: 600, h: 800, top: 410};
const k2 = CARD2.w / 768;
const Insert2: React.FC = () => {
  const f = useCurrentFrame();
  const {a, b} = INS[1];
  if (f < S(a) - 1 || f > S(b) + 8) return null;
  const ox = 540 - CARD2.w / 2, oy = CARD2.top;
  return (
    <>
      <BlurBg a={a} b={b} />
      <Card a={a} b={b} src="bblush/img2.jpg" w={CARD2.w} h={CARD2.h} top={CARD2.top} exitZoom />
      <Callout until={b} at={58.6} x={ox + 520 * k2} y={oy + 860 * k2} lx={ox + CARD2.w + 20} ly={oy + 560} label="vân check" anchor="r" />
      <Callout until={b} at={60.25} x={ox + 400 * k2} y={oy + 600 * k2} lx={ox - 30} ly={oy + 330} label="trench coat" anchor="l" />
      <InsTitle a={a} b={b} kick="Chi tiết đặc trưng" items={[[57.3, 59.8, 'vân vải'], [59.8, 60.98, 'trench coat']]} />
    </>
  );
};

export const Bl: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const z = camScale(f);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 820px'}}>
        <OffthreadVideo src={staticFile('bblush/base.mp4')} muted style={{width: 1080, height: 1920}} />
        {/* lớp tối mềm vùng trần cho chữ trắng/kem đọc được */}
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,10,7,.62) 0%, rgba(14,10,7,.5) 15%, rgba(14,10,7,.22) 26%, rgba(14,10,7,0) 34%)'}} />
        {FEAT.map((x, i) => x.bg ? <BgLayer key={i} x={x} i={i} /> : null)}
        {FEAT.map((x, i) => x.front ? null : <FeatBlock key={i} x={x} id={`ft${i}`} />)}
        {f < S(35) && <OffthreadVideo src={staticFile('bblush/person.webm')} muted transparent style={{position: 'absolute', inset: 0, width: 1080, height: 1920}} />}
        {FEAT.map((x, i) => x.front ? <FeatBlock key={i} x={x} id={`ft${i}`} /> : null)}
      </AbsoluteFill>
      {SW.map((w, i) => <Swatch key={i} w={w} />)}
      <Insert1 />
      <Insert2 />
      <Subs />
      {safe && (
        <>
          <div style={{position: 'absolute', left: 70, top: 245, width: 820, height: 1290, border: '3px solid red', boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: 539, top: 0, width: 2, height: 1920, background: 'cyan'}} />
        </>
      )}
    </AbsoluteFill>
  );
};
