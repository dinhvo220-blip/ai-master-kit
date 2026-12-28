// Burberry 4 mini size quà tặng (28/12/2026) – dựa trên bbhero
// Chai/hộp cầm ngang mặt → MỌI chữ ở ngực áo đen (y 1225–1535), căn giữa x=540. Màu nhấn đổi theo từng chai.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Img, staticFile, useCurrentFrame, interpolate, Easing, spring, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import D from './data.json';

export const FPS = 30;
export const BASE_F = D.frames;
export const TOTAL_F = D.frames + 62;
const CX = 190, CW = 700;
const SANS = 'Be Vietnam Pro', SERIF = 'NSD';
const RED = '#8A4518', CREAM = '#FBF1E2', HONEY = '#EBCD9C';
const IN = Easing.bezier(0.16, 1, 0.3, 1), OUTE = Easing.bezier(0.7, 0, 0.84, 0), SW = Easing.bezier(0.65, 0, 0.35, 1);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const bl = (x: number) => (x > 0.05 ? `blur(${x.toFixed(2)}px)` : 'none');
const ip = (f: number, a: number, d: number, e = IN) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: e});
const S = (t: number) => Math.round(t * FPS);

const VI = 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB';
const LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212, U+FEFF, U+FFFD';
let serifLoaded = false;
const loadSerif = () => {
  if (serifLoaded) return; serifLoaded = true;
  const h = delayRender('serif');
  const jobs: Promise<any>[] = [];
  for (const st of ['normal', 'italic']) for (const [sub, r] of [['latin', LAT], ['vietnamese', VI]])
    jobs.push(new FontFace(SERIF, `url(${staticFile(`fonts/noto-serif-display-${sub}-wght-${st}.woff2`)}) format('woff2')`, {weight: '100 900', style: st, unicodeRange: r}).load().then((x) => (document as any).fonts.add(x)));
  Promise.all(jobs).then(() => continueRender(h));
};

