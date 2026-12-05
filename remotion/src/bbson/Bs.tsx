// Burberry son Satin + mã màu 634/626/93 (05/12/2026) – cắt thừa + chữ tối giản, dựa trên bbmk/Bb.tsx
// Kem–mực–beige mật ong; tiêu đề ở dải trên (trên tóc), thẻ chip 1 hàng để không đè mặt.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 2274;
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

const Row: React.FC<{items: [number, string][]}> = ({items}) => (
  <div style={{display: 'flex', justifyContent: 'center', gap: 16}}>
    {items.map(([t, s], i) => <Reveal key={i} at={t}><Chip>{s}</Chip></Reveal>)}
  </div>
);
const Dots: React.FC<{items: [number, string][]; size?: number}> = ({items, size = 60}) => (
  <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 22}}>
    {items.map(([t, s], i) => (
      <Reveal key={i} at={t} style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
        {i > 0 && <span style={{color: GOLD, fontSize: size * 0.5, textShadow: SH}}>·</span>}
        <Main size={size} italic>{s}</Main>
      </Reveal>
    ))}
  </div>
);

// mốc cắt trong base (giây) – nhòe nhẹ 4 frame quanh mỗi chỗ cắt cho mượt
const CUTS = [7.233, 12.833, 22.7, 28.767, 31.033, 33.733, 37.233, 41.7, 43.6, 45.4, 47.933, 51.867, 57.733, 63.467, 71.467, 74.433];
const cutFx = (f: number) => {
  let k = 0;
  for (const c of CUTS) { const d = Math.abs(f - c * FPS); if (d < 4) k = Math.max(k, 1 - d / 4); }
  return k;
};
// B-roll đè hình (giọng vẫn chạy), vào/ra bằng hòa tan + nhòe
const Broll: React.FC<{src: string; a: number; b: number; rate?: number}> = ({src, a, b, rate = 1}) => {
  const f = useCurrentFrame();
  const A = S(a), B = S(b);
  if (f < A || f > B) return null;
  const p = Math.min(interpolate(f, [A, A + 6], [0, 1], cl), interpolate(f, [B - 6, B], [1, 0], cl));
  const z = interpolate(f, [A, B], [1.04, 1.1]);
  return (
    <Sequence from={A} durationInFrames={B - A + 1}>
      <AbsoluteFill style={{opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `scale(${z})`}}>
        <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
    </Sequence>
  );
};
// 3 vòng mã màu – vòng đang nói sáng vàng
const Shades: React.FC<{cur: number}> = ({cur}) => (
  <div style={{display: 'flex', justifyContent: 'center', gap: 26, marginTop: 14}}>
    {['634', '626', '93'].map((c, i) => (
      <div key={c} style={{display: 'flex', alignItems: 'center', gap: 10, opacity: i <= cur ? 1 : 0.38}}>
        <div style={{width: 18, height: 18, borderRadius: 9, border: `1.5px solid ${GOLD}`, background: i === cur ? GOLD : 'transparent', boxShadow: i === cur ? `0 0 12px ${GOLD}` : 'none'}} />
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: '#fff', textShadow: SH, fontVariantNumeric: 'lining-nums'}}>{c}</div>
      </div>
    ))}
  </div>
);
const Code: React.FC<{n: string; sub: string}> = ({n, sub}) => (
  <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 22}}>
    <Main size={112}>{n}</Main>
    <Main size={46} italic>{sub}</Main>
  </div>
);

