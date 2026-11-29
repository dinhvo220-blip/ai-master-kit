// Gucci Beauty – "Món makeup không nên thử: phấn talc free" (29/11/2026)
// Tường chữ (Titles #6) sau người, chữ kính xuyên thấu (Cluster) trước người, cụm chữ theo lời, phụ đề 1 dòng trộn font.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, interpolate, Easing, random, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import lines from './lines.json';

const FPS = 30;
export const TOTAL_F = 1748;
const SANS = 'Be Vietnam Pro', SERIF = 'NotoSerifDisplay';
const RNG: Record<string, string> = {
  latin: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
  'latin-ext': 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF',
  vietnamese: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
};
let ldS = false;
const loadSerif = () => {
  if (ldS) return; ldS = true;
  const h = delayRender('serif');
  Promise.all(Object.keys(RNG).flatMap((k) => ['normal', 'italic'].map((st) => new FontFace('NotoSerifDisplay', `url(${staticFile(`fonts/noto-serif-display-${k}-wght-${st}.woff2`)}) format('woff2')`, {weight: '100 900', style: st, unicodeRange: RNG[k]}).load().then((x) => (document as any).fonts.add(x)))))
    .then(() => continueRender(h)).catch(() => continueRender(h));
};
const SAFE = {l: 70, r: 190, t: 245, b: 385};
const P = {green: '#123124', green2: '#1F4A36', blush: '#F4C3C6', rose: '#E58C9C', gold: '#E9C27E', gold2: '#C9955B', red: '#C8323A', cream: '#FFF6EE'};
const f = (t: number) => Math.round(t * FPS);
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ip = (fr: number, a: number, b: number, from = 0, to = 1, e = Easing.bezier(0.16, 1, 0.3, 1)) => interpolate(fr, [a, b], [from, to], {...cl, easing: e});
const GRADE = 'brightness(1.03) contrast(1.03) saturate(1.04)';

// ---------------- camera: zoom theo câu + zoom-blur tại chỗ đổi câu ----------------
const CUTS = [3.63, 7.07, 13.0, 16.3, 18.66, 23.24, 27.04, 31.0, 34.08, 37.77, 39.37, 41.14, 43.52, 46.46, 49.28, 53.14, 56.32];
const camAt = (fr: number) => {
  let k = -1;
  for (let i = 0; i < CUTS.length; i++) if (fr >= f(CUTS[i])) k = i;
  const tgt = (i: number) => (i < 0 ? 1.0 : [1.05, 1.0, 1.03][i % 3]);
  const s0 = k < 0 ? 0 : f(CUTS[k]);
  const base = tgt(k) + interpolate(fr - s0, [0, 150], [0, 0.015], cl);
  let pulse = 0;
  for (const c of CUTS) { const d = fr - f(c); if (d > -7 && d < 9) pulse = Math.max(pulse, d < 0 ? (7 + d) / 7 : 1 - d / 9); }
  return {s: base + pulse * 0.09, blur: pulse * 12, br: 1 + pulse * 0.14};
};
const camStyle = (fr: number): React.CSSProperties => {
  const c = camAt(fr);
  return {transform: `scale(${c.s})`, transformOrigin: '540px 820px'};
};

