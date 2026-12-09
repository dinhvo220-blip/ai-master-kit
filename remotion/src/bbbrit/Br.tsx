// Burberry Brit Shine 604 (09/12/2026) – dựa trên bbveil/Bv.tsx
// Darren 09/12: chữ CĂN GIỮA THẬT (tâm x=540, không lệch về 480), KHÔNG đè mặt → mọi chữ ở nửa dưới (y ≥ 1120),
// đoạn đánh son: nền mờ (ffmpeg blur sẵn) + người giữ nét (matte) + ảnh cây son.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 1288;
// Vùng chữ đối xứng quanh tâm x=540, mép phải vẫn tránh cột nút TikTok (x ≤ 890)
const CX = 190; const CW = 700;
const GOLD = '#E9CF9E';
const SANS = 'Be Vietnam Pro';
const SERIF = 'NSD';
const SH = '0 2px 4px rgba(0,0,0,.5), 0 0 22px rgba(0,0,0,.45)';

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
const vis = (f: number, a: number, b: number, inF = 12, outF = 10, dy = 14) => {
  const i = interpolate(f, [a, a + inF], [0, 1], {...cl, easing: EIN});
  const o = interpolate(f, [b - outF, b], [1, 0], {...cl, easing: EOUT});
  const p = Math.min(i, o);
  return {opacity: p, transform: `translateY(${(1 - i) * dy - (1 - o) * 6}px)`, filter: `blur(${(1 - p) * 8}px)`};
};

const Reveal: React.FC<{at: number; until?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, until = 1e9, children, style}) => {
  const f = useCurrentFrame();
  return <div style={{...style, ...vis(f, S(at), S(until), 10, 8, 10)}}>{children}</div>;
};
const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 27, letterSpacing: '0.24em', color: GOLD, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap', textAlign: 'center'}}>{children}</div>
);
const Hair: React.FC<{w?: number}> = ({w = 90}) => <div style={{width: w, height: 1.5, background: GOLD, opacity: 0.85, margin: '10px auto'}} />;
const Main: React.FC<{children: React.ReactNode; size?: number; italic?: boolean; color?: string}> = ({children, size = 84, italic, color = '#fff'}) => (
  <div style={{fontFamily: SERIF, fontWeight: 500, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.08, color, textShadow: SH, letterSpacing: '-0.01em', fontVariantNumeric: 'lining-nums', whiteSpace: 'nowrap', textAlign: 'center'}}>{children}</div>
);
// Ô đổi chữ mượt, mọi phần tử căn giữa tuyệt đối
const Swap: React.FC<{items: [number, number, React.ReactNode][]; h: number}> = ({items, h}) => (
  <div style={{position: 'relative', height: h}}>
    {items.map(([a, b, n], i) => (
      <Reveal key={i} at={a} until={b} style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center'}}>{n}</Reveal>
    ))}
  </div>
);
const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{border: `1.5px solid ${GOLD}`, borderRadius: 999, padding: '8px 26px', fontFamily: SANS, fontWeight: 600, fontSize: 32, color: '#fff', fontVariantNumeric: 'lining-nums', letterSpacing: '0.04em', whiteSpace: 'nowrap', background: 'rgba(0,0,0,.25)'}}>{children}</div>
);
const Pin: React.FC = () => (
  <svg width="22" height="28" viewBox="0 0 22 28" style={{marginRight: 12, flex: 'none'}}>
    <path d="M11 1.5C5.8 1.5 1.8 5.5 1.8 10.6c0 6.6 9.2 15.9 9.2 15.9s9.2-9.3 9.2-15.9C20.2 5.5 16.2 1.5 11 1.5z" fill="none" stroke={GOLD} strokeWidth="2" />
    <circle cx="11" cy="10.5" r="3.2" fill={GOLD} />
  </svg>
);
const Dots: React.FC<{items: [number, string][]; size?: number}> = ({items, size = 52}) => (
  <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 18}}>
    {items.map(([t, s], i) => (
      <Reveal key={i} at={t} style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
        {i > 0 && <span style={{color: GOLD, fontSize: size * 0.5, textShadow: SH}}>·</span>}
        <Main size={size} italic>{s}</Main>
      </Reveal>
    ))}
  </div>
);

