// Dynamic Text Overlay – review 3 chai (19/12/2026)
// Pop-up (mở đầu) -> Word-by-word (phụ đề) -> Highlight Swipe (từ khóa) + PiP thu nhỏ clip để chèn ảnh chính hãng.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Img, staticFile, useCurrentFrame, interpolate, Easing, spring, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';

const FPS = 30;
const SAFE = {l: 70, r: 190, t: 245, b: 385};
const CX = SAFE.l + (1080 - SAFE.l - SAFE.r) / 2; // 480
const SANS = 'Be Vietnam Pro';
const SERIF = 'Noto Serif Display';
type Sec = 'cut' | 'adp' | 'hero' | 'gold';
const PAL: Record<Sec, {bar: string; ink: string; acc: string; soft: string}> = {
  cut: {bar: '#E7C68C', ink: '#2A1C10', acc: '#8A5A2B', soft: '#F3E7D3'},
  adp: {bar: '#2E57E6', ink: '#FFFFFF', acc: '#1F3FBF', soft: '#E6ECFB'},
  hero: {bar: '#D49A5A', ink: '#24140A', acc: '#8B4E1F', soft: '#F3E6D8'},
  gold: {bar: '#F2D49B', ink: '#1E1712', acc: '#9A7330', soft: '#F6EEDF'},
};
const IN = Easing.bezier(0.16, 1, 0.3, 1);
const OUTE = Easing.bezier(0.7, 0, 0.84, 0);
const bl = (x: number) => (x > 0.05 ? `blur(${x.toFixed(2)}px)` : 'none');
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

let serifLoaded = false;
const VI = 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB';
const loadSerif = () => {
  if (serifLoaded) return; serifLoaded = true;
  const h = delayRender('serif');
  const fs: [string, string, string][] = [];
  for (const st of ['normal', 'italic']) for (const sub of ['latin', 'latin-ext', 'vietnamese']) fs.push([`noto-serif-display-${sub}-wght-${st}.woff2`, st, sub]);
  Promise.all(fs.map(([f, st, sub]) => new FontFace(SERIF, `url(${staticFile('fonts/' + f)}) format('woff2')`, {weight: '100 900', style: st, ...(sub === 'vietnamese' ? {unicodeRange: VI} : {})}).load().then((ff) => (document as any).fonts.add(ff))))
    .then(() => continueRender(h)).catch(() => continueRender(h));
};

type W = {t: string; s: number; k: number};
type Sub = {s: number; e: number; sec: Sec; w: W[]};
type Head = {s: number; e: number; kind: 'hook' | 'sec' | 'cta'; small?: string; big?: string; tail?: string; num?: string; brand?: string; name?: string; sec?: Sec};
type Pip = {s: number; e: number; img: string; fit: string; sec: Sec; num?: string; kicker: string; title: string; chips: string[]; chipAt?: number[]};
type D = {frames: number; subs: Sub[]; heads: Head[]; pips: Pip[]};

// tiến độ vào/ra của một khối theo giây
const life = (f: number, s: number, e: number, inF = 10, outF = 8) => {
  const a = interpolate(f, [s * FPS, s * FPS + inF], [0, 1], {...cl, easing: IN});
  const b = interpolate(f, [e * FPS - outF, e * FPS], [1, 0], {...cl, easing: OUTE});
  return Math.min(a, b);
};

// ---------- PiP ----------
const PIP_R = {x: 86, y: 262, w: 360, h: 640};
const pipP = (f: number, pips: Pip[]) => {
  let best = 0; let cur: Pip | null = null;
  for (const p of pips) {
    const v = life(f, p.s, p.e, 13, 11);
    if (v > best) {best = v; cur = p;}
  }
  return {p: best, cur};
};

