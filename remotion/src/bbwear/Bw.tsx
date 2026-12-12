// Burberry Beyond Wear Perfecting Matte Foundation (12/12/2026) – 1 clip 97.6 s, không cắt. Dựa trên bblush/Bl.tsx.
// Chữ lớn sau đầu ở đoạn đứng nói, ra trước người ở đoạn cận/test tay; nền thay trong suốt chỉ 4 lần ngắn; chèn ảnh trench coat.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, Easing, interpolate, staticFile, useCurrentFrame, random, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';
import HEAD from './head.json';

export const FPS = 30;
export const TOTAL_F = 2928;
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
  {a: 1.4, b: 2.86, kick: 'Kem nền', word: 'chống nước', len: 10, italic: true, anim: 'letters', front: true},
  {a: 2.9, b: 4.5, kick: 'Đi mưa · đi bơi', word: 'chống trôi', len: 10, italic: true, color: HONEY, anim: 'smear', front: true},
  {a: 8.8, b: 10.32, kick: 'Xịt nước mà', word: 'không trôi', len: 10, italic: true, anim: 'smear', dir: -1, front: true},
  {a: 12.42, b: 14.05, kick: 'Thấm giấy', word: 'không lem', len: 9, italic: true, color: HONEY, anim: 'letters', front: true},
  {a: 20.2, b: 21.3, kick: 'Công nghệ', word: 'Trench Protect', len: 14, anim: 'track', bg: true},
  {a: 23.1, b: 24.62, kick: 'Lớp nền', word: 'bảo vệ da', len: 9, italic: true, anim: 'smear', dir: 1},
  {a: 24.62, b: 25.68, kick: 'Lớp nền', word: 'bền màu', len: 7, italic: true, color: HONEY, anim: 'smear', dir: -1},
  {a: 26.0, b: 28.6, kick: 'Burberry Beauty', word: 'Beyond Wear', len: 11, anim: 'track'},
  {a: 29.72, b: 31.42, kick: 'Trượt nước', word: 'chống nước', len: 10, italic: true, anim: 'letters', front: true},
  {a: 35.3, b: 36.6, kick: 'Kem nền', word: 'thuần chay', len: 10, italic: true, color: HONEY, anim: 'letters', bg: true},
  {a: 36.62, b: 38.2, kick: 'Thành phần', word: 'bột tre', len: 7, italic: true, anim: 'smear', dir: 1},
  {a: 38.2, b: 39.25, kick: 'Thành phần', word: 'hoa hồng Damask', len: 15, italic: true, anim: 'smear', dir: -1},
  {a: 44.6, b: 45.82, kick: 'Hạt nước', word: 'trượt xuống', len: 11, italic: true, anim: 'smear', dir: 1, front: true},
  {a: 50.7, b: 53.2, kick: 'Dù là', word: 'mồ hôi', len: 6, italic: true, anim: 'letters', front: true},
  {a: 53.2, b: 54.45, kick: 'Hay', word: 'nước', len: 4, italic: true, color: HONEY, anim: 'smear', dir: -1, front: true},
  {a: 55.8, b: 58.85, kick: 'Không trượt · không gãy', word: 'không trôi', len: 10, italic: true, anim: 'letters', front: true},
  {a: 65.55, b: 68.0, kick: 'Thấm giấy', word: 'không lem', len: 9, italic: true, color: HONEY, anim: 'smear', dir: 1, front: true},
  {a: 72.05, b: 73.58, kick: 'Hạt phấn', word: 'co giãn', len: 7, italic: true, anim: 'letters', bg: true},
  {a: 76.64, b: 78.36, kick: 'Lớp nền', word: 'nhẹ', len: 3, italic: true, anim: 'smear', dir: -1},
  {a: 78.38, b: 79.92, kick: 'Lớp nền', word: 'bền bỉ', len: 6, italic: true, color: HONEY, anim: 'letters', bg: true},
  {a: 80.4, b: 82.3, kick: 'Cười nói', word: 'không gãy nền', len: 13, italic: true, anim: 'smear', dir: 1},
  {a: 90.0, b: 92.45, kick: 'Có sẵn tại', word: 'Takashimaya', len: 11, anim: 'track', front: true},
  {a: 94.2, b: 97.55, kick: 'Burberry Beauty · nhanh tay', word: 'khuyến mãi', len: 10, italic: true, color: HONEY, anim: 'smear', dir: -1, front: true},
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
  // clip này: chồng tóc ít (~15px) để chữ thường không bị đầu che mất giữa chữ
  const OV = x.front ? 45 : 15;
  let top = ht + OV - 40 - size * 0.98;
  if (top < 252) { size = Math.max(110, size - (252 - top)); top = ht + OV - 40 - size * 0.98; if (top < 252) top = 252; }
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
      <AbsoluteFill style={{WebkitMaskImage: 'linear-gradient(180deg, #000 0, #000 760px, transparent 1060px)'}}>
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
const INS = [{a: 14.12, b: 18.75}];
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
        <OffthreadVideo src={staticFile('bbwear/blur.mp4')} startFrom={A} muted style={{width: 1080, height: 1920, transform: 'scale(1.12)'}} />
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

// ảnh trench coat: chèn khi nói "lấy cảm hứng từ áo trench coat huyền thoại"
const CARD2 = {w: 600, h: 800, top: 410};
const k2 = CARD2.w / 768;
const Insert2: React.FC = () => {
  const f = useCurrentFrame();
  const {a, b} = INS[0];
  if (f < S(a) - 1 || f > S(b) + 8) return null;
  const ox = 540 - CARD2.w / 2, oy = CARD2.top;
  return (
    <>
      <BlurBg a={a} b={b} />
      <Card a={a} b={b} src="bbwear/img2.jpg" w={CARD2.w} h={CARD2.h} top={CARD2.top} exitZoom />
      <Callout until={b} at={16.3} x={ox + 400 * k2} y={oy + 560 * k2} lx={885} ly={oy + 300} label="trench coat" anchor="l" />
      <Callout until={b} at={17.0} x={ox + 330 * k2} y={oy + 880 * k2} lx={75} ly={oy + 700} label="vải gabardine" anchor="r" />
      <InsTitle a={a} b={b} kick="Lấy cảm hứng từ" items={[[14.2, 16.2, 'chiếc áo'], [16.2, 17.2, 'trench coat'], [17.2, 18.75, 'huyền thoại']]} />
    </>
  );
};

export const Bw: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const z = camScale(f);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 820px'}}>
        <OffthreadVideo src={staticFile('bbwear/base.mp4')} muted style={{width: 1080, height: 1920}} />
        {/* lớp tối mềm vùng trần cho chữ trắng/kem đọc được */}
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,10,7,.62) 0%, rgba(14,10,7,.5) 15%, rgba(14,10,7,.22) 26%, rgba(14,10,7,0) 34%)'}} />
        {FEAT.map((x, i) => x.bg ? <BgLayer key={i} x={x} i={i} /> : null)}
        {FEAT.map((x, i) => x.front ? null : <FeatBlock key={i} x={x} id={`ft${i}`} />)}
        <OffthreadVideo src={staticFile('bbwear/person.webm')} muted transparent style={{position: 'absolute', inset: 0, width: 1080, height: 1920}} />
        {FEAT.map((x, i) => x.front ? <FeatBlock key={i} x={x} id={`ft${i}`} /> : null)}
      </AbsoluteFill>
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