// Khối chữ nửa dưới: mép dưới cố định ngay trên phụ đề → không bao giờ lên vùng mặt
const LowBlock: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  const v = vis(f, S(a), S(b));
  return (
    <div style={{position: 'absolute', left: CX, width: CW, top: 258, display: 'flex', flexDirection: 'column', alignItems: 'center', ...v}}>{children}</div>
  );
};

// Tên sản phẩm: giãn chữ + vệt sáng
const Hero: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const t = f - S(a);
  const ls = interpolate(t, [0, 22], [0.3, 0.02], {...cl, easing: EIN});
  const op = interpolate(t, [0, 12], [0, 1], cl);
  const sweep = interpolate(t, [10, 34], [-30, 130], cl);
  return (
    <div style={{opacity: op, filter: `blur(${(1 - op) * 10}px)`, display: 'flex', gap: 22, alignItems: 'baseline', justifyContent: 'center',
      WebkitMaskImage: `linear-gradient(100deg, #000 0%, #000 ${sweep - 12}%, rgba(0,0,0,.55) ${sweep}%, #000 ${sweep + 12}%, #000 100%)`}}>
      <div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 84, color: '#fff', letterSpacing: `${ls}em`, whiteSpace: 'nowrap', textShadow: SH}}>Brit</div>
      <div style={{fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', fontSize: 84, color: '#F3DDB0', letterSpacing: `${ls}em`, whiteSpace: 'nowrap', textShadow: SH}}>Shine</div>
    </div>
  );
};

// Phụ đề 1 dòng, căn giữa x=540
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
        const fs = Math.min(46, Math.floor(CW / (0.56 * len)));
        return (
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: 468, textAlign: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, color: '#fff', whiteSpace: 'nowrap',
            WebkitTextStroke: '7px rgba(10,8,6,.55)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            {renderRich(s.t)}
          </div>
        );
      })}
    </>
  );
};