// ---------------- tường chữ (sau người) ----------------
type WallDef = {s: number; e: number; words: string[]; hi: string};
const WALLS: WallDef[] = [
  {s: 3.66, e: 5.1, words: ['KHÔNG NÊN THỬ', 'GUCCI BEAUTY', 'PHẤN PHỦ', 'MỎNG NHẸ', 'TALC FREE'], hi: 'PHẤN TALC FREE'},
  {s: 25.5, e: 27.0, words: ['MUA ĐI MUA LẠI', 'MUA ĐI', 'MUA LẠI', 'GUCCI BEAUTY', 'PHẤN PHỦ'], hi: 'MUA ĐI MUA LẠI'},
  {s: 38.2, e: 39.37, words: ['THỬ LÀ GHIỀN', 'KHÔNG NÊN THỬ', 'GUCCI BEAUTY', 'TALC FREE'], hi: 'THỬ LÀ GHIỀN'},
  {s: 56.3, e: 58.4, words: ['GUCCI BEAUTY', 'CRESCENT MALL Q7', 'VINCOM BÀ TRIỆU', 'PHẤN TALC FREE', 'THỬ LÀ GHIỀN'], hi: 'PHẤN TALC FREE'},
];
export const WALL_WIN = WALLS.map((w) => [w.s, w.e]);
const ROWH = 66, ROWS = 30, HI_ROWS = [1, 9, 17];
const Wall: React.FC<{fr: number; w: WallDef; idx: number}> = ({fr, w, idx}) => {
  const S = f(w.s), E = f(w.e);
  if (fr < S || fr > E + 1) return null;
  const open = ip(fr, S, S + 12, 0, 1, Easing.out(Easing.cubic));
  const close = w.e > 58 ? 0 : ip(fr, E - 10, E, 0, 1, Easing.in(Easing.cubic));
  const r = 1500 * open * (1 - close);
  const mask = `radial-gradient(circle at 540px 760px, #000 ${Math.max(0, r - 80)}px, transparent ${r}px)`;
  return (
    <AbsoluteFill style={{WebkitMaskImage: mask, maskImage: mask}}>
     <AbsoluteFill style={{WebkitMaskImage: 'linear-gradient(180deg, #000 0, #000 1080px, transparent 1420px)', maskImage: 'linear-gradient(180deg, #000 0, #000 1080px, transparent 1420px)'}}>
      <AbsoluteFill style={{background: `radial-gradient(90% 70% at 50% 40%, ${P.green2}, ${P.green} 70%, #08170F)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 60, height: ROWS * ROWH, overflow: 'hidden',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)', maskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)'}}>
        {Array.from({length: ROWS}).map((_, rr) => {
          const st = S + (rr % 10) * 0.5;
          const p = ip(fr, st, st + 12);
          const dir = rr % 2 ? 1 : -1;
          const spd = 1.6 + random(`v${idx}-${rr}`) * 2.2;
          const x = dir * (fr - S) * spd - 380 - random(`o${idx}-${rr}`) * 420;
          const hi = HI_ROWS.includes(rr);
          return (
            <div key={rr} style={{whiteSpace: 'nowrap', height: ROWH, lineHeight: `${ROWH}px`, transform: `translateX(${x + (1 - p) * 140 * dir}px)`, opacity: p, filter: `blur(${(1 - p) * 6}px)`}}>
              {Array.from({length: 9}).map((__, k) => {
                const txt = hi ? w.hi : w.words[(rr * 3 + k * 7) % w.words.length];
                const dim = hi ? 1 : 0.14 + random(`d${idx}-${rr}-${k}`) * 0.7;
                const pulse = hi ? 0 : 0.14 * Math.sin(fr / 10 + rr * 1.7 + k);
                return <span key={k} style={{fontFamily: SANS, fontWeight: 900, fontSize: hi ? 58 : 52, letterSpacing: '-0.01em', marginRight: 38,
                  color: hi ? P.cream : P.blush, opacity: Math.min(1, Math.max(0.08, dim + pulse)),
                  textShadow: hi ? `0 0 18px ${P.rose}, 0 0 40px rgba(244,195,198,.7)` : 'none'}}>{txt}</span>;
              })}
            </div>
          );
        })}
      </div>
     </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- chữ kính xuyên thấu (trước người) ----------------
type GlassDef = {t: number; e: number; text: string; y: number; size: number; serif?: boolean; italic?: boolean; dir?: number};
const GLASS: GlassDef[] = [
  {t: 2.86, e: 3.5, text: 'phấn', y: 1440, size: 300, serif: true, italic: true},
  {t: 6.62, e: 7.95, text: 'talc free', y: 1430, size: 210, serif: true, italic: true, dir: 1},
  {t: 35.92, e: 37.45, text: '10 hộp', y: 1440, size: 225, serif: true},
  {t: 46.46, e: 47.65, text: 'talc free', y: 1430, size: 210, serif: true, italic: true},
  {t: 55.2, e: 56.3, text: 'như lụa', y: 1430, size: 220, serif: true, italic: true, dir: 1},
];
const Scene: React.FC<{fr: number}> = ({fr}) => (
  <AbsoluteFill style={camStyle(fr)}>
    <OffthreadVideo src={staticFile('clip/base.mp4')} muted style={{width: 1080, height: 1920, filter: GRADE}} />
  </AbsoluteFill>
);
const Glass: React.FC<{fr: number; g: GlassDef; id: string}> = ({fr, g, id}) => {
  const S = f(g.t), E = f(g.e);
  if (fr < S || fr > E + 7) return null;
  const p = ip(fr, S, S + 9, 0, 1, Easing.out(Easing.cubic));
  const q = ip(fr, E, E + 7, 0, 1, Easing.in(Easing.quad));
  const dir = g.dir ?? -1;
  const slide = (1 - p) * 130 * dir - q * 60 * dir;
  const drift = interpolate(fr, [S, E], [0, 14 * -dir], cl);
  const cx = 480 + slide + drift;
  const T = (extra: any) => <text x={cx} y={g.y} textAnchor="middle" fontFamily={g.serif ? SERIF : SANS} fontStyle={g.italic ? 'italic' : 'normal'}
    fontWeight={g.serif ? 800 : 900} fontSize={g.size} letterSpacing={g.serif ? -5 : -3} {...extra}>{g.text}</text>;
  const ox = Math.sin(fr / 20) * 10;
  const sw = ((fr - S) * 2.2) % 140 - 20;
  return (
    <AbsoluteFill style={{opacity: Math.min(1, p * 1.6) * (1 - q), filter: `blur(${(1 - p) * 10 + q * 12}px)`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs><clipPath id={id} clipPathUnits="userSpaceOnUse">{T({})}</clipPath></defs></svg>
      <AbsoluteFill style={{clipPath: `url(#${id})`, isolation: 'isolate'}}>
        <AbsoluteFill style={{transform: `translate(${ox + 14}px, 12px) scale(1.07)`, transformOrigin: `${cx}px ${g.y - g.size * 0.35}px`, filter: 'grayscale(1) invert(0.9) contrast(1.2) brightness(1.05)'}}><Scene fr={fr} /></AbsoluteFill>
        <AbsoluteFill style={{background: `linear-gradient(180deg, ${P.blush} 0%, ${P.rose} 55%, ${P.gold2} 100%)`, mixBlendMode: 'color'}} />
        <AbsoluteFill style={{background: `linear-gradient(115deg, transparent ${sw}%, rgba(255,255,255,.45) ${sw + 8}%, transparent ${sw + 16}%)`, mixBlendMode: 'screen'}} />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {T({fill: 'none', stroke: 'rgba(255,240,242,.85)', strokeWidth: 1.8})}
        {T({fill: 'none', stroke: 'rgba(60,10,20,.35)', strokeWidth: 1.2, transform: 'translate(2 3)'})}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- cụm chữ 2–3 tầng theo lời (trước người, ngực) ----------------
type WordDef = {t: number; x: number; y: number; txt: string; kind: 'small' | 'big' | 'serif' | 'serifI' | 'outline'; c?: string; sz?: number; mode?: 'fly' | 'focus'; dx?: number; dy?: number; anchor?: 'l' | 'c' | 'r'; up?: boolean};
type ClusterDef = {s: number; e: number; w: WordDef[]};
const CL: ClusterDef[] = [
  {s: 0.85, e: 2.8, w: [
    {t: 0.86, x: 150, y: 1196, txt: 'một món makeup', kind: 'small', anchor: 'l'},
    {t: 1.16, x: 480, y: 1262, txt: 'không nên thử', kind: 'big', c: P.cream, sz: 128, mode: 'fly', dx: -120, dy: 40},
    {t: 2.02, x: 830, y: 1410, txt: 'ở Gucci', kind: 'serifI', c: P.blush, sz: 70, anchor: 'r'},
  ]},
  {s: 7.82, e: 9.3, w: [
    {t: 7.82, x: 170, y: 1235, txt: 'kiềm dầu', kind: 'small', anchor: 'l'},
    {t: 8.2, x: 480, y: 1262, txt: 'TỐT', kind: 'big', c: P.blush, sz: 190, mode: 'fly', dx: 0, dy: 110},
  ]},
  {s: 9.38, e: 12.95, w: [
    {t: 9.38, x: 190, y: 1230, txt: 'lớp finish', kind: 'small', anchor: 'l'},
    {t: 9.95, x: 480, y: 1255, txt: 'matte', kind: 'serifI', c: P.gold, sz: 190, mode: 'fly', dx: 120, dy: 0},
    {t: 10.52, x: 800, y: 1450, txt: 'vừa phải', kind: 'small', anchor: 'r', sz: 46},
    {t: 11.16, x: 170, y: 1450, txt: 'không quá lì', kind: 'small', anchor: 'l', sz: 40, c: 'rgba(255,255,255,.75)'},
  ]},
  {s: 13.62, e: 14.85, w: [
    {t: 13.62, x: 160, y: 1240, txt: 'làm mờ', kind: 'small', anchor: 'l'},
    {t: 14.18, x: 480, y: 1275, txt: 'lỗ chân lông', kind: 'serif', c: P.cream, sz: 128, mode: 'fly', dx: -110, dy: 50},
  ]},
  {s: 16.4, e: 18.6, w: [
    {t: 16.4, x: 160, y: 1235, txt: 'hạt phấn', kind: 'small', anchor: 'l'},
    {t: 17.18, x: 480, y: 1260, txt: 'cực kỳ mịn', kind: 'serifI', c: P.blush, sz: 150, mode: 'focus'},
  ]},
  {s: 22.28, e: 23.28, w: [
    {t: 22.28, x: 170, y: 1235, txt: 'không bị', kind: 'small', anchor: 'l'},
    {t: 22.64, x: 480, y: 1270, txt: 'BẾT DÍNH', kind: 'big', c: P.red, sz: 150, mode: 'fly', dx: 0, dy: 120, up: true},
  ]},
  {s: 27.16, e: 29.1, w: [
    {t: 27.16, x: 160, y: 1235, txt: 'nhiều khi', kind: 'small', anchor: 'l'},
    {t: 27.5, x: 480, y: 1262, txt: 'hết hàng', kind: 'big', c: P.cream, sz: 160, mode: 'fly', dx: -130, dy: 30},
    {t: 28.16, x: 810, y: 1440, txt: 'để mua luôn á', kind: 'small', anchor: 'r', sz: 40},
  ]},
  {s: 34.22, e: 35.88, w: [
    {t: 34.22, x: 160, y: 1250, txt: 'chị khách đã mua', kind: 'small', anchor: 'l'},
    {t: 35.14, x: 480, y: 1300, txt: 'trên', kind: 'serifI', c: P.blush, sz: 120, mode: 'focus'},
  ]},
  {s: 38.34, e: 39.35, w: [
    {t: 38.34, x: 200, y: 1240, txt: 'thử là', kind: 'small', anchor: 'l', sz: 50},
    {t: 38.56, x: 480, y: 1255, txt: 'ghiền', kind: 'serifI', c: P.blush, sz: 210, mode: 'fly', dx: 0, dy: 120},
  ]},
  {s: 43.76, e: 44.95, w: [
    {t: 43.76, x: 480, y: 1255, txt: 'nhanh tay', kind: 'big', c: P.gold, sz: 160, mode: 'fly', dx: -140, dy: 0},
    {t: 44.22, x: 820, y: 1440, txt: 'đến thử ngay', kind: 'small', anchor: 'r', sz: 42},
  ]},
  {s: 49.28, e: 50.5, w: [
    {t: 49.28, x: 170, y: 1235, txt: 'kiềm dầu', kind: 'small', anchor: 'l'},
    {t: 49.84, x: 480, y: 1262, txt: 'ok', kind: 'big', c: P.blush, sz: 200, mode: 'fly', dx: 0, dy: 110},
  ]},
  {s: 54.48, e: 55.18, w: [
    {t: 54.48, x: 180, y: 1240, txt: 'nhẹ', kind: 'serifI', c: P.blush, sz: 110, anchor: 'l', mode: 'focus'},
    {t: 54.98, x: 800, y: 1300, txt: 'mỏng', kind: 'big', c: P.cream, sz: 130, anchor: 'r', mode: 'fly', dx: 100, dy: 0},
  ]},
];
const SH = '0 3px 14px rgba(0,0,0,.55)';
const wordStyle = (w: WordDef): React.CSSProperties => {
  const base: React.CSSProperties = {whiteSpace: 'nowrap', lineHeight: 1.05, display: 'block'};
  if (w.kind === 'small') return {...base, fontFamily: SANS, fontWeight: 500, fontSize: w.sz ?? 46, color: w.c ?? '#fff', letterSpacing: '-0.02em', textShadow: SH};
  if (w.kind === 'big') return {...base, fontFamily: SANS, fontWeight: 900, fontSize: w.sz ?? 150, color: w.c ?? '#fff', letterSpacing: '-0.05em', textTransform: w.up ? 'uppercase' : 'none', textShadow: `0 8px 28px rgba(0,0,0,.45), 0 0 2px rgba(0,0,0,.4)`, paddingTop: '0.2em', marginTop: '-0.2em'};
  return {...base, fontFamily: SERIF, fontWeight: 800, fontStyle: w.kind === 'serifI' ? 'italic' : 'normal', fontSize: w.sz ?? 140, color: w.c ?? '#fff', letterSpacing: '-0.03em', textShadow: `0 8px 26px rgba(0,0,0,.45), 0 0 26px ${w.c ?? '#fff'}55`, paddingTop: '0.2em', marginTop: '-0.2em'};
};
const Word: React.FC<{fr: number; w: WordDef; id: string}> = ({fr, w, id}) => {
  const S = f(w.t);
  if (fr < S) return null;
  const mode = w.mode ?? 'focus', anchor = w.anchor ?? 'c';
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0%';
  const p = ip(fr, S, S + (mode === 'fly' ? 6 : 8), 0, 1, Easing.out(Easing.cubic));
  if (mode === 'fly') {
    const dx = w.dx ?? -90, dy = w.dy ?? 50;
    const bx = (1 - p) * Math.abs(dx) * 0.7, by = (1 - p) * Math.abs(dy) * 0.7;
    return (
      <div style={{position: 'absolute', left: w.x, top: w.y, transform: `translate(${tx},0) translate(${(1 - p) * dx}px, ${(1 - p) * dy}px)`, opacity: Math.min(1, p * 2), filter: p < 1 ? `url(#${id})` : 'none'}}>
        <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation={`${bx + 0.01} ${by + 0.01}`} /></filter></svg>
        <span style={wordStyle(w)}>{w.txt}</span>
      </div>
    );
  }
  return <div style={{position: 'absolute', left: w.x, top: w.y, transform: `translate(${tx},0) scale(${1.08 - 0.08 * p})`, opacity: p, filter: `blur(${(1 - p) * 14}px)`}}><span style={wordStyle(w)}>{w.txt}</span></div>;
};
const Cluster: React.FC<{fr: number; c: ClusterDef; i: number}> = ({fr, c, i}) => {
  if (fr < f(c.s) - 1 || fr > f(c.e) + 7) return null;
  const q = ip(fr, f(c.e), f(c.e) + 6, 0, 1, Easing.in(Easing.quad));
  const drift = interpolate(fr, [f(c.s), f(c.e)], [1, 1.035], cl);
  return <AbsoluteFill style={{opacity: 1 - q, filter: q > 0 ? `blur(${q * 12}px)` : 'none', transform: `scale(${drift + q * 0.05})`, transformOrigin: '480px 1320px'}}>
    {c.w.map((w, k) => <Word key={k} fr={fr} w={w} id={`c${i}w${k}`} />)}
  </AbsoluteFill>;
};

// ---------------- thẻ địa điểm kính mờ ----------------
const Pin: React.FC<{c: string}> = ({c}) => <svg width={30} height={38} viewBox="0 0 24 30"><path d="M12 29s10-10.2 10-17A10 10 0 0 0 2 12c0 6.8 10 17 10 17z" fill={c} /><circle cx="12" cy="12" r="4" fill="#fff" /></svg>;
const LOC: [number, string, string][] = [[41.14, 'Crescent Mall', 'Quận 7 · TP.HCM'], [42.0, 'Vincom Bà Triệu', 'Hà Nội']];
const Places: React.FC<{fr: number}> = ({fr}) => {
  const E = f(43.45);
  if (fr < f(41.1) || fr > E + 8) return null;
  const q = ip(fr, E, E + 7, 0, 1, Easing.in(Easing.quad));
  return <AbsoluteFill style={{opacity: 1 - q, filter: q > 0 ? `blur(${q * 10}px)` : 'none'}}>
    <div style={{position: 'absolute', left: SAFE.l + 40, top: 1180, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 56, color: '#fff', textShadow: `0 0 18px ${P.rose}, ${SH}`, opacity: ip(fr, f(41.14), f(41.14) + 8)}}>Gucci Beauty có ở</div>
    {LOC.map(([t, a, b], i) => {
      const p = ip(fr, f(t), f(t) + 11);
      return <div key={i} style={{position: 'absolute', left: SAFE.l + 40 + i * 70, top: 1262 + i * 122, display: 'flex', alignItems: 'center', gap: 18, padding: '16px 30px 16px 22px', borderRadius: 26,
        background: 'linear-gradient(135deg, rgba(40,14,20,.62), rgba(18,49,36,.55))', border: '1.5px solid rgba(255,230,235,.5)', boxShadow: '0 12px 30px rgba(0,0,0,.35)', backdropFilter: 'blur(14px)',
        opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
        <Pin c={P.blush} />
        <div><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1}}>{a}</div>
          <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 32, color: 'rgba(255,255,255,.85)'}}>{b}</div></div>
      </div>;
    })}
  </AbsoluteFill>;
};

// ---------------- phụ đề 1 dòng, trộn font ----------------
const KEY = new Set(['phấn', 'talc', 'free', 'gucci', 'matte', 'mờ', 'mịn', 'bết', 'mốc', 'blur', 'lụa', '10', 'hộp', 'ghiền', 'store', 'ít', 'dầu', 'mỏng', 'darren', 'test', 'hàng', 'crescent', 'vincom']);
type Chunk = {s: number; e: number; w: [string, number, number][]};
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (const L of lines as any[]) {
    let cur: [string, number, number][] = [], len = 0;
    const flush = () => { if (cur.length) out.push({s: cur[0][1], e: 0, w: cur}); cur = []; len = 0; };
    for (const w of L.w as [string, number, number][]) {
      if (cur.length && len + w[0].length > 24) flush();
      cur.push(w); len += w[0].length + 1;
      if (/[,.]$/.test(w[0]) && len > 8) flush();
    }
    flush();
    out[out.length - 1].e = L.e;
  }
  for (let i = 0; i < out.length; i++) if (!out[i].e) out[i].e = out[i + 1] ? Math.min(out[i + 1].s, out[i].w[out[i].w.length - 1][2] + 0.6) : out[i].w[out[i].w.length - 1][2] + 0.5;
  return out;
})();
const busyAt = (t: number) => CL.some((c) => t >= c.s - 0.1 && t <= c.e + 0.2) || GLASS.some((g) => t >= g.t - 0.1 && t <= g.e + 0.2) || (t >= 41.0 && t <= 43.7) || t >= 56.3;
const Subs: React.FC<{fr: number}> = ({fr}) => {
  const t = fr / FPS;
  const i = CHUNKS.findIndex((c) => t >= c.s - 0.1 && t < c.e);
  if (i < 0 || busyAt(t)) return null;
  const c = CHUNKS[i];
  const S = f(c.s) - 3, E = f(c.e);
  const p = ip(fr, S, S + 6, 0, 1, Easing.out(Easing.cubic));
  const q = ip(fr, E - 4, E, 0, 1, Easing.in(Easing.quad));
  const n = c.w.reduce((a, w) => a + w[0].length + 1, 0);
  const fs = Math.min(60, 780 / (n * 0.52));
  return (
    <div style={{position: 'absolute', left: SAFE.l, right: SAFE.r, top: 1420, height: 110, display: 'flex', justifyContent: 'center', alignItems: 'center', columnGap: Math.round(fs * 0.3), whiteSpace: 'nowrap',
      opacity: p * (1 - q), transform: `translateY(${(1 - p) * 14}px)`, filter: `blur(${(1 - p) * 6 + q * 6}px)`}}>
      {c.w.map(([w, s], k) => {
        const said = t >= s - 0.04;
        const key = KEY.has(w.toLowerCase().replace(/[,.]/g, ''));
        const pop = ip(fr, f(s) - 1, f(s) + 4, 1.12, 1, Easing.out(Easing.cubic));
        const st: React.CSSProperties = key
          ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: fs * 1.12, color: P.gold, textShadow: `0 0 18px rgba(233,194,126,.55), ${SH}`}
          : {fontFamily: SANS, fontWeight: 700, fontSize: fs, color: '#fff', textShadow: SH, WebkitTextStroke: '6px rgba(20,12,10,.55)', paintOrder: 'stroke fill'};
        return <span key={k} style={{...st, letterSpacing: '-0.02em', opacity: said ? 1 : 0.5, display: 'inline-block', transform: `scale(${said ? pop : 1})`, transformOrigin: '50% 100%'}}>{w}</span>;
      })}
    </div>
  );
};

