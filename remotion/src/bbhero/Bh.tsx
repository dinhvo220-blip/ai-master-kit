// Burberry Hero khắc tên + ưu đãi cuối năm (27/12/2026) – dựa trên bbkiss
// Chữ ở dải trần trên đầu (chai + son cầm ngang ngực), riêng lúc cận chai thì xuống dưới. Căn giữa x=540.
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
const HEADS: [number, number][] = [[B.hook0, B.hook1], [B.off0, B.off1], [B.pip0, B.pip1 + 0.1], [B.loc0, B.loc1]];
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
  const size = Math.min(64, CW / (0.575 * len + 0.6));
  const o = interpolate(f, [s.e * FPS - 3, s.e * FPS], [1, 0], cl);
  return (
    <div style={{position: 'absolute', left: CX, width: CW, top: t >= B.eng0 - 0.05 && t < B.eng1 + 0.05 ? 1400 : 262, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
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
const Bar: React.FC<{at: number; children: React.ReactNode; size: number; font?: string; italic?: boolean; w?: number}> = ({at, children, size, font = SANS, italic, w = 900}) => {
  const f = useCurrentFrame(); const b = ip(f, at, 9, SW);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 0.18em', lineHeight: 1.28}}>
      <span style={{position: 'absolute', left: 0, right: 0, top: '0.06em', bottom: '0.02em', background: RED, borderRadius: 14, transform: `scaleX(${b})`, transformOrigin: 'left'}} />
      <span style={{position: 'relative', fontFamily: font, fontStyle: italic ? 'italic' : 'normal', fontWeight: w, fontSize: size, letterSpacing: '-0.015em', color: CREAM}}>{children}</span>
    </span>
  );
};

// ---------- PiP: clip thu về góc, ảnh chất son phóng lớn ----------
const PIP = {x: 86, y: 870, w: 330, h: 587};
const pipK = (f: number) => Math.min(ip(f, S(B.pip0), 14), 1 - ip(f, S(B.pip1) - 1, 11, Easing.bezier(0.5, 0, 0.2, 1)));
const PipScene: React.FC<{p: number}> = ({p}) => {
  const f = useCurrentFrame(); const A = S(B.pip0), Z = S(B.pip1);
  const c = ip(f, A + 3, 14); const k = interpolate(f, [A, Z], [1.0, 1.06], cl);
  return (
    <AbsoluteFill style={{opacity: Math.min(1, p * 1.7)}}>
      <Img src={staticFile('bbhero/pipbg.jpg')} style={{width: 1080, height: 1920}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,8,10,.55), rgba(24,8,8,.7))'}} />
      <div style={{position: 'absolute', left: 80, top: 262, width: 810, height: 560, borderRadius: 30, overflow: 'hidden', boxShadow: '0 28px 60px rgba(0,0,0,.45)', opacity: c, transform: `translateY(${(1 - c) * 60}px)`}}>
        <Img src={staticFile('bbhero/lip.jpg')} style={{width: 820, height: 607, transform: `scale(${k})`}} />
        <div style={{position: 'absolute', top: -40, bottom: -40, width: 110, left: interpolate(f, [A + 16, A + 40], [-200, 900], cl), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.4), transparent)', transform: 'skewX(-20deg)'}} />
      </div>
      <div style={{position: 'absolute', left: 452, top: 880, width: 438}}>
        <div style={{opacity: ip(f, A + 8, 12), fontFamily: SANS, fontWeight: 700, fontSize: 27, letterSpacing: '0.2em', color: HONEY}}>MUA SON BURBERRY</div>
        <div style={{marginTop: 22, opacity: ip(f, S(B.g1) - 2, 8)}}><Bar at={S(B.g1)} size={64} w={800}>GIẢM 10%</Bar></div>
        <div style={{marginTop: 30, opacity: ip(f, S(B.g2) - 2, 10), transform: `translateX(${(1 - ip(f, S(B.g2) - 2, 10)) * 34}px)`, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 60, lineHeight: 1.35, color: CREAM, whiteSpace: 'nowrap'}}>tặng 3 vial</div>
        <div style={{display: 'flex', gap: 26, marginTop: 26}}>{[0, 1, 2].map((i) => <Vial key={i} at={S(B.g2) + 3 + i * 4} />)}</div>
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
      <Img src={staticFile('bbhero/end.jpg')} style={{width: 1080, height: 1920, transform: `scale(${1.03 + ip(f, A, 70, Easing.linear) * 0.03})`}} />
      <AbsoluteFill style={{background: 'rgba(26,8,8,.52)'}} />
      <div style={{position: 'absolute', left: CX, width: CW, top: 500, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', color: CREAM}}>
        <div style={g(0)}><Kick f0={A + 5}>Burberry · cuối năm</Kick></div>
        <div style={{...g(1), fontFamily: SERIF, fontWeight: 500, fontSize: 210, lineHeight: 1.12, fontVariantNumeric: 'lining-nums', letterSpacing: '-0.03em'}}>−10%</div>
        <div style={{...g(1), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 60, lineHeight: 1.4}}>makeup &amp; nước hoa</div>
        <div style={{...g(2), marginTop: 34, fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.6, textAlign: 'center'}}>Mua son tặng 3 vial nước hoa<br />Khắc tên bằng tay lên chai</div>
        <div style={{...g(3), marginTop: 36}}><Bar at={A + 22} size={44} w={800}>Burberry Takashimaya</Bar></div>
        <div style={{...g(4), marginTop: 30, fontFamily: SANS, fontWeight: 600, fontSize: 36, color: HONEY}}>Inbox Darren để nhận contact BA</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- camera: xen kẽ zoom che chỗ cắt, đổi màu son thì đẩy + nhòe nhẹ ----------
const CUTS = D.cuts as number[];
const BIG = [CUTS[1], CUTS[2], CUTS[3], CUTS[5], CUTS[6], CUTS[7], CUTS[9]];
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

export const Bh: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const p = pipK(f); const {z, b} = cam(f);
  const sc = 1 - (1 - PIP.w / 1080) * p;
  const zz = 1 + (z - 1) * (1 - p);
  return (
    <AbsoluteFill style={{background: '#120908'}}>
      {p > 0.001 ? <PipScene p={p} /> : null}
      <div style={{position: 'absolute', left: PIP.x * p, top: PIP.y * p, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0', borderRadius: (28 / sc) * p, overflow: 'hidden', boxShadow: p > 0.01 ? `0 0 0 ${(3 / sc) * p}px #fff, 0 ${60 * p}px ${140 * p}px rgba(0,0,0,.5)` : 'none'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zz})`, transformOrigin: '50% 22%', filter: bl(b)}}>
          <OffthreadVideo src={staticFile('bbhero/base.mp4')} muted style={{width: 1080, height: 1920}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: 'linear-gradient(180deg, rgba(10,8,7,.44), rgba(10,8,7,.36) 55%, rgba(10,8,7,0))', opacity: (1 - p) * ip(f, S(B.hook1) - 4, 10, Easing.linear)}} />
        {f < S(B.hook1) ? <div style={{position: 'absolute', top: -200, bottom: -200, width: 190, left: interpolate(f, [8, 34], [-500, 1300], {...cl, easing: Easing.inOut(Easing.quad)}), background: 'linear-gradient(90deg, transparent, rgba(255,246,226,.42), transparent)', transform: 'skewX(-24deg)'}} /> : null}
      </div>
      <Block a={0} b={B.hook1 + 0.1} top={1225} h={300}>{(q, A) => <>
        <Kick f0={A} st={q(0)}>Chai Burberry này</Kick>
        <div style={{...q(1), marginTop: 4, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 92, lineHeight: 1.25, color: CREAM}}>Darren khắc</div>
        <div style={{...q(2), marginTop: 6}}><Bar at={A + 7} size={56}>HOÀN TOÀN BẰNG TAY</Bar></div>
      </>}</Block>
      <Block a={B.off0} b={B.off1} top={246} h={250}>{(q, A) => <>
        <div style={{...q(0), fontFamily: SERIF, fontWeight: 500, fontSize: 176, lineHeight: 1, color: CREAM, fontVariantNumeric: 'lining-nums', letterSpacing: '-0.03em', textShadow: '0 6px 30px rgba(0,0,0,.5)'}}>−10%</div>
        <div style={{...q(2), marginTop: 2}}><Bar at={A + 20} size={46} w={800}>Toàn bộ makeup &amp; nước hoa</Bar></div>
      </>}</Block>
      <Block a={B.loc0} b={B.loc1} top={246} h={230}>{(q, A) => <>
        <div style={{...q(0), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 88, lineHeight: 1.2, color: CREAM}}>Burberry</div>
        <div style={{...q(1), marginTop: 2}}><Bar at={A + 10} size={66} w={800}>TAKASHIMAYA</Bar></div>
      </>}</Block>
      <Subs f={f} />
      <EndCard />
      {safe && <><div style={{position: 'absolute', left: 70, top: 245, width: 820, height: 1290, border: '3px solid red', boxSizing: 'border-box'}} /><div style={{position: 'absolute', left: 539, top: 0, width: 2, height: 1920, background: 'cyan'}} /></>}
    </AbsoluteFill>
  );
};
