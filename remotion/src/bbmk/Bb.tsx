// Burberry Beauty makeup về Takashimaya (05/12/2026) – style tinh tế tối giản (dựa trên Rb.tsx)
// Kem–mực–beige mật ong; tiêu đề ở dải trên (trên tóc), thẻ chip 1 hàng để không đè mặt.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Img, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 1748;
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

export const Bb: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('bbmk/src_n.mp4')} muted />

      {/* 1. Hook */}
      <TopBlock a={0.25} b={2.75}>
        <Kicker>New · Son & Makeup</Kicker>
        <Hair />
        <Main size={92}>Burberry <i style={{fontWeight: 400}}>Beauty</i></Main>
      </TopBlock>

      {/* 2. Địa điểm */}
      <TopBlock a={2.9} b={5.6}>
        <Kicker>Đã có mặt tại</Kicker>
        <Hair />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Pin /><Main size={60}>Burberry Takashimaya</Main></div>
      </TopBlock>

      {/* 3. Makeup + nước hoa, quầy mới */}
      <TopBlock a={5.9} b={10.7}>
        <Swap h={30} items={[[5.9, 8.2, <Kicker>Lần này về cả</Kicker>], [8.2, 1e9, <Kicker>Một quầy hoàn toàn mới</Kicker>]]} />
        <Hair />
        <Dots size={64} items={[[6.86, 'Makeup'], [7.48, 'Nước hoa']]} />
      </TopBlock>

      {/* 4. Cushion · kem nền · kem lót */}
      <TopBlock a={11.0} b={16.2}>
        <Swap h={30} items={[[11.0, 13.2, <Kicker>Có luôn cả</Kicker>], [13.2, 1e9, <Kicker>Makeup có đủ hết</Kicker>]]} />
        <Hair w={70} />
        <Row items={[[11.6, 'Cushion'], [12.3, 'Kem nền'], [12.75, 'Kem lót']]} />
      </TopBlock>

      {/* 5. Test chi tiết */}
      <TopBlock a={17.2} b={19.9}>
        <Kicker>Darren sẽ test</Kicker>
        <Hair />
        <Main size={70} italic>chi tiết từng món</Main>
      </TopBlock>

      {/* 6. Follow */}
      <TopBlock a={20.15} b={22.0}>
        <Kicker>Nhớ follow nha</Kicker>
        <Hair w={70} />
        <div style={{display: 'flex', justifyContent: 'center'}}><Chip>@darrenbeauty01</Chip></div>
      </TopBlock>

      {/* 7. Son – đầu bông mút, lên môi */}
      <TopBlock a={22.15} b={30.0}>
        <Swap h={30} items={[[22.15, 24.6, <Kicker>Son · Đầu bông mút</Kicker>], [24.6, 1e9, <Kicker>Lên môi</Kicker>]]} />
        <Hair />
        <Swap h={80} items={[
          [22.15, 24.6, <Main size={64} italic>rất là xinh</Main>],
          [24.6, 1e9, <Dots size={60} items={[[26.9, 'Mướt'], [27.6, 'Tự nhiên'], [29.15, 'Mềm môi']]} />],
        ]} />
      </TopBlock>

      {/* 8. Bảng phấn mắt */}
      <TopBlock a={32.9} b={35.9}>
        <Kicker>Bảng phấn mắt</Kicker>
        <Hair />
        <Main size={66} italic>tông hồng xinh xắn</Main>
      </TopBlock>

      {/* 9. Tester */}
      <TopBlock a={36.3} b={40.4}>
        <Kicker>Có sẵn tại quầy</Kicker>
        <Hair />
        <Main size={68}>Tester <i style={{fontWeight: 400}}>để bạn thử</i></Main>
      </TopBlock>

      {/* 10. Phấn bột, che khuyết điểm */}
      <TopBlock a={40.7} b={45.75}>
        <Swap h={30} items={[[40.7, 43.6, <Kicker>Còn có cả</Kicker>], [43.6, 1e9, <Kicker>Rất nhiều makeup luôn</Kicker>]]} />
        <Hair w={70} />
        <Row items={[[41.5, 'Phấn bột'], [42.5, 'Che khuyết điểm']]} />
      </TopBlock>

      {/* 11. Lần đầu tiên về VN */}
      <TopBlock a={45.95} b={50.6}>
        <Kicker>Lần đầu tiên về Việt Nam</Kicker>
        <Hair />
        <Main size={84}>Burberry <i style={{fontWeight: 400}}>Beauty</i></Main>
      </TopBlock>

      {/* 12. Comment */}
      <TopBlock a={50.85} b={55.05}>
        <Kicker>Bạn muốn xem món nào?</Kicker>
        <Hair />
        <Main size={64} italic>Comment cho Darren nha</Main>
      </TopBlock>

      {/* 13. Kết */}
      <TopBlock a={55.3} b={58.27}>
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