// ---------------- màn kết ----------------
const End: React.FC<{fr: number}> = ({fr}) => {
  const S = f(56.4);
  if (fr < S) return null;
  const a = ip(fr, S, S + 10), b = ip(fr, S + 8, S + 18), c = ip(fr, S + 16, S + 26);
  return <AbsoluteFill>
    <div style={{position: 'absolute', left: -60, right: 60, top: 1110, height: 470, opacity: a, background: 'radial-gradient(50% 50% at 50% 50%, rgba(8,23,15,.88), rgba(8,23,15,.6) 55%, transparent 100%)'}} />
    <div style={{position: 'absolute', left: SAFE.l, right: SAFE.r, top: 1205, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 20}px)`, filter: `blur(${(1 - a) * 10}px)`}}>
      <div style={{fontFamily: SANS, fontWeight: 300, fontSize: 30, letterSpacing: '0.42em', color: '#fff', textShadow: SH}}>GUCCI BEAUTY</div>
    </div>
    <div style={{position: 'absolute', left: SAFE.l, right: SAFE.r, top: 1250, textAlign: 'center', opacity: b, filter: `blur(${(1 - b) * 12}px)`, transform: `scale(${1.08 - 0.08 * b})`}}>
      <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 800, fontSize: 130, color: P.blush, letterSpacing: '-0.03em', textShadow: `0 0 30px ${P.rose}88, ${SH}`}}>thử là ghiền</span>
    </div>
    <div style={{position: 'absolute', left: SAFE.l, right: SAFE.r, top: 1445, textAlign: 'center', opacity: c}}>
      <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, color: '#fff', padding: '10px 26px', borderRadius: 30, background: 'rgba(255,240,242,.14)', border: '1.5px solid rgba(255,230,235,.45)'}}>Crescent Mall Q7 · Vincom Bà Triệu</span>
    </div>
  </AbsoluteFill>;
};

// ---------------- composition ----------------
export const Phan: React.FC<{safe?: boolean}> = ({safe = false}) => {
  loadFonts(); loadSerif();
  const fr = useCurrentFrame();
  const c = camAt(fr);
  const wallOn = WALLS.some((w) => fr >= f(w.s) && fr <= f(w.e) + 1);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{...camStyle(fr), filter: c.blur > 0.3 ? `blur(${c.blur}px) brightness(${c.br})` : 'none'}}>
        <OffthreadVideo src={staticFile('clip/base.mp4')} muted style={{width: 1080, height: 1920, filter: GRADE}} />
        {WALLS.map((w, i) => <Wall key={i} fr={fr} w={w} idx={i} />)}
        {wallOn && <OffthreadVideo src={staticFile('clip/person.webm')} muted transparent style={{position: 'absolute', inset: 0, width: 1080, height: 1920, filter: GRADE}} />}
        <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 40%, transparent 60%, rgba(0,0,0,.28))'}} />
      </AbsoluteFill>
      {GLASS.map((g, i) => <Glass key={i} fr={fr} g={g} id={`gl${i}`} />)}
      {CL.map((cc, i) => <Cluster key={i} fr={fr} c={cc} i={i} />)}
      <Places fr={fr} />
      <Subs fr={fr} />
      <End fr={fr} />
      {safe && <div style={{position: 'absolute', left: 70, top: 245, width: 820, height: 1290, border: '3px solid rgba(255,0,0,.7)'}} />}
    </AbsoluteFill>
  );
};
