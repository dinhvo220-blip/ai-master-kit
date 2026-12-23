// Burberry Kisses Liquid Matte – 3 màu đỏ 97 / 118 / 108 (23/12/2026)
// Dynamic Text Overlay: hook pop-up -> phụ đề từng từ -> highlight swipe; thẻ mã màu; nhãn bám vệt son; PiP; quà 3 vial; màn kết.
// Mọi chữ căn giữa x=540, đặt trên ngực áo đen (y>1120) nên không bao giờ che mặt.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Img, staticFile, useCurrentFrame, interpolate, Easing, spring, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import D from './data.json';

export const FPS = 30;
export const BASE_F = D.frames;
export const TOTAL_F = D.frames + 62;
const B = D.b as Record<string, number>;
const CX = 190, CW = 700;
const SANS = 'Be Vietnam Pro', SERIF = 'NSD';
const RED = '#A5141F', CREAM = '#FBF1E2', HONEY = '#EBCD9C';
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
const HEADS: [number, number][] = [[B.hook0, B.hook1], [B.c97a, B.c97b], [B.c118a, B.c118b], [B.c108a, B.c108b], [B.pip0, B.pip1 + 0.1], [B.loc0, B.loc1], [B.gift0, 99]];
const Word: React.FC<{w: W; f: number; size: number; pk: boolean; nk: boolean}> = ({w, f, size, pk, nk}) => {
  const t0 = w.s * FPS - 1;
  const a = ip(f, t0, 5, Easing.out(Easing.cubic));
  const bar = w.k ? ip(f, t0 + 1, 8, SW) : 0;
  return (
    <span style={{position: 'relative', display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * 14}px)`, filter: bl((1 - a) * 6)}}>
      {w.k ? <span style={{position: 'absolute', left: pk ? '-0.2em' : '-0.18em', right: nk ? '-0.2em' : '-0.18em', top: '0.1em', bottom: '0.02em', background: RED, borderTopLeftRadius: pk ? 0 : 10, borderBottomLeftRadius: pk ? 0 : 10, borderTopRightRadius: nk ? 0 : 10, borderBottomRightRadius: nk ? 0 : 10, transform: `scaleX(${bar})`, transformOrigin: 'left center'}} /> : null}
      <span style={{position: 'relative', color: w.k ? CREAM : '#fff', WebkitTextStroke: w.k && bar > 0.45 ? '0px transparent' : `${size * 0.13}px rgba(16,10,8,.82)`, paintOrder: 'stroke fill'}}>{w.t}</span>
    </span>
  );
};
const Subs: React.FC<{f: number}> = ({f}) => {
  const t = f / FPS;
  const s = (D.subs as Sub[]).find((x) => t >= x.s - 0.04 && t < x.e);
  if (!s || HEADS.some(([a, b]) => t >= a - 0.05 && t < b)) return null;
  const len = s.w.map((w) => w.t).join(' ').length;
  const size = Math.min(60, CW / (0.575 * len + 0.6));
  const o = interpolate(f, [s.e * FPS - 3, s.e * FPS], [1, 0], cl);
  return (
    <div style={{position: 'absolute', left: CX, width: CW, top: 1330, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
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
      <div style={{position: 'absolute', left: -60, right: -60, top: top - 190, height: h + 380, background: 'radial-gradient(ellipse 52% 50% at 50% 50%, rgba(14,8,7,.74), rgba(14,8,7,.5) 45%, rgba(14,8,7,0) 100%)', opacity: a === 0 ? 1 : ip(f, A, 8)}} />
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
const Bar: React.FC<{at: number; children: React.ReactNode; size: number; font?: string; italic?: boolean; w?: number}> = ({at, children, size, font = SANS, italic, w = 900}) => {
  const f = useCurrentFrame(); const b = ip(f, at, 9, SW);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 0.18em', lineHeight: 1.28}}>
      <span style={{position: 'absolute', left: 0, right: 0, top: '0.06em', bottom: '0.02em', background: RED, borderRadius: 14, transform: `scaleX(${b})`, transformOrigin: 'left'}} />
      <span style={{position: 'relative', fontFamily: font, fontStyle: italic ? 'italic' : 'normal', fontWeight: w, fontSize: size, letterSpacing: '-0.015em', color: CREAM}}>{children}</span>
    </span>
  );
};

// ---------- thẻ mã màu ----------
const Shade: React.FC<{a: number; b: number; i: number; n: string; name: string; numAt?: number}> = ({a, b, i, n, name}) => {
  const f = useCurrentFrame();
  return (
    <Block a={a} b={b} top={1130} h={370}>{(p, A) => <>
      <Kick f0={A} st={p(0)}>Màu 0{i} / 03</Kick>
      <div style={{...p(1), fontFamily: SERIF, fontWeight: 500, fontSize: 196, lineHeight: 1.05, color: CREAM, fontVariantNumeric: 'lining-nums', letterSpacing: '-0.02em', textShadow: '0 6px 30px rgba(0,0,0,.45)'}}>{n}</div>
      <div style={{...p(2), fontSize: 58}}><Bar at={A + 14} size={58} font={SERIF} italic w={600}>{name}</Bar></div>
      <div style={{display: 'flex', gap: 14, marginTop: 24}}>{[1, 2, 3].map((k) => <span key={k} style={{width: 54, height: 4, borderRadius: 2, background: 'rgba(251,241,226,.3)', overflow: 'hidden'}}><span style={{display: 'block', height: '100%', background: HONEY, transform: `scaleX(${k < i ? 1 : k === i ? ip(f, A + 8, 16) : 0})`, transformOrigin: 'left'}} /></span>)}</div>
    </>}</Block>
  );
};

// ---------- nhãn bám 3 vệt son ----------
const SwLabels: React.FC = () => {
  const f = useCurrentFrame();
  const A = S(B.sw0), Z = S(B.sw1);
  if (f < A || f >= Z) return null;
  const r = (D.track as number[][])[Math.min(D.track.length - 1, f - D.trackFrom)];
  const nm = [['97', 'đỏ trầm'], ['118', 'cam đất'], ['108', 'đỏ tươi']];
  const out = interpolate(f, [Z - 6, Z], [1, 0], cl);
  // tách đều nhãn, giữ tối thiểu 172px giữa hai nhãn, trong vùng an toàn
  const xs = [r[0], r[3], r[6]]; const c = Math.max(330, Math.min(720, (xs[0] + xs[1] + xs[2]) / 3)); const gap = Math.max(182, (xs[2] - xs[0]) / 2);
  const y = Math.max(r[2], r[5], r[8]) + 34;
  return <>{nm.map(([n, t], i) => {
    const p = ip(f, A + 3 + i * 6, 11); const x = Math.max(156, Math.min(804, c + (i - 1) * gap));
    return <React.Fragment key={i}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: out * p}}><line x1={xs[i]} y1={r[i * 3 + 2] - 8} x2={x} y2={y} stroke={CREAM} strokeWidth={2.5} /><circle cx={xs[i]} cy={r[i * 3 + 2] - 8} r={6} fill={CREAM} /></svg>
      <div style={{position: 'absolute', left: x, top: y, width: 164, marginLeft: -82, textAlign: 'center', padding: '6px 0 12px', borderRadius: 20, background: 'rgba(18,10,8,.72)', border: `1.5px solid ${HONEY}`, opacity: p * out, transform: `translateY(${(1 - p) * 18}px)`, filter: bl((1 - p) * 7)}}>
        <div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 60, lineHeight: 1.1, color: CREAM, fontVariantNumeric: 'lining-nums'}}>{n}</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 27, lineHeight: 1.25, color: HONEY}}>{t}</div>
      </div>
    </React.Fragment>;
  })}</>;
};

// ---------- PiP: clip thu về góc, ảnh chất son phóng lớn ----------
const PIP = {x: 86, y: 870, w: 330, h: 587};
const pipK = (f: number) => Math.min(ip(f, S(B.pip0), 14), 1 - ip(f, S(B.pip1) - 1, 11, Easing.bezier(0.5, 0, 0.2, 1)));
const PipScene: React.FC<{p: number}> = ({p}) => {
  const f = useCurrentFrame(); const A = S(B.pip0), Z = S(B.pip1);
  const c = ip(f, A + 3, 14); const k = interpolate(f, [A, Z], [1.0, 1.06], cl);
  const items: [string, number][] = [['bám rất tốt', B.p1], ['mỏng mịn', B.p2], ['nhẹ môi', B.p3], ['không khô căng', B.p4]];
  return (
    <AbsoluteFill style={{opacity: Math.min(1, p * 1.7)}}>
      <Img src={staticFile('bbkiss/pipbg.jpg')} style={{width: 1080, height: 1920}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,8,10,.55), rgba(24,8,8,.7))'}} />
      <div style={{position: 'absolute', left: 80, top: 262, width: 810, height: 560, borderRadius: 30, overflow: 'hidden', boxShadow: '0 28px 60px rgba(0,0,0,.45)', opacity: c, transform: `translateY(${(1 - c) * 60}px)`}}>
        <Img src={staticFile('bbkiss/swatch.jpg')} style={{width: 820, height: 560, transform: `scale(${k})`}} />
        <div style={{position: 'absolute', top: -40, bottom: -40, width: 110, left: interpolate(f, [A + 16, A + 40], [-200, 900], cl), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.4), transparent)', transform: 'skewX(-20deg)'}} />
      </div>
      <div style={{position: 'absolute', left: 452, top: 880, width: 438}}>
        <div style={{opacity: ip(f, A + 8, 12), fontFamily: SANS, fontWeight: 700, fontSize: 27, letterSpacing: '0.2em', color: HONEY}}>CHẤT SON KEM</div>
        {items.map(([t, at], i) => {
          const v = ip(f, S(at) - 2, 10); const l = ip(f, S(at) + 1, 14, SW);
          return <div key={i} style={{marginTop: i ? 14 : 18, opacity: v, transform: `translateX(${(1 - v) * 34}px)`, filter: bl((1 - v) * 8)}}>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 55, lineHeight: 1.5, color: CREAM, whiteSpace: 'nowrap'}}>{t}</div>
            <div style={{height: 3, width: 400, background: RED, transform: `scaleX(${l})`, transformOrigin: 'left'}} />
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3 vial vẽ nét ----------
const Vial: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(); const p = ip(f, at, 16, Easing.inOut(Easing.cubic)); const q = ip(f, at + 9, 14);
  const L = {fill: 'none', stroke: HONEY, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p} as any;
  return <svg width={64} height={150} viewBox="0 0 64 150" style={{opacity: ip(f, at, 4)}}>
    <rect x={14} y={150 - 12 - 62 * q} width={36} height={62 * q} rx={5} fill={HONEY} opacity={0.45} />
    <path {...L} d="M12 48 H52 V134 Q52 142 44 142 H20 Q12 142 12 134 Z" /><path {...L} d="M17 48 V14 Q17 8 23 8 H41 Q47 8 47 14 V48" /><path {...L} d="M32 60 V126" strokeWidth={2} />
  </svg>;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const A = BASE_F - 8;
  if (f < A) return null;
  const g = (i: number): React.CSSProperties => {const v = ip(f, A + 5 + i * 4, 13); return {opacity: v, transform: `translateY(${(1 - v) * 26}px)`, filter: bl((1 - v) * 8)};};
  return (
    <AbsoluteFill style={{opacity: ip(f, A, 10, Easing.linear)}}>
      <Img src={staticFile('bbkiss/end.jpg')} style={{width: 1080, height: 1920, transform: `scale(${1.03 + ip(f, A, 70, Easing.linear) * 0.03})`}} />
      <AbsoluteFill style={{background: 'rgba(26,8,8,.52)'}} />
      <div style={{position: 'absolute', left: CX, width: CW, top: 500, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', color: CREAM}}>
        <div style={g(0)}><Kick f0={A + 5}>Burberry</Kick></div>
        <div style={{...g(1), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 104, lineHeight: 1.15, marginTop: 14}}>Kisses</div>
        <div style={{...g(1), fontFamily: SERIF, fontWeight: 500, fontSize: 84, lineHeight: 1.15}}>Liquid Matte</div>
        <div style={{...g(2), display: 'flex', gap: 22, marginTop: 40}}>{['97', '118', '108'].map((n) => <span key={n} style={{width: 128, height: 128, borderRadius: 64, border: `2px solid ${HONEY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: 52, fontVariantNumeric: 'lining-nums'}}>{n}</span>)}</div>
        <div style={{...g(3), marginTop: 48}}><Bar at={A + 24} size={44} w={800}>Mua 1 cây tặng 3 vial nước hoa</Bar></div>
        <div style={{...g(4), marginTop: 30, fontFamily: SANS, fontWeight: 600, fontSize: 36}}>Burberry Beauty · Takashimaya</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- camera: xen kẽ zoom che chỗ cắt, đổi màu son thì đẩy + nhòe nhẹ ----------