// ---------- Highlight Swipe word ----------
const SwipeWord: React.FC<{w: W; f: number; sec: Sec; size: number; prevK: boolean; nextK: boolean}> = ({w, f, sec, size, prevK, nextK}) => {
  const t0 = w.s * FPS - 1;
  const ap = interpolate(f, [t0, t0 + 5], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const pal = PAL[sec];
  const bar = w.k ? interpolate(f, [t0 + 1, t0 + 8], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)}) : 0;
  const onBar = bar > 0.45;
  return (
    <span style={{position: 'relative', display: 'inline-block', opacity: ap, transform: `translateY(${(1 - ap) * 16}px)`, filter: bl((1 - ap) * 6), padding: w.k ? '0 0.12em' : 0, marginLeft: w.k && prevK ? '-0.3em' : 0}}>
      {w.k ? <span style={{position: 'absolute', left: prevK ? 0 : '-0.04em', right: nextK ? '-0.32em' : '-0.04em', top: '0.12em', bottom: '0.02em', background: pal.bar, borderRadius: 10, transform: `scaleX(${bar}) skewX(-6deg)`, transformOrigin: 'left center', boxShadow: '0 6px 18px rgba(0,0,0,.25)'}} /> : null}
      <span style={{position: 'relative', color: onBar ? pal.ink : '#fff', WebkitTextStroke: onBar ? '0px transparent' : `${size * 0.14}px rgba(18,12,8,.88)`, paintOrder: 'stroke fill'}}>{w.t}</span>
    </span>
  );
};

const Subtitle: React.FC<{d: D; f: number; top: number}> = ({d, f, top}) => {
  const t = f / FPS;
  const sb = d.subs.find((s) => t >= s.s - 0.05 && t < s.e);
  if (!sb) return null;
  // một thông điệp chính: ẩn phụ đề khi headline hiện
  for (const h of d.heads) if (t >= h.s - 0.1 && t < h.e) return null;
  const txt = sb.w.map((w) => w.t).join(' ');
  const size = Math.min(64, 780 / (0.64 * txt.length + 0.9));
  const out = interpolate(f, [sb.e * FPS - 4, sb.e * FPS], [1, 0], cl);
  return (
    <div style={{position: 'absolute', left: SAFE.l, right: SAFE.r, top, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: out, filter: bl((1 - out) * 6)}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: size, whiteSpace: 'nowrap', letterSpacing: '-0.01em', textShadow: '0 4px 18px rgba(0,0,0,.35)', display: 'flex', gap: size * 0.26}}>
        {sb.w.map((w, i) => <SwipeWord key={i} w={w} f={f} sec={sb.sec} size={size} prevK={i > 0 && !!sb.w[i - 1].k && !!w.k} nextK={i < sb.w.length - 1 && !!sb.w[i + 1].k && !!w.k} />)}
      </div>
    </div>
  );
};

// ---------- Pop-up headline ----------
const popS = (f: number, at: number) => spring({frame: f - at, fps: FPS, config: {damping: 12, stiffness: 170, mass: 0.8}});
const Headline: React.FC<{h: Head; f: number}> = ({h, f}) => {
  const s0 = h.s * FPS; const e0 = h.e * FPS;
  if (f < s0 - 1 || f > e0) return null;
  const ex = interpolate(f, [e0 - 8, e0], [0, 1], {...cl, easing: OUTE});
  const line = (i: number) => {const v = popS(f, s0 + i * 4); return {opacity: Math.min(1, v * 1.4) * (1 - ex), transform: `scale(${0.55 + 0.45 * v + ex * 0.06})`, filter: bl((1 - Math.min(1, v)) * 8 + ex * 10)};};
  const pal = PAL[h.sec || 'gold'];
  const drift = interpolate(f, [s0, e0], [0, 1]);
  const glow = 'drop-shadow(0 6px 26px rgba(0,0,0,.45))';
  if (h.kind === 'sec') {
    const bar = interpolate(f, [s0 + 10, s0 + 18], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)});
    return (
      <div style={{position: 'absolute', left: SAFE.l, right: SAFE.r, top: 1010, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${-drift * 10}px) scale(${1 + drift * 0.03})`, filter: glow}}>
        <div style={{...line(0), display: 'flex', alignItems: 'center', gap: 18}}>
          <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 64, color: pal.bar}}>{h.num}</span>
          <span style={{width: 60, height: 2, background: '#fff'}} />
          <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 32, color: '#fff', letterSpacing: interpolate(f, [s0, s0 + 22], [0.5, 0.22], {...cl, easing: IN}) + 'em'}}>{h.brand}</span>
        </div>
        <div style={{...line(1), position: 'relative', marginTop: -6}}>
          <span style={{position: 'absolute', left: -20, right: -20, top: '38%', height: '42%', background: pal.bar, borderRadius: 10, transform: `scaleX(${bar}) skewX(-6deg)`, transformOrigin: 'left', opacity: 0.95}} />
          <span style={{position: 'relative', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 168, color: '#fff', lineHeight: 1.08, WebkitTextStroke: '0px', textShadow: '0 6px 30px rgba(0,0,0,.4)'}}>{h.name}</span>
        </div>
      </div>
    );
  }
  const big = h.big || '';
  const bigSize = Math.min(150, 820 / (0.66 * big.length));
  const bar = interpolate(f, [s0 + 12, s0 + 20], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  return (
    <div style={{position: 'absolute', left: SAFE.l, right: SAFE.r, top: h.kind === 'hook' ? 1000 : 1030, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${-drift * 10}px) scale(${1 + drift * 0.03})`, filter: glow}}>
      <div style={{...line(0), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 52, color: '#fff'}}>{h.small}</div>
      <div style={{...line(1), position: 'relative', marginTop: 4}}>
        <span style={{position: 'absolute', left: -24, right: -24, top: '16%', bottom: '8%', background: PAL.gold.bar, borderRadius: 14, transform: `scaleX(${bar}) skewX(-6deg)`, transformOrigin: 'left'}} />
        <span style={{position: 'relative', fontFamily: SANS, fontWeight: 900, fontSize: bigSize, letterSpacing: '-0.02em', lineHeight: 1.12, color: bar > 0.5 ? PAL.gold.ink : '#fff'}}>{big}</span>
      </div>
      <div style={{...line(2), marginTop: 14, fontFamily: SANS, fontWeight: 600, fontSize: 38, color: '#fff', letterSpacing: '0.01em', padding: '8px 24px', borderRadius: 40, background: 'rgba(20,14,10,.45)', border: '1px solid rgba(255,255,255,.35)'}}>{h.tail}</div>
    </div>
  );
};

