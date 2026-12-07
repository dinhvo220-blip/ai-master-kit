// escentials Holiday pop-up – My Top Xmas Scent (07/12/2026): chữ đổi mượt đa dạng (nhòe ngang, mask, rise)
// + đoạn quà tặng 47–62 s: nền mờ tối, thẻ quà có ảnh (quả châu, cây thông, chai vẽ custom).
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, Easing, interpolate, random, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 2177;
const SAFE = {l: 70, r: 190, t: 245, b: 385};
const CX = SAFE.l; const CW = 1080 - SAFE.l - SAFE.r; // 820, tâm x=480
const GOLD = '#E9CF9E';
const SANS = 'Be Vietnam Pro';
const SERIF = 'NSD';
const SH = '0 2px 4px rgba(0,0,0,.45), 0 0 22px rgba(0,0,0,.40)';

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

// hiện / ẩn mềm: fade + trượt nhẹ + nhòe
const vis = (f: number, a: number, b: number, inF = 12, outF = 10, dy = 14) => {
  const i = interpolate(f, [a, a + inF], [0, 1], {...cl, easing: EIN});
  const o = interpolate(f, [b - outF, b], [1, 0], {...cl, easing: EOUT});
  const p = Math.min(i, o);
  return {opacity: p, transform: `translateY(${(1 - i) * dy - (1 - o) * 6}px)`, filter: `blur(${(1 - p) * 8}px)`};
};
const S = (s: number) => Math.round(s * FPS);

const Reveal: React.FC<{at: number; until?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, until = 1e9, children, style}) => {
  const f = useCurrentFrame();
  return <div style={{...style, ...vis(f, S(at), S(until), 10, 8, 10)}}>{children}</div>;
};

const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: '0.26em', color: GOLD, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{children}</div>
);
const Hair: React.FC<{w?: number}> = ({w = 90}) => <div style={{width: w, height: 1.5, background: GOLD, opacity: 0.85, margin: '16px auto'}} />;

// Khối chữ (không nền) ở dải tiêu đề + dải tối mờ phía trên để chữ đọc được trên tường vàng
const TopBlock: React.FC<{a: number; b: number; top?: number; children: React.ReactNode}> = ({a, b, top = 270, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  const v = vis(f, S(a), S(b));
  return (
    <>
      <AbsoluteFill style={{opacity: v.opacity * 0.9, background: 'linear-gradient(180deg, rgba(8,6,4,.72) 0%, rgba(8,6,4,.62) 18%, rgba(8,6,4,.30) 27%, rgba(8,6,4,0) 36%)'}} />
      <div style={{position: 'absolute', left: CX, width: CW, top, textAlign: 'center', ...v}}>{children}</div>
    </>
  );
};

const Main: React.FC<{children: React.ReactNode; size?: number; italic?: boolean}> = ({children, size = 84, italic}) => (
  <div style={{fontFamily: SERIF, fontWeight: 500, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.08, color: '#fff', textShadow: SH, letterSpacing: '-0.01em', fontVariantNumeric: 'lining-nums', whiteSpace: 'nowrap'}}>{children}</div>
);
const Small: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 34, color = 'rgba(255,255,255,.95)'}) => (
  <div style={{fontFamily: SANS, fontWeight: 400, fontSize: size, color, textShadow: SH, whiteSpace: 'nowrap'}}>{children}</div>
);

// Ô đổi chữ mượt (crossfade) theo mốc thời gian
const Swap: React.FC<{items: [number, number, React.ReactNode][]; h: number}> = ({items, h}) => (
  <div style={{position: 'relative', height: h}}>
    {items.map(([a, b, n], i) => (
      <Reveal key={i} at={a} until={b} style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center'}}>{n}</Reveal>
    ))}
  </div>
);

const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{border: `1.5px solid ${GOLD}`, borderRadius: 999, padding: '8px 26px', fontFamily: SANS, fontWeight: 600, fontSize: 34, color: '#fff', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em', whiteSpace: 'nowrap', background: 'rgba(0,0,0,.18)'}}>{children}</div>
);
const Pin: React.FC = () => (
  <svg width="22" height="28" viewBox="0 0 22 28" style={{marginRight: 10, flex: 'none'}}>
    <path d="M11 1.5C5.8 1.5 1.8 5.5 1.8 10.6c0 6.6 9.2 15.9 9.2 15.9s9.2-9.3 9.2-15.9C20.2 5.5 16.2 1.5 11 1.5z" fill="none" stroke={GOLD} strokeWidth="2" />
    <circle cx="11" cy="10.5" r="3.2" fill={GOLD} />
  </svg>
);