const CUTS = D.cuts as number[];
const BIG = [B.c97a, B.c118a, B.c108a, B.sw0, B.loc0].map(S);
const cam = (f: number) => {
  let i = 0; for (const c of CUTS) if (f >= c) i++;
  let z = [1.0, 1.045][i % 2] + 0.012 * Math.min(1, (f - (i ? CUTS[i - 1] : 0)) / 150); let b = 0;
  for (const c of CUTS) {
    const big = BIG.some((x) => Math.abs(x - c) < 9); const pre = big ? 5 : 2, post = big ? 9 : 5;
    const v = f < c ? interpolate(f, [c - pre, c], [0, 1], {...cl, easing: Easing.in(Easing.quad)}) : interpolate(f, [c, c + post], [1, 0], {...cl, easing: Easing.out(Easing.quad)});
    z += v * (big ? 0.07 : 0.02); b = Math.max(b, v * (big ? 7 : 2.5));
  }
  return {z, b};
};

export const Bk: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const p = pipK(f); const {z, b} = cam(f);
  const track = f >= S(B.sw0) && f < S(B.sw1);
  const sc = 1 - (1 - PIP.w / 1080) * p;
  const zz = track ? 1 : 1 + (z - 1) * (1 - p);
  return (
    <AbsoluteFill style={{background: '#120908'}}>
      {p > 0.001 ? <PipScene p={p} /> : null}
      <div style={{position: 'absolute', left: PIP.x * p, top: PIP.y * p, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0', borderRadius: (28 / sc) * p, overflow: 'hidden', boxShadow: p > 0.01 ? `0 0 0 ${(3 / sc) * p}px #fff, 0 ${60 * p}px ${140 * p}px rgba(0,0,0,.5)` : 'none'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zz})`, transformOrigin: '50% 45%', filter: bl(b)}}>
          <OffthreadVideo src={staticFile('bbkiss/base.mp4')} muted style={{width: 1080, height: 1920}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 860, background: 'linear-gradient(180deg, rgba(10,6,5,0), rgba(10,6,5,.34) 50%, rgba(10,6,5,.4))', opacity: 1 - p}} />
      </div>
      <Block a={0} b={B.hook1} top={1120} h={380}>{(q, A) => <>
        <Kick f0={A} st={q(0)}>Cho mùa lễ hội</Kick>
        <div style={{...q(1), marginTop: 10}}><Bar at={A + 7} size={90}>3 MÀU SON ĐỎ</Bar></div>
        <div style={{...q(2), marginTop: 20, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 47, lineHeight: 1.3, color: CREAM}}>Burberry Kisses Liquid Matte</div>
      </>}</Block>
      <Shade a={B.c97a} b={B.c97b} i={1} n="97" name="đỏ trầm" />
      <Shade a={B.c118a} b={B.c118b} i={2} n="118" name="đỏ cam đất" />
      <Shade a={B.c108a} b={B.c108b} i={3} n="108" name="đỏ tươi" />
      <SwLabels />
      <Block a={B.loc0} b={B.loc1} top={1150} h={330}>{(q, A) => <>
        <Kick f0={A} st={q(0)}>Đã có sẵn tại</Kick>
        <div style={{...q(1), marginTop: 8, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 86, lineHeight: 1.25, color: CREAM}}>Burberry Beauty</div>
        <div style={{...q(2), marginTop: 8}}><Bar at={A + 16} size={56} w={800}>TAKASHIMAYA</Bar></div>
      </>}</Block>
      <Block a={B.gift0} b={99} top={1090} h={430}>{(q, A) => <>
        <div style={{...q(0), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 60, lineHeight: 1.3, color: CREAM}}>Mua 1 cây son</div>
        <div style={{...q(1), marginTop: 4}}><Bar at={A + 12} size={104}>TẶNG 3 VIAL</Bar></div>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 24}}>{[0, 1, 2].map((i) => <Vial key={i} at={A + 14 + i * 6} />)}<span style={{...q(4), fontFamily: SANS, fontWeight: 700, fontSize: 46, color: CREAM, marginLeft: 16}}>nước hoa</span></div>
      </>}</Block>
      <Subs f={f} />
      <EndCard />
      {safe && <><div style={{position: 'absolute', left: 70, top: 245, width: 820, height: 1290, border: '3px solid red', boxSizing: 'border-box'}} /><div style={{position: 'absolute', left: 539, top: 0, width: 2, height: 1920, background: 'cyan'}} /></>}
    </AbsoluteFill>
  );
};