// ---------- Màn PiP: nền + thẻ ảnh + chữ ----------
const PipScene: React.FC<{pp: Pip; p: number; f: number}> = ({pp, p, f}) => {
  const pal = PAL[pp.sec];
  const s0 = pp.s * FPS;
  const k = interpolate(f, [s0, pp.e * FPS], [1.0, 1.06]);
  const cardIn = interpolate(f, [s0 + 3, s0 + 16], [0, 1], {...cl, easing: IN});
  const info = (i: number) => interpolate(f, [s0 + 8 + i * 5, s0 + 20 + i * 5], [0, 1], {...cl, easing: IN});
  const cx = PIP_R.x + PIP_R.w + 22; const cw = 1080 - SAFE.r - cx;
  const imgs = pp.img === 'trio' ? ['cut_bottle.jpg', 'adp_bottle.jpg', 'hero_bottle.jpg'] : [pp.img];
  const ch = imgs.length === 1 ? PIP_R.h : (PIP_R.h - 2 * 16) / 3;
  return (
    <AbsoluteFill style={{opacity: p}}>
      <AbsoluteFill style={{background: pal.soft}} />
      <Img src={staticFile('dto/img/bg_' + imgs[0])} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: 0.45, transform: `scale(${1 + (k - 1) * 0.5})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,255,255,.15), rgba(255,255,255,.55) 60%, rgba(255,255,255,.3))'}} />
      {imgs.map((im, i) => {
        const ci = interpolate(f, [s0 + 3 + i * 5, s0 + 16 + i * 5], [0, 1], {...cl, easing: IN});
        return (
          <div key={i} style={{position: 'absolute', left: cx, top: PIP_R.y + i * (ch + 16), width: cw, height: ch, borderRadius: 26, overflow: 'hidden', background: '#fff', boxShadow: '0 24px 60px rgba(40,25,10,.22)', opacity: ci, transform: `translateX(${(1 - ci) * 70}px)`, filter: bl((1 - ci) * 10)}}>
            <Img src={staticFile('dto/img/' + im)} style={{width: '100%', height: '100%', objectFit: pp.fit === 'cover' ? 'cover' : 'contain', transform: `scale(${k * (pp.fit === 'cover' ? 1.02 : pp.fit === 'trio' ? 1.55 : 0.96)})`}} />
            {/* vệt sáng quét qua thẻ */}
            <div style={{position: 'absolute', top: -40, bottom: -40, width: 90, left: interpolate(f, [s0 + 14 + i * 5, s0 + 32 + i * 5], [-140, cw + 60], cl), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent)', transform: 'skewX(-20deg)'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: SAFE.l + 16, right: SAFE.r, top: PIP_R.y + PIP_R.h + 44}}>
        <div style={{opacity: info(0), transform: `translateY(${(1 - info(0)) * 20}px)`, display: 'flex', alignItems: 'center', gap: 16}}>
          {pp.num ? <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 56, color: pal.acc}}>{pp.num}</span> : null}
          <span style={{width: 46, height: 2, background: pal.acc}} />
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.2em', textTransform: 'uppercase', color: pal.acc}}>{pp.kicker}</span>
        </div>
        <div style={{opacity: info(1), transform: `translateY(${(1 - info(1)) * 24}px)`, filter: bl((1 - info(1)) * 8), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: Math.min(104, 780 / (0.53 * pp.title.length)), whiteSpace: 'nowrap', color: '#1E1712', lineHeight: 1.1, marginTop: 4}}>{pp.title}</div>
        <div style={{display: 'flex', gap: 14, marginTop: 18, flexWrap: 'nowrap'}}>
          {pp.chips.map((c, i) => {
            const at = pp.chipAt ? pp.chipAt[i] * FPS : s0 + 18 + i * 6;
            const v = interpolate(f, [at, at + 8], [0, 1], {...cl, easing: IN});
            const fill = interpolate(f, [at + 3, at + 11], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)});
            return (
              <span key={i} style={{position: 'relative', overflow: 'hidden', opacity: v, transform: `translateY(${(1 - v) * 18}px) scale(${0.9 + 0.1 * v})`, padding: '10px 22px', borderRadius: 40, border: `2px solid ${pal.acc}`, fontFamily: SANS, fontWeight: 700, fontSize: 30, whiteSpace: 'nowrap'}}>
                <span style={{position: 'absolute', inset: 0, background: pal.bar, transform: `scaleX(${fill})`, transformOrigin: 'left'}} />
                <span style={{position: 'relative', color: fill > 0.5 ? pal.ink : pal.acc}}>{c}</span>
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Dto: React.FC<{d: D}> = ({d}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const t = f / FPS;
  const {p, cur} = pipP(f, d.pips);
  // camera: Ken Burns chậm + nhịp phóng nhẹ theo câu
  const kb = 1.0 + 0.0175 * (1 - Math.cos((2 * Math.PI * t) / 14)); // dao động mượt, không nhảy
  const ease = (x: number) => x * x * (3 - 2 * x);
  const k = 1 + (kb - 1) * (1 - p);
  const vx = PIP_R.x * ease(p); const vy = PIP_R.y * ease(p);
  const sc = 1 - (1 - PIP_R.w / 1080) * ease(p);
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {cur && p > 0.001 ? <PipScene pp={cur} p={Math.min(1, p * 1.6)} f={f} /> : null}
      <div style={{position: 'absolute', left: vx, top: vy, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0', borderRadius: (28 / sc) * p, overflow: 'hidden', boxShadow: p > 0.01 ? `0 ${30 * p}px ${80 * p}px rgba(30,20,10,${0.35 * p})` : 'none', border: p > 0.01 ? `${(4 / sc) * p}px solid rgba(255,255,255,${p})` : 'none'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: '50% 30%'}}>
          <OffthreadVideo src={staticFile('dto/src.mp4')} muted style={{width: 1080, height: 1920}} />
        </div>
        {/* tối nhẹ đáy để chữ trắng nổi */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 900, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.28) 55%, rgba(0,0,0,.35))', opacity: 1 - p}} />
      </div>
      {d.heads.map((h, i) => {const v = life(f, h.s, h.e, 10, 8); return v > 0 ? <div key={'g' + i} style={{position: 'absolute', left: 0, right: 0, top: 860, height: 640, background: 'radial-gradient(ellipse 60% 50% at 44% 50%, rgba(12,8,5,.55), rgba(12,8,5,0) 70%)', opacity: v}} /> : null;})}
      {d.heads.map((h, i) => <Headline key={i} h={h} f={f} />)}
      <Subtitle d={d} f={f} top={p > 0.5 ? 1395 : 1370} />
    </AbsoluteFill>
  );
};