export const Bs: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const k = cutFx(f);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: k ? `blur(${k * 7}px) brightness(${1 + k * 0.1})` : undefined, transform: `scale(${1 + k * 0.035})`}}>
        <OffthreadVideo src={staticFile('bbson/base.mp4')} muted />
      </AbsoluteFill>
      <Broll src="bbson/br_counter.mp4" a={2.45} b={4.65} />
      <Broll src="bbson/br_rack.mp4" a={60.15} b={63.2} rate={1} />

      {/* 1. Hook */}
      <TopBlock a={0.2} b={2.4}>
        <Kicker>Đã có tại Takashimaya</Kicker>
        <Hair />
        <Main size={92}>Burberry <i style={{fontWeight: 400}}>Beauty</i></Main>
      </TopBlock>

      {/* 2. Ưu đãi 10% */}
      <TopBlock a={7.3} b={12.75}>
        <Swap h={30} items={[[7.3, 10.15, <Kicker>Son đang có ưu đãi</Kicker>], [10.15, 1e9, <Kicker>Áp dụng toàn bộ makeup</Kicker>]]} />
        <Hair />
        <Main size={104}>−10<span style={{fontSize: 70}}>%</span></Main>
      </TopBlock>

      {/* 3. Dòng Satin */}
      <TopBlock a={12.9} b={20.8}>
        <Kicker>Dòng son</Kicker>
        <Hair w={70} />
        <Main size={84} italic>Brit Shine</Main>
        <div style={{height: 12}} />
        <Row items={[[16.3, 'Bán lì'], [17.9, 'Lên màu'], [19.45, 'Che khuyết điểm môi']]} />
      </TopBlock>

      {/* 4. Căng bóng · shine · dưỡng */}
      <TopBlock a={22.75} b={27.0}>
        <Kicker>Lên môi</Kicker>
        <Hair />
        <Dots size={58} items={[[23.0, 'Căng bóng'], [25.4, 'Shine'], [26.3, 'Dưỡng']]} />
      </TopBlock>

      {/* 5. Packaging */}
      <TopBlock a={27.25} b={30.95}>
        <Swap h={30} items={[[27.25, 29.2, <Kicker>Packaging</Kicker>], [29.2, 1e9, <Kicker>Mỗi dòng một kiểu</Kicker>]]} />
        <Hair />
        <Main size={70} italic>xinh từng chi tiết</Main>
      </TopBlock>

      {/* 6. Swatch */}
      <TopBlock a={31.1} b={37.05}>
        <Kicker>Swatch</Kicker>
        <Hair />
        <Main size={70}>Test <i style={{fontWeight: 400}}>lên tay</i></Main>
      </TopBlock>

      {/* 7. Chất son */}
      <TopBlock a={37.2} b={45.3}>
        <Kicker>Chất son</Kicker>
        <Hair />
        <Swap h={80} items={[[37.2, 43.65, <Main size={70} italic>rất là xinh</Main>], [43.65, 1e9, <Main size={70} italic>mướt mịn</Main>]]} />
      </TopBlock>

      {/* 8. Mã màu – phần chính */}
      <TopBlock a={45.75} b={57.65}>
        <Swap h={30} items={[[45.75, 47.85, <Kicker>Màu 01</Kicker>], [47.85, 51.8, <Kicker>Màu 02</Kicker>], [51.8, 1e9, <Kicker>Màu 03 · Tông Tây hơn</Kicker>]]} />
        <Hair />
        <Swap h={128} items={[
          [45.75, 47.85, <Code n="634" sub="hồng baby" />],
          [47.85, 51.8, <Code n="626" sub="rất xinh" />],
          [51.8, 1e9, <Code n="93" sub="đậm hơn" />],
        ]} />
        <Shades cur={f < S(47.85) ? 0 : f < S(51.8) ? 1 : 2} />
      </TopBlock>

      {/* 9. Ghé quầy */}
      <TopBlock a={57.8} b={63.35}>
        <Kicker>Ghé test ngay tại</Kicker>
        <Hair />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Pin /><Main size={60}>Burberry Takashimaya</Main></div>
      </TopBlock>

      {/* 10. Personal color */}
      <TopBlock a={63.55} b={74.3}>
        <Swap h={30} items={[[63.55, 67.0, <Kicker>Thứ 7 & Chủ nhật · 5–6/12</Kicker>], [67.0, 71.65, <Kicker>Test màu sắc cá nhân</Kicker>], [71.65, 1e9, <Kicker>Chọn đúng makeup · tóc · trang phục</Kicker>]]} />
        <Hair />
        <Main size={88}>Personal <i style={{fontWeight: 400}}>Color</i></Main>
      </TopBlock>

      {/* 11. Kết */}
      <TopBlock a={74.4} b={75.8}>
        <Kicker>Hẹn gặp bạn tại</Kicker>
        <Hair />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Pin /><Main size={60}>Burberry Takashimaya</Main></div>
      </TopBlock>

      <Subs />

      {safe && (
        <div style={{position: 'absolute', left: SAFE.l, top: SAFE.t, width: 1080 - SAFE.l - SAFE.r, height: 1920 - SAFE.t - SAFE.b, border: '3px solid red', boxSizing: 'border-box'}} />
      )}
    </AbsoluteFill>
  );
};