// Đoạn đánh son: nền mờ + người giữ nét + ảnh cây son
const INS = {a: 15.8, b: 18.95, src0: 468};
const LipInsert: React.FC = () => {
  const f = useCurrentFrame();
  const A = S(INS.a), B = S(INS.b);
  if (f < A - 1 || f > B + 1) return null;
  const p = Math.min(interpolate(f, [A, A + 9], [0, 1], {...cl, easing: EIN}), interpolate(f, [B - 9, B], [1, 0], {...cl, easing: EOUT}));
  const rise = interpolate(f, [A + 3, A + 18], [70, 0], {...cl, easing: EIN});
  const pop = interpolate(f, [A + 3, A + 15], [0, 1], cl);
  const sweep = interpolate(f, [A + 14, A + 40], [-40, 140], cl);
  const z = interpolate(f, [A, B], [1, 1.05]);
  const W = 390;
  return (
    <>
      {/* phủ kín đoạn đánh môi: nền mờ của chính video, tối nhẹ + quầng kem sau cây son */}
      <AbsoluteFill style={{opacity: p}}>
        <Sequence from={INS.src0} layout="none">
          <OffthreadVideo src={staticFile('bbbrit/blurwin.mp4')} muted style={{width: 1080, height: 1920, transform: 'scale(1.15)'}} />
        </Sequence>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 46% 30% at 50% 56%, rgba(251,240,222,.55) 0%, rgba(251,240,222,0) 70%), rgba(20,14,10,.28)'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 540 - W / 2, top: 680 + rise, width: W, opacity: Math.min(p, pop), transform: `scale(${z})`, filter: `drop-shadow(0 26px 34px rgba(0,0,0,.45)) blur(${(1 - pop) * 6}px)`}}>
        <Img src={staticFile('bbbrit/lip.png')} style={{width: W, display: 'block'}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile('bbbrit/lip.png')})`, WebkitMaskSize: '100% 100%',
          background: `linear-gradient(110deg, transparent ${sweep - 14}%, rgba(255,255,255,.55) ${sweep}%, transparent ${sweep + 14}%)`, mixBlendMode: 'screen'}} />
      </div>
    </>
  );
};

const Broll: React.FC<{src: string; a: number; b: number}> = ({src, a, b}) => {
  const f = useCurrentFrame();
  const A = S(a), B = S(b);
  if (f < A || f > B) return null;
  const p = Math.min(interpolate(f, [A, A + 7], [0, 1], cl), interpolate(f, [B - 7, B], [1, 0], cl));
  const z = interpolate(f, [A, B], [1.03, 1.09]);
  return (
    <Sequence from={A} durationInFrames={B - A + 1}>
      <AbsoluteFill style={{opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `scale(${z + (1 - p) * 0.06})`}}>
        <OffthreadVideo src={staticFile(src)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
    </Sequence>
  );
};

export const Br: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('bbbrit/base.mp4')} muted />
      <LipInsert />
      <Broll src="bbbrit/broll.mp4" a={38.55} b={41.6} />
      {/* nền tối mềm ở đáy cho chữ dễ đọc (không chạm vùng mặt) */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(12,9,6,.62) 0%, rgba(12,9,6,.55) 16%, rgba(12,9,6,.28) 26%, rgba(12,9,6,0) 34%)'}} />

      <LowBlock a={1.9} b={7.15}>
        <Kicker>Son Burberry Beauty</Kicker>
        <div style={{height: 6}} />
        <Hero a={2.2} />
      </LowBlock>

      <LowBlock a={12.2} b={15.65}>
        <Kicker>Hợp cả môi nam</Kicker>
        <div style={{height: 6}} />
        <Main size={78} italic>tự nhiên</Main>
      </LowBlock>

      <LowBlock a={15.85} b={18.9}>
        <Kicker>Màu đang thoa</Kicker>
        <div style={{height: 6}} />
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 20}}>
          <Main size={84}>Brit</Main><Main size={84} italic color="#F3DDB0">Shine</Main><Main size={84}>604</Main>
        </div>
      </LowBlock>

      <LowBlock a={19.1} b={24.65}>
        <Kicker>Trong son có</Kicker>
        <Main size={80}>Collagen</Main>
        <div style={{height: 56, marginTop: 2}}><Dots size={46} items={[[19.9, 'bảo vệ'], [20.8, 'lên màu'], [22.3, 'dưỡng môi']]} /></div>
      </LowBlock>

      <LowBlock a={26.0} b={30.45}>
        <Swap h={30} items={[[26.0, 28.4, <Kicker>Ra store đọc mã</Kicker>], [28.4, 1e9, <Kicker>Thử ngay tại store</Kicker>]]} />
        <div style={{height: 6}} />
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 20}}>
          <Main size={100}>604</Main>
          <Main size={50} italic color="#F3DDB0">Brit Shine</Main>
        </div>
      </LowBlock>

      <LowBlock a={30.5} b={38.5}>
        <Swap h={30} items={[[30.5, 32.5, <Kicker>Son Brit Shine</Kicker>], [32.5, 36.3, <Kicker>Toàn bộ Burberry · Takashimaya</Kicker>], [36.3, 1e9, <Kicker>Đến hết tháng này</Kicker>]]} />
        <div style={{height: 6}} />
        <Main size={100}>−10<span style={{fontSize: 66}}>%</span></Main>
      </LowBlock>

      <LowBlock a={38.65} b={40.6}>
        <Kicker>Hẹn gặp bạn tại</Kicker>
        <div style={{height: 10}} />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Pin /><Main size={58}>Burberry Takashimaya</Main></div>
      </LowBlock>
      <LowBlock a={40.62} b={42.93}>
        <Kicker>Số lượng có hạn</Kicker>
        <div style={{height: 6}} />
        <Main size={70} italic>nhanh tay nhé</Main>
      </LowBlock>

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
