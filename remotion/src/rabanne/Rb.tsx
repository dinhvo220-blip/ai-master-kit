// Rabanne 1 Million Black – text tinh tế (01/12/2026)
// Chữ ít, đen–trắng–vàng nhạt, chỉ nhấn tiêu đề cần thiết; 2 phần cuối: địa điểm Crescent Mall Q7 + 2 khung giờ check-in.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Img, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 1794;
const SAFE = {l: 70, r: 190, t: 245, b: 385};
const CX = SAFE.l; const CW = 1080 - SAFE.l - SAFE.r; // 820, tâm x=480
const GOLD = '#ECCE8C';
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
  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: '0.28em', color: GOLD, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{children}</div>
);
const Hair: React.FC<{w?: number}> = ({w = 90}) => <div style={{width: w, height: 1.5, background: GOLD, opacity: 0.85, margin: '16px auto'}} />;

// Khối chữ (không nền) ở dải tiêu đề + dải tối mờ phía trên để chữ đọc được trên tường vàng
const TopBlock: React.FC<{a: number; b: number; top?: number; children: React.ReactNode}> = ({a, b, top = 270, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  const v = vis(f, S(a), S(b));
  return (
    <>
      <AbsoluteFill style={{opacity: v.opacity * 0.9, background: 'linear-gradient(180deg, rgba(8,6,4,.55) 0%, rgba(8,6,4,.40) 22%, rgba(8,6,4,0) 40%)'}} />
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
      <div style={{background: 'rgba(14,11,8,.66)', border: '1px solid rgba(236,206,140,.55)', borderRadius: 26, padding: '24px 30px 26px', textAlign: 'center', boxShadow: '0 12px 40px rgba(0,0,0,.25)'}}>{children}</div>
    </div>
  );
};

// Phụ đề 1 dòng
const renderRich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color: '#FFE3A0'}}>{p}</span> : <span key={i}>{p}</span>));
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

export const Rb: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('rabanne/src_n.mp4')} muted />

      {/* 1. WELCOME */}
      <TopBlock a={3.5} b={6.0}>
        <Kicker>Chào mừng đến với vũ trụ</Kicker>
        <Hair />
        <Img src={staticFile('rabanne/logo_1million_white.png')} style={{width: 560, display: 'block', margin: '6px auto 0', filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.45)) drop-shadow(0 0 22px rgba(0,0,0,.35))'}} />
      </TopBlock>

      {/* 2. Tên sản phẩm */}
      <TopBlock a={8.4} b={11.35}>
        <Kicker>Rabanne · New</Kicker>
        <Hair />
        <Main size={88}>1 Million <i style={{fontWeight: 400}}>Black</i></Main>
        <div style={{height: 14}} />
        <Reveal at={10.0}><Small>Một diện mạo hoàn toàn mới</Small></Reveal>
      </TopBlock>

      {/* 3. Scent discovery */}
      <Card a={11.5} b={19.7}>
        <Kicker>Tổ hợp hương tương phản</Kicker>
        <Hair w={70} />
        <Reveal at={13.9}><Main size={52} italic>Dứa nướng</Main></Reveal>
        <Reveal at={15.2}><Main size={52} italic>Vanilla Overdose</Main></Reveal>
        <Reveal at={18.45}><Main size={52} italic>Gỗ mun</Main></Reveal>
      </Card>

      {/* Bold. Sensual. Addictive. */}
      <TopBlock a={25.0} b={30.3}>
        <Reveal at={25.0}><Main size={66} italic>Bold.</Main></Reveal>
        <Reveal at={25.95}><Main size={66} italic>Sensual.</Main></Reveal>
        <Reveal at={27.1}><Main size={66} italic>Addictive.</Main></Reveal>
      </TopBlock>

      {/* 3. Special offer */}
      <TopBlock a={33.4} b={39.6}>
        <Kicker>Dành riêng cho khách hàng</Kicker>
        <Hair />
        <Main size={80}>Ưu đãi đặc biệt</Main>
        <div style={{height: 12}} />
        <Reveal at={35.85}><Small>Ghé quầy để được tư vấn chi tiết</Small></Reveal>
      </TopBlock>

      {/* 4. Check-in nhận quà */}
      <Card a={40.4} b={44.85}>
        <Kicker>Check-in tại quầy · Nhận ngay</Kicker>
        <Hair w={70} />
        <Reveal at={41.85}><Main size={50}>Vial nước hoa</Main></Reveal>
        <Reveal at={42.75}><Main size={50}>+ Bánh cookie <i>1 Million</i></Main></Reveal>
        <div style={{height: 10}} />
        <Reveal at={43.95}><Small size={26} color={GOLD}>HOÀN TOÀN MIỄN PHÍ</Small></Reveal>
      </Card>

      {/* 4b + 5. Lịch check-in + địa điểm – thẻ chạy liền tới hết video */}
      <Card a={44.85} b={59.8}>
        <Swap h={30} items={[[44.85, 50.6, <Kicker>Tháng 12 · Mỗi cuối tuần</Kicker>], [50.6, 1e9, <Kicker>Check-in tại</Kicker>]]} />
        <Hair w={70} />
        <Swap h={66} items={[
          [44.85, 50.6, <Main size={54}>Thứ 6 – Chủ nhật</Main>],
          [50.6, 1e9, <div style={{display: 'flex', alignItems: 'center'}}><Pin /><Main size={46}>Rabanne Crescent Mall, Q.7</Main></div>],
        ]} />
        <div style={{height: 16}} />
        <Reveal at={48.3} style={{display: 'flex', justifyContent: 'center', gap: 18}}>
          <Chip>11:00 – 12:00</Chip>
          <Chip>17:00 – 18:00</Chip>
        </Reveal>
        <div style={{height: 14}} />
        <Swap h={34} items={[
          [49.1, 50.6, <Small size={26}>Số lượng có giới hạn</Small>],
          [50.6, 57.3, <Small size={26}>Thứ 6 – Chủ nhật · Tháng 12</Small>],
          [57.3, 1e9, <Small size={30} color={GOLD}><i style={{fontFamily: SERIF, fontSize: 34}}>See you at Rabanne!</i></Small>],
        ]} />
      </Card>

      <Subs />

      {safe && (
        <div style={{position: 'absolute', left: SAFE.l, top: SAFE.t, width: 1080 - SAFE.l - SAFE.r, height: 1920 - SAFE.t - SAFE.b, border: '3px solid red', boxSizing: 'border-box'}} />
      )}
    </AbsoluteFill>
  );
};