// ---------- phụ đề từng từ + highlight swipe ----------
type W = {t: string; k: number; s: number}; type Sub = {s: number; e: number; w: W[]};
const HEADS: [number, number][] = [[0, 4.4], [5.78, 9.6], [14.55, 17.68], [28.8, 32.3], [41.0, 45.55], [61.15, 64.5], [64.55, 66.9]];
const accent = (t: number) => (t >= 4.4 && t < 13.9 ? '#B03A62' : t >= 13.9 && t < 28.06 ? '#56702F' : t >= 28.06 && t < 38 ? '#9A6A17' : RED);
const Word: React.FC<{w: W; f: number; size: number; pk: boolean; nk: boolean}> = ({w, f, size, pk, nk}) => {
  const t0 = w.s * FPS - 1;
  const a = ip(f, t0, 5, Easing.out(Easing.cubic));
  const bar = w.k ? ip(f, t0 + 1, 8, SW) : 0;
  return (
    <span style={{position: 'relative', display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * 14}px)`, filter: bl((1 - a) * 6)}}>
      {w.k ? <span style={{position: 'absolute', left: pk ? '-0.2em' : '-0.18em', right: nk ? '-0.2em' : '-0.18em', top: '0.1em', bottom: '0.02em', background: accent(w.s), borderTopLeftRadius: pk ? 0 : 10, borderBottomLeftRadius: pk ? 0 : 10, borderTopRightRadius: nk ? 0 : 10, borderBottomRightRadius: nk ? 0 : 10, transform: `scaleX(${bar})`, transformOrigin: 'left center'}} /> : null}
      <span style={{position: 'relative', color: w.k ? CREAM : '#fff', WebkitTextStroke: w.k && bar > 0.45 ? '0px transparent' : `${size * 0.13}px rgba(16,10,8,.82)`, paintOrder: 'stroke fill'}}>{w.t}</span>
    </span>
  );
};
const Subs: React.FC<{f: number}> = ({f}) => {
  const t = f / FPS;
  const s = (D.subs as Sub[]).find((x) => t >= x.s - 0.04 && t < x.e);
  if (!s || HEADS.some(([a, b]) => t >= a - 0.05 && t < b)) return null;
  const len = s.w.map((w) => w.t).join(' ').length;
  const size = Math.min(64, CW / (0.575 * len + 0.6));
  const o = interpolate(f, [s.e * FPS - 3, s.e * FPS], [1, 0], cl);
  return (
    <div style={{position: 'absolute', left: CX, width: CW, top: 1405, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
      <div style={{display: 'flex', gap: size * 0.27, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: '-0.01em', whiteSpace: 'nowrap', textShadow: '0 4px 16px rgba(0,0,0,.35)'}}>
        {s.w.map((w, i) => <Word key={i} w={w} f={f} size={size} pk={i > 0 && !!s.w[i - 1].k && !!w.k} nk={i < s.w.length - 1 && !!s.w[i + 1].k && !!w.k} />)}
      </div>
    </div>
  );
};

// ---------- khối chữ lớn: quầng tối mềm phía sau + vào/ra ----------
const Block: React.FC<{a: number; b: number; top: number; h: number; children: (p: (i: number) => React.CSSProperties, f0: number) => React.ReactNode}> = ({a, b, top, h, children}) => {
  const f = useCurrentFrame();
  const A = S(a), Z = S(b);
  if (f < A || f > Z) return null;
  const ex = interpolate(f, [Z - 7, Z], [0, 1], {...cl, easing: OUTE});
  const pop = (i: number): React.CSSProperties => {
    const v = a === 0 && i < 2 ? 1 : spring({frame: f - A - i * 4, fps: FPS, config: {damping: 15, stiffness: 170, mass: 0.8}});
    return {opacity: Math.min(1, v * 1.4), transform: `scale(${0.72 + 0.28 * v})`, filter: bl((1 - Math.min(1, v)) * 9)};
  };
  const d = interpolate(f, [A, Z], [0, 1], cl);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - ex}}>
      <div style={{position: 'absolute', left: -60, right: -60, top: top - 190, height: h + 380, background: 'radial-gradient(ellipse 52% 50% at 50% 50%, rgba(14,8,7,.66), rgba(14,8,7,.42) 45%, rgba(14,8,7,0) 100%)', opacity: a === 0 ? 1 : ip(f, A, 8)}} />
      <div style={{position: 'absolute', left: CX, width: CW, top, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + d * 0.03 + ex * 0.05})`, whiteSpace: 'nowrap'}}>
        {children(pop, A)}
      </div>
    </div>
  );
};
const Kick: React.FC<{f0: number; children: React.ReactNode; st?: React.CSSProperties}> = ({f0, children, st}) => {
  const f = useCurrentFrame(); const p = ip(f, f0, 22); const ls = 0.42 - p * 0.2;
  return <div style={{...st, fontFamily: SANS, fontWeight: 700, fontSize: 29, letterSpacing: `${ls}em`, marginRight: `-${ls}em`, textTransform: 'uppercase', color: HONEY}}>{children}</div>;
};
const Bar: React.FC<{at: number; children: React.ReactNode; size: number; font?: string; italic?: boolean; w?: number; c?: string}> = ({at, children, size, font = SANS, italic, w = 900, c = RED}) => {
  const f = useCurrentFrame(); const b = ip(f, at, 9, SW);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 0.18em', lineHeight: 1.28}}>
      <span style={{position: 'absolute', left: 0, right: 0, top: '0.06em', bottom: '0.02em', background: c, borderRadius: 14, transform: `scaleX(${b})`, transformOrigin: 'left'}} />
      <span style={{position: 'relative', fontFamily: font, fontStyle: italic ? 'italic' : 'normal', fontWeight: w, fontSize: size, letterSpacing: '-0.015em', color: CREAM}}>{children}</span>
    </span>
  );
};


// ---------- thẻ tên chai: số thứ tự, tên serif, nốt hương hiện theo lời ----------
const Prod: React.FC<{a: number; b: number; no: string; name: string; size: number; notes: [number, string][]}> = ({a, b, no, name, size, notes}) => {
  const f = useCurrentFrame(); const c = accent(a);
  return (
    <Block a={a} b={b} top={1232} h={296}>{(q, A) => <>
      <Kick f0={A} st={q(0)}>{no} / 04 · Burberry</Kick>
      <div style={{position: 'relative', overflow: 'hidden', padding: '0 14px', marginTop: 2, fontFamily: SERIF, fontWeight: 500, fontSize: size, lineHeight: 1.3, color: CREAM, letterSpacing: '-0.015em', textShadow: '0 4px 24px rgba(0,0,0,.5)'}}>
        <div style={{transform: `translateY(${(1 - ip(f, A + 3, 14)) * 105}%)`}}>{name}</div>
      </div>
      <div style={{width: 150 * ip(f, A + 8, 14), height: 2.5, background: HONEY, margin: '8px 0 20px'}} />
      <div style={{display: 'flex', gap: 16, height: 66}}>{notes.map(([t, n], i) => {
        const v = ip(f, S(t) - 2, 9);
        return <div key={i} style={{opacity: v, transform: `translateY(${(1 - v) * 22}px)`, filter: bl((1 - v) * 6), background: c, color: CREAM, borderRadius: 999, padding: '0 28px', display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 36, boxShadow: '0 8px 22px rgba(0,0,0,.35)'}}>{n}</div>;
      })}</div>
    </>}</Block>
  );
};