// Thẻ kính tối tinh tế cho phần thông tin (check-in, giờ, địa điểm)
const Card: React.FC<{a: number; b: number; top?: number; children: React.ReactNode}> = ({a, b, top = 262, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  const v = vis(f, S(a), S(b), 14, 12, 18);
  return (
    <div style={{position: 'absolute', left: CX + 40, width: CW - 80, top, ...v}}>
      <div style={{background: 'rgba(14,11,8,.66)', border: '1px solid rgba(233,207,158,.55)', borderRadius: 26, padding: '24px 30px 26px', textAlign: 'center', boxShadow: '0 12px 40px rgba(0,0,0,.25)'}}>{children}</div>
    </div>
  );
};

// Phụ đề 1 dòng
const renderRich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color: '#F3DDB0'}}>{p}</span> : <span key={i}>{p}</span>));
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {(SUBS as {s: number; e: number; t: string}[]).map((s, i) => {
        const a = S(s.s) + 1, b = S(s.e) + 1;
        if (f < a - 1 || f > b + 4) return null;
        const pi = interpolate(f, [a, a + 5], [0, 1], {...cl, easing: EIN});
        const po = interpolate(f, [b - 1, b + 3], [1, 0], cl);
        const p = Math.min(pi, po);
        const len = s.t.replace(/\*/g, '').length;
        const fs = Math.min(46, Math.floor(CW / (0.55 * len)));
        return (
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: 1418, textAlign: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, color: '#fff', whiteSpace: 'nowrap', letterSpacing: '-0.005em',
            WebkitTextStroke: '7px rgba(10,8,6,.55)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            {renderRich(s.t)}
          </div>
        );
      })}
    </>
  );
};


// ===== Chữ đổi mượt kiểu "nhòe ngang" (skill 6i): vào 9f co vệt nhòe, giữa trôi nhẹ, ra giãn + nhòe, chồng 3f =====
const Smear: React.FC<{a: number; b: number; dir?: 1 | -1; children: React.ReactNode; id: string}> = ({a, b, dir = 1, children, id}) => {
  const f = useCurrentFrame();
  const A = S(a), B = S(b);
  if (f < A - 1 || f > B + 10) return null;
  const pin = interpolate(f, [A, A + 9], [0, 1], {...cl, easing: Easing.out(Easing.exp)});
  const pout = interpolate(f, [B - 3, B + 7], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const drift = interpolate(f, [A, B], [0, 14 * dir], cl);
  const sx = 1 + (1 - pin) * 0.35 + pout * 0.55;
  const blur = (1 - pin) * 60 + pout * 80;
  const op = Math.min(pin * 1.4, 1) * (1 - pout);
  const tx = (1 - pin) * 60 * dir + drift + pout * 40 * dir;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateX(${tx}px) scaleX(${sx}) scale(${1 + interpolate(f, [A, B], [0, 0.035], cl)})`, filter: blur > 0.5 ? `url(#${id})` : undefined}}>
      <svg width="0" height="0" style={{position: 'absolute'}}><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      {children}
    </div>
  );
};
const SmearSwap: React.FC<{items: [number, number, React.ReactNode][]; h: number; k: string}> = ({items, h, k}) => (
  <div style={{position: 'relative', height: h}}>
    {items.map(([a, b, n], i) => <Smear key={i} id={`${k}${i}`} a={a} b={b} dir={i % 2 ? -1 : 1}>{n}</Smear>)}
  </div>
);
// Mask-slide: chữ trồi lên qua mép che
const MaskUp: React.FC<{at: number; children: React.ReactNode; d?: number}> = ({at, children, d = 0}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [S(at) + d, S(at) + d + 14], [0, 1], {...cl, easing: EIN});
  return <div style={{overflow: 'hidden', paddingBottom: 8}}><div style={{transform: `translateY(${(1 - p) * 110}%)`}}>{children}</div></div>;
};
// Tracking expand cho kicker brand
const Track: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [S(at), S(at) + 20], [0, 1], {...cl, easing: EIN});
  return (
    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: `${0.6 - p * 0.34}em`, color: GOLD, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap', opacity: p}}>{children}</div>
  );
};
const Row: React.FC<{items: [number, string][]; size?: number}> = ({items, size = 32}) => (
  <div style={{display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'nowrap'}}>
    {items.map(([t, s], i) => <Reveal key={i} at={t}><div style={{border: `1.5px solid ${GOLD}`, borderRadius: 999, padding: '7px 22px', fontFamily: SANS, fontWeight: 600, fontSize: size, color: '#fff', whiteSpace: 'nowrap', background: 'rgba(0,0,0,.22)'}}>{s}</div></Reveal>)}
  </div>
);