// ---------- PiP: clip thu góc, 4 mini xếp lưới ----------
const PIP = {x: 86, y: 900, w: 330, h: 587}; const P0 = 61.2, P1 = 64.45;
const pipK = (f: number) => Math.min(ip(f, S(P0), 14), 1 - ip(f, S(P1) - 1, 11, Easing.bezier(0.5, 0, 0.2, 1)));
const ITEMS: [string, string, string][] = [['p1', 'Her Parfum', '#B03A62'], ['p2', 'Her EDT', '#56702F'], ['p3', 'Goddess', '#9A6A17'], ['p4', 'Hero', '#5A2E18']];
const PipScene: React.FC<{p: number}> = ({p}) => {
  const f = useCurrentFrame(); const A = S(P0), Z = S(P1);
  return (
    <AbsoluteFill style={{opacity: Math.min(1, p * 1.7)}}>
      <Img src={staticFile('bbmini/pipbg.jpg')} style={{width: 1080, height: 1920}} />
      <AbsoluteFill style={{background: 'rgba(30,16,8,.62)'}} />
      {ITEMS.map(([im, n, c], i) => {
        const v = ip(f, A + 4 + i * 5, 14); const x = 80 + (i % 2) * 415, y = 262 + Math.floor(i / 2) * 302;
        return (
          <div key={im} style={{position: 'absolute', left: x, top: y, width: 395, height: 282, borderRadius: 26, overflow: 'hidden', opacity: v, transform: `translateY(${(1 - v) * 70}px)`, boxShadow: '0 20px 44px rgba(0,0,0,.42)'}}>
            <Img src={staticFile(`bbmini/${im}.jpg`)} style={{width: 413, height: 282, marginLeft: -9, transform: `scale(${interpolate(f, [A, Z], [1, 1.07], cl)})`}} />
            <div style={{position: 'absolute', left: 14, top: 14, background: c, color: CREAM, borderRadius: 12, padding: '5px 18px', fontFamily: SANS, fontWeight: 700, fontSize: 30, lineHeight: 1.35}}>{n}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 452, top: 985, width: 438, whiteSpace: 'nowrap'}}>
        <div style={{opacity: ip(f, A + 10, 12), fontFamily: SANS, fontWeight: 700, fontSize: 27, letterSpacing: '0.2em', color: HONEY}}>BURBERRY</div>
        <div style={{marginTop: 6, opacity: ip(f, A + 14, 12), transform: `translateX(${(1 - ip(f, A + 14, 12)) * 34}px)`, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 94, lineHeight: 1.3, color: CREAM}}>Mini size</div>
        <div style={{marginTop: 18, opacity: ip(f, S(63.2) - 2, 8)}}><Bar at={S(63.2)} size={56} w={800}>QUÀ TẶNG</Bar></div>
        <div style={{marginTop: 24, opacity: ip(f, S(63.4), 10), fontFamily: SANS, fontWeight: 600, fontSize: 31, lineHeight: 1.45, color: '#fff'}}>theo chương trình<br />hóa đơn</div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const A = BASE_F - 8;
  if (f < A) return null;
  const g = (i: number): React.CSSProperties => {const v = ip(f, A + 5 + i * 4, 13); return {opacity: v, transform: `translateY(${(1 - v) * 26}px)`, filter: bl((1 - v) * 8)};};
  return (
    <AbsoluteFill style={{opacity: ip(f, A, 10, Easing.linear)}}>
      <Img src={staticFile('bbmini/end.jpg')} style={{width: 1080, height: 1920, transform: `scale(${1.03 + ip(f, A, 70, Easing.linear) * 0.03})`}} />
      <AbsoluteFill style={{background: 'rgba(26,12,6,.6)'}} />
      <div style={{position: 'absolute', left: CX, width: CW, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', color: CREAM}}>
        <div style={g(0)}><Kick f0={A + 5}>Quà tặng Burberry</Kick></div>
        <div style={{...g(1), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 158, lineHeight: 1.3, letterSpacing: '-0.02em'}}>Mini size</div>
        <div style={{...g(2), marginTop: 10, fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.55, textAlign: 'center'}}>Tùy theo chương trình hóa đơn</div>
        <div style={{...g(3), marginTop: 44}}><Bar at={A + 22} size={46} w={800}>Burberry Takashimaya</Bar></div>
        <div style={{...g(4), marginTop: 32, fontFamily: SANS, fontWeight: 600, fontSize: 36, color: HONEY}}>Inbox Darren để nhận contact BA</div>
      </div>
    </AbsoluteFill>
  );
};

const CUTS = D.cuts as number[];
const BIG = [CUTS[0], CUTS[3], CUTS[4], CUTS[6], CUTS[8]];
const cam = (f: number) => {
  let i = 0; for (const c of CUTS) if (f >= c) i++;
  let z = [1.0, 1.045][i % 2] + 0.02 * Math.min(1, (f - (i ? CUTS[i - 1] : 0)) / 240); let b = 0;
  for (const c of CUTS) {
    const big = BIG.includes(c); const pre = big ? 5 : 2, post = big ? 9 : 5;
    const v = f < c ? interpolate(f, [c - pre, c], [0, 1], {...cl, easing: Easing.in(Easing.quad)}) : interpolate(f, [c, c + post], [1, 0], {...cl, easing: Easing.out(Easing.quad)});
    z += v * (big ? 0.08 : 0.02); b = Math.max(b, v * (big ? 8 : 2.5));
  }
  return {z, b};
};

export const Mini: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const p = pipK(f); const {z, b} = cam(f);
  const sc = 1 - (1 - PIP.w / 1080) * p; const zz = 1 + (z - 1) * (1 - p);
  return (
    <AbsoluteFill style={{background: '#120908'}}>
      {p > 0.001 ? <PipScene p={p} /> : null}
      <div style={{position: 'absolute', left: PIP.x * p, top: PIP.y * p, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0', borderRadius: (28 / sc) * p, overflow: 'hidden', boxShadow: p > 0.01 ? `0 0 0 ${(3 / sc) * p}px #fff, 0 ${60 * p}px ${140 * p}px rgba(0,0,0,.5)` : 'none'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zz})`, transformOrigin: '50% 35%', filter: bl(b)}}>
          <OffthreadVideo src={staticFile('bbmini/base.mp4')} muted style={{width: 1080, height: 1920}} />
        </div>
        {f < 60 ? <div style={{position: 'absolute', top: -200, bottom: -200, width: 190, left: interpolate(f, [8, 34], [-500, 1300], {...cl, easing: Easing.inOut(Easing.quad)}), background: 'linear-gradient(90deg, transparent, rgba(255,246,226,.42), transparent)', transform: 'skewX(-24deg)'}} /> : null}
      </div>
      <Block a={0} b={2.6} top={1330} h={205}>{(q, A) => <>
        <div style={{...q(0), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 68, lineHeight: 1.25, color: CREAM, textShadow: '0 4px 20px rgba(0,0,0,.6)'}}>Cùng Darren bóc quà</div>
        <div style={{...q(2), marginTop: 6}}><Bar at={A + 7} size={58}>MINI SIZE BURBERRY</Bar></div>
      </>}</Block>
      <Block a={3.1} b={4.42} top={1380} h={110}>{(q, A) => <div style={q(0)}><Bar at={A + 2} size={58}>Ôm quà chạy luôn!</Bar></div>}</Block>
      <Prod a={5.8} b={9.58} no="01" name="Her Parfum" size={112} notes={[[7.45, 'Cherry'], [8.15, 'Hổ phách'], [8.95, 'Vani']]} />
      <Prod a={14.58} b={17.66} no="02" name="Her Eau de Toilette" size={72} notes={[[15.95, 'Hoa kim ngân'], [16.9, 'Quả lê']]} />
      <Prod a={28.85} b={32.28} no="03" name="Goddess" size={120} notes={[[29.75, 'Hương vanilla'], [31.15, 'Bộ ba vanilla']]} />
      <Prod a={41.05} b={45.52} no="04" name="Hero Parfum Intense" size={66} notes={[[43.15, 'Gỗ tuyết tùng'], [44.05, 'Da thuộc']]} />
      <Block a={64.62} b={66.9} top={1262} h={240}>{(q, A) => <>
        <Kick f0={A} st={q(0)}>Đang có mặt tại</Kick>
        <div style={{...q(1), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 88, lineHeight: 1.25, color: CREAM}}>Burberry</div>
        <div style={{...q(2), marginTop: 2}}><Bar at={A + 34} size={62} w={800}>TAKASHIMAYA</Bar></div>
      </>}</Block>
      <Subs f={f} />
      <EndCard />
      {safe && <><div style={{position: 'absolute', left: 70, top: 245, width: 820, height: 1290, border: '3px solid red', boxSizing: 'border-box'}} /><div style={{position: 'absolute', left: 539, top: 0, width: 2, height: 1920, background: 'cyan'}} /></>}
    </AbsoluteFill>
  );
};