// ===== Đoạn quà tặng: nền mờ tối =====
const GA = 46.95, GB = 62.25;
const BlurBG: React.FC = () => {
  const f = useCurrentFrame();
  const p = Math.min(interpolate(f, [S(GA) - 2, S(GA) + 10], [0, 1], {...cl, easing: EIN}), interpolate(f, [S(62.27), S(62.27) + 6], [1, 0], {...cl, easing: EOUT}));
  if (p <= 0) return null;
  return (
    <AbsoluteFill style={{opacity: p}}>
      {/* nền mờ tối render sẵn bằng ffmpeg (bg_blur.mp4 bắt đầu ở 46.6 s) – CSS blur lớn làm Chrome lỗi khung hình (nhân ô) */}
      <Sequence from={S(46.6)}><OffthreadVideo src={staticFile('eschol/bg_blur.mp4')} muted /></Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 38%, rgba(120,60,30,.22) 0%, rgba(0,0,0,.35) 70%)'}} />
    </AbsoluteFill>
  );
};
// bụi vàng bokeh trôi chậm
const Bokeh: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const p = Math.min(interpolate(f, [S(a), S(a) + 15], [0, 1], cl), interpolate(f, [S(b) - 12, S(b)], [1, 0], cl));
  if (p <= 0) return null;
  const pts = Array.from({length: 16}, (_, i) => ({x: random(`bx${i}`) * 1080, y: random(`by${i}`) * 1300 + 150, r: 6 + random(`br${i}`) * 18, s: 0.3 + random(`bs${i}`) * 0.7}));
  return (
    <AbsoluteFill style={{opacity: p * 0.5}}>
      {pts.map((q, i) => {
        const y = q.y - ((f * q.s) % 300); const tw = 0.5 + 0.5 * Math.sin(f / 14 + i);
        return <div key={i} style={{position: 'absolute', left: q.x, top: y, width: q.r * 2, height: q.r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,214,150,${0.55 * tw}) 0%, rgba(255,214,150,0) 70%)`}} />;
      })}
    </AbsoluteFill>
  );
};

type Enter = 'zoom' | 'push' | 'rise';
const GiftCard: React.FC<{a: number; b: number; enter: Enter; exit: Enter; n: string; date: string; title: React.ReactNode; sub: string; img: React.ReactNode}> = ({a, b, enter, exit, n, date, title, sub, img}) => {
  const f = useCurrentFrame();
  const A = S(a), B = S(b);
  if (f < A - 5 || f > B + 15) return null;
  const IO = Easing.bezier(0.65, 0, 0.35, 1);
  const pi = enter === 'push' ? interpolate(f, [A - 4, A + 14], [0, 1], {...cl, easing: IO}) : interpolate(f, [A, A + 16], [0, 1], {...cl, easing: EIN});
  const po = exit === 'push' ? interpolate(f, [B - 4, B + 14], [0, 1], {...cl, easing: IO}) : interpolate(f, [B - 4, B + 12], [0, 1], {...cl, easing: Easing.bezier(0.55, 0, 0.75, 0.2)});
  let tx = 0, ty = 0, sc = 1, blur = 0, op = 1;
  if (enter === 'zoom') { sc *= 0.88 + 0.12 * pi; blur += (1 - pi) * 18; op *= pi; }
  if (enter === 'push') { tx += (1 - pi) * 1080; }
  if (enter === 'rise') { ty += (1 - pi) * 220; op *= pi; blur += (1 - pi) * 12; }
  if (exit === 'push') { tx -= po * 1080; }
  if (exit === 'rise') { ty -= po * 160; op *= 1 - po; blur += po * 12; }
  if (exit === 'zoom') { sc *= 1 + po * 0.08; op *= 1 - po; blur += po * 14; }
  const kb = interpolate(f, [A, B], [1, 1.07], cl);
  return (
    <div style={{position: 'absolute', left: CX, width: CW, top: 268, textAlign: 'center', opacity: op, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
      <Track at={a + 0.1}>Quà tặng {n} / 03</Track>
      <Hair w={70} />
      <MaskUp at={a} d={4}><Main size={96}>{date}</Main></MaskUp>
      <div style={{height: 22}} />
      <div style={{position: 'relative', width: 560, height: 610, margin: '0 auto', borderRadius: 30, overflow: 'hidden', border: `1.5px solid rgba(233,207,158,.7)`, boxShadow: '0 24px 60px rgba(0,0,0,.45)'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${kb})`}}>{img}</div>
        <ImgReveal a={a} />
      </div>
      <div style={{height: 26}} />
      <MaskUp at={a + 0.25}><Main size={50}>{title}</Main></MaskUp>
      <div style={{height: 8}} />
      <Reveal at={a + 0.5}><Small size={32} color="rgba(255,255,255,.9)">{sub}</Small></Reveal>
    </div>
  );
};
// vệt sáng lướt qua ảnh khi vào
const ImgReveal: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [S(a) + 6, S(a) + 26], [-0.4, 1.4], cl);
  return <div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, transparent ${p * 100 - 18}%, rgba(255,240,210,.45) ${p * 100}%, transparent ${p * 100 + 18}%)`, mixBlendMode: 'screen'}} />;
};
const Photo: React.FC<{src: string; pos?: string}> = ({src, pos = 'center'}) => <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />;
// nét cọ vàng vẽ dần trên chai (minh hoạ vẽ custom)
const Brush: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [S(a) + 10, S(a) + 40], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const d = 'M150 430 C 200 360, 260 470, 310 400 S 400 330, 420 400 M 190 470 C 250 450, 330 500, 400 455';
  const stars = [[160, 360], [430, 370], [300, 330]];
  return (
    <svg viewBox="0 0 560 610" style={{position: 'absolute', inset: 0}}>
      <path d={d} fill="none" stroke="#F3D79A" strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} style={{filter: 'drop-shadow(0 0 6px rgba(255,210,140,.9))'}} />
      {stars.map(([x, y], i) => {
        const s = interpolate(f, [S(a) + 30 + i * 4, S(a) + 40 + i * 4], [0, 1], cl) * (0.75 + 0.25 * Math.sin(f / 5 + i));
        return <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" fill="#FFF1C9" />;
      })}
    </svg>
  );
};

export const Es: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('eschol/src.mp4')} muted />

      {/* 1. Hook */}
      <TopBlock a={0.15} b={4.75}>
        <Track at={0.15}>The escentials Holiday</Track>
        <Hair />
        <MaskUp at={0.3}><Main size={82}>Chạm ngõ tuyệt tác</Main></MaskUp>
        <div style={{height: 26}} /><MaskUp at={0.3} d={5}><Main size={46} italic>nhà hương niche mùa lễ hội</Main></MaskUp>
      </TopBlock>

      {/* 2. Lần đầu tiên – 3 nhà hương */}
      <TopBlock a={5.1} b={10.3}>
        <Kicker>Lần đầu tiên</Kicker>
        <Hair />
        <SmearSwap k="s2" h={96} items={[[5.1, 7.6, <Main size={80}>3 nhà hương <i style={{fontWeight: 400}}>niche</i></Main>], [7.6, 1e9, <Main size={68} italic>chung một pop-up</Main>]]} />
        <div style={{height: 8}} />
        <Row size={28} items={[[6.4, 'Acqua di Parma'], [6.9, 'Frédéric Malle'], [7.4, 'Amouage']]} />
      </TopBlock>

      {/* 3. Acqua di Parma */}
      <TopBlock a={10.45} b={21.45}>
        <Track at={10.45}>01 · Acqua di Parma</Track>
        <Hair />
        <SmearSwap k="s3" h={92} items={[
          [10.45, 14.8, <Main size={70} italic>tinh thần sống kiểu Ý</Main>],
          [14.8, 18.5, <Main size={76}>Holiday <i style={{fontWeight: 400}}>Collection</i></Main>],
          [18.5, 1e9, <Main size={70} italic>hộp quà rực rỡ</Main>],
        ]} />
        <div style={{height: 8}} />
        <Swap h={56} items={[
          [12.0, 14.8, <Row size={30} items={[[13.5, 'Thanh lịch'], [14.2, 'Tinh tế']]} />],
          [14.8, 18.5, <Row size={30} items={[[16.15, 'Set quà'], [16.8, 'Nến thơm'], [17.4, 'Tinh dầu khuếch tán']]} />],
        ]} />
      </TopBlock>

      {/* 4. Frédéric Malle */}
      <TopBlock a={21.55} b={30.6}>
        <Track at={21.55}>02 · Frédéric Malle</Track>
        <Hair />
        <SmearSwap k="s4" h={92} items={[
          [21.55, 25.8, <Main size={76}>Portrait <i style={{fontWeight: 400}}>of a Lady</i></Main>],
          [25.8, 29.4, <Main size={64} italic>nhân vật chính đêm Noel</Main>],
          [29.4, 1e9, <Main size={70} italic>cực kỳ quyến rũ</Main>],
        ]} />
        <div style={{height: 8}} />
        <Swap h={56} items={[[25.8, 29.4, <Row size={30} items={[[26.1, 'Hoa hồng đỏ'], [27.1, 'Hoắc hương'], [28.3, 'Trầm & gỗ']]} />]]} />
      </TopBlock>

      {/* 5. Amouage Guidance */}
      <TopBlock a={30.7} b={44.25}>
        <Track at={30.7}>03 · Amouage</Track>
        <Hair />
        <SmearSwap k="s5" h={92} items={[
          [30.7, 32.3, <Main size={84}>Guidance</Main>],
          [32.3, 34.7, <Main size={70} italic>mùi Noel đóng chai</Main>],
          [34.7, 40.75, <Main size={84}>Guidance</Main>],
          [40.75, 1e9, <Main size={70} italic>lưu hương khỏi bàn</Main>],
        ]} />
        <div style={{height: 8}} />
        <Swap h={56} items={[
          [34.7, 37.3, <Row size={30} items={[[35.7, 'Lê ngọt'], [36.4, 'Hạt phỉ']]} />],
          [37.3, 40.75, <Row size={30} items={[[37.9, 'Trầm hương'], [38.5, 'Vanilla']]} />],
          [40.75, 1e9, <Row size={30} items={[[42.8, 'Hợp tiệc tối']]} />],
        ]} />
      </TopBlock>

      {/* 6. Dẫn vào quà tặng */}
      <TopBlock a={44.3} b={46.9}>
        <Kicker>Ghé pop-up dịp này</Kicker>
        <Hair />
        <MaskUp at={44.35}><Main size={76} italic>nhận quà mùa lễ hội</Main></MaskUp>
      </TopBlock>

      {/* 7. Quà tặng – nền mờ tối + thẻ ảnh */}
      <BlurBG />
      <Bokeh a={GA} b={GB} />
      <GiftCard a={47.0} b={52.75} enter="zoom" exit="push" n="01" date="15 – 24.12"
        title={<>Check-in nhận <i style={{fontWeight: 400}}>quả châu</i></>} sub="kèm ảnh in cá nhân siêu xinh"
        img={<Photo src="eschol/ornament.jpg" pos="50% 55%" />} />
      <GiftCard a={52.75} b={57.05} enter="push" exit="rise" n="02" date="15 – 20.12"
        title={<>Hoá đơn từ <i style={{fontWeight: 400}}>6 triệu</i></>} sub="tặng 1 cây thông mini"
        img={<><Photo src="eschol/tree1.jpg" pos="50% 45%" /><div style={{position: 'absolute', right: 18, bottom: 18, width: 170, height: 210, borderRadius: 18, overflow: 'hidden', border: '1.5px solid rgba(233,207,158,.8)', transform: 'rotate(4deg)', boxShadow: '0 10px 24px rgba(0,0,0,.35)'}}><Photo src="eschol/tree2.jpg" pos="50% 40%" /></div></>} />
      <GiftCard a={57.1} b={61.8} enter="rise" exit="zoom" n="03" date="25 – 27.12"
        title={<>Vẽ custom <i style={{fontWeight: 400}}>lên chai</i></>} sub="dành riêng cho chai nước hoa của bạn"
        img={<><Photo src="eschol/colonia.jpg" pos="50% 60%" /><Brush a={57.1} /><div style={{position: 'absolute', right: 22, bottom: 12, fontFamily: SANS, fontSize: 18, color: 'rgba(255,255,255,.75)', textShadow: SH}}>Hình minh hoạ</div></>} />

      {/* 8. CTA */}
      <TopBlock a={62.35} b={69.6}>
        <SmearSwap k="k8" h={34} items={[[62.35, 66.9, <Kicker>Pop-up escentials · đến 10.01.2027</Kicker>], [66.9, 1e9, <Kicker>Thử hết mùi hương · nhận quà</Kicker>]]} />
        <Hair />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Pin /><Main size={58}>Tầng trệt Takashimaya</Main></div>
      </TopBlock>

      {/* 9. Câu hỏi kết */}
      <TopBlock a={69.65} b={72.55}>
        <Kicker>Còn bạn thì sao?</Kicker>
        <Hair />
        <MaskUp at={69.7}><Main size={70}>Xmas scent <i style={{fontWeight: 400}}>của bạn?</i></Main></MaskUp>
      </TopBlock>

      <Subs />

      {safe && (
        <div style={{position: 'absolute', left: SAFE.l, top: SAFE.t, width: 1080 - SAFE.l - SAFE.r, height: 1920 - SAFE.t - SAFE.b, border: '3px solid red', boxSizing: 'border-box'}} />
      )}
    </AbsoluteFill>
  );
};
