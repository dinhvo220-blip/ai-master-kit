// Cây thông tươi Giáng Sinh – quà tặng ở nhiều quầy (16/12/2026) – dựa trên adp/Ad.tsx
// Clip Darren đã cắt sẵn trong CapCut → chỉ thêm lớp chữ + tuyết rơi nhẹ, KHÔNG cắt, KHÔNG tách nền.
// Đầu người cao (đỉnh tóc y≈260–660) → mọi chữ ở nửa dưới, trên áo đen: khối neo đáy y=1392, phụ đề top 1418. Căn giữa x=540.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Easing, interpolate, random, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 2550;
const CX = 190; const CW = 700;
const GOLD = '#EBD3A0';
const PINE = '#9FD2B0';
const SANS = 'Be Vietnam Pro';
const SERIF = 'NSD';
const SH = '0 2px 4px rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.5)';
const BOTTOM = 1920 - 1392;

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

// Kicker: chữ giãn dần 0.4em → 0.22em
const Kicker: React.FC<{children: React.ReactNode; at: number; color?: string}> = ({children, at, color = GOLD}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [S(at), S(at) + 20], [0.4, 0.22], {...cl, easing: EIN});
  return <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: `${t}em`, color, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap', textAlign: 'center'}}>{children}</div>;
};
const Main: React.FC<{children: React.ReactNode; size?: number; italic?: boolean; color?: string}> = ({children, size = 76, italic, color = '#fff'}) => (
  <div style={{fontFamily: SERIF, fontWeight: 500, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.1, color, textShadow: SH, letterSpacing: '-0.01em', fontVariantNumeric: 'lining-nums', whiteSpace: 'nowrap', textAlign: 'center', paddingTop: '0.1em'}}>{children}</div>
);
const Hair: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [S(at) + 4, S(at) + 18], [0, 96], {...cl, easing: EIN});
  return <div style={{width: w, height: 1.5, background: GOLD, opacity: 0.9, margin: '10px auto 4px'}} />;
};

// Sao 4 cánh lấp lánh quanh chữ
const Star: React.FC<{x: number; y: number; s: number; d: number}> = ({x, y, s, d}) => {
  const f = useCurrentFrame();
  const p = (Math.sin((f + d * 7) / 9) + 1) / 2;
  return (
    <svg width={s} height={s} viewBox="-10 -10 20 20" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: 0.35 + p * 0.65, transform: `scale(${0.6 + p * 0.5}) rotate(${f * 0.6}deg)`}}>
      <path d="M0-10 C1-2 2-1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2-1 -1-2 0-10Z" fill={GOLD} style={{filter: 'drop-shadow(0 0 4px rgba(255,230,170,.9))'}} />
    </svg>
  );
};
const Sparkles: React.FC<{w: number; h: number}> = ({w, h}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, pointerEvents: 'none'}}>
    <Star x={18} y={h * 0.32} s={26} d={0} /><Star x={w - 14} y={h * 0.22} s={20} d={3} /><Star x={w - 40} y={h * 0.95} s={14} d={6} /><Star x={46} y={h * 0.98} s={12} d={9} />
  </div>
);

// Khối chữ nửa dưới: mép dưới cố định ngay trên phụ đề
const LowBlock: React.FC<{a: number; b: number; bottom?: number; children: React.ReactNode}> = ({a, b, bottom = BOTTOM, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  const v = vis(f, S(a), S(b));
  return <div style={{position: 'absolute', left: CX, width: CW, bottom, display: 'flex', flexDirection: 'column', alignItems: 'center', ...v}}>{children}</div>;
};

// Tuyết rơi nhẹ, phủ cả khung
const Snow: React.FC = () => {
  const f = useCurrentFrame();
  const flakes = Array.from({length: 46}, (_, i) => {
    const sp = 1.1 + random(`v${i}`) * 1.9;
    const y = ((random(`y${i}`) * 2100 + f * sp) % 2100) - 90;
    const x = random(`x${i}`) * 1080 + Math.sin(f / (40 + random(`w${i}`) * 30) + i) * 22;
    const r = 2.2 + random(`r${i}`) * 4.2;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: '#fff', opacity: 0.35 + random(`o${i}`) * 0.4, filter: `blur(${r > 4.5 ? 1.4 : 0.5}px)`}} />;
  });
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{flakes}</AbsoluteFill>;
};

const Pin: React.FC = () => (
  <svg width="24" height="30" viewBox="0 0 22 28" style={{marginRight: 14, flex: 'none', transform: 'translateY(4px)'}}>
    <path d="M11 1.5C5.8 1.5 1.8 5.5 1.8 10.6c0 6.6 9.2 15.9 9.2 15.9s9.2-9.3 9.2-15.9C20.2 5.5 16.2 1.5 11 1.5z" fill="none" stroke={GOLD} strokeWidth="2" />
    <circle cx="11" cy="10.5" r="3.2" fill={GOLD} />
  </svg>
);
const PlaceRow: React.FC<{at: number; n: string; name: string; sub?: string}> = ({at, n, name, sub}) => {
  const f = useCurrentFrame();
  const glow = interpolate(f, [S(at), S(at) + 8, S(at) + 30], [0, 1, 0], cl);
  return (
    <Reveal at={at} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 4}}>
      <div style={{display: 'flex', alignItems: 'center'}}>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 20, color: GOLD, textShadow: SH, marginRight: 12, letterSpacing: '0.1em'}}>{n}</span>
        <Pin />
        <span style={{fontFamily: SERIF, fontWeight: 500, fontSize: 42, color: '#fff', whiteSpace: 'nowrap', textShadow: `${SH}, 0 0 ${18 * glow}px rgba(255,225,160,${0.8 * glow})`}}>{name}</span>
      </div>
      {sub && <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 24, color: PINE, textShadow: SH, letterSpacing: '0.06em', marginTop: 0}}>{sub}</div>}
    </Reveal>
  );
};
const OfferRow: React.FC<{at: number; k: string; v: string}> = ({at, k, v}) => (
  <Reveal at={at} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 16, marginTop: 6}}>
    <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: '0.12em', color: GOLD, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{k}</span>
    <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 50, color: '#fff', textShadow: SH, whiteSpace: 'nowrap'}}>{v}</span>
  </Reveal>
);
const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{border: `1.5px solid ${GOLD}`, borderRadius: 999, padding: '7px 24px', fontFamily: SANS, fontWeight: 600, fontSize: 28, color: '#fff', letterSpacing: '0.04em', whiteSpace: 'nowrap', background: 'rgba(10,22,16,.45)', marginTop: 10}}>{children}</div>
);

// Phụ đề 1 dòng, căn giữa x=540
const renderRich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color: '#F3DDB0'}}>{p}</span> : <span key={i}>{p}</span>));
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {(SUBS as {s: number; e: number; t: string}[]).map((s, i) => {
        if (s.s >= 52.3 && s.e <= 63.2) return null; // danh sách quầy đã nằm ở dải phụ đề
        const a = S(s.s) + 1, b = S(s.e) + 1;
        if (f < a - 1 || f > b + 4) return null;
        const pi = interpolate(f, [a, a + 5], [0, 1], {...cl, easing: EIN});
        const po = interpolate(f, [b - 1, b + 3], [1, 0], cl);
        const p = Math.min(pi, po);
        const len = s.t.replace(/\*/g, '').length;
        const fs = Math.min(44, Math.floor(CW / (0.55 * len)));
        return (
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: 1418 + (44 - fs) / 2, textAlign: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, color: '#fff', whiteSpace: 'nowrap',
            WebkitTextStroke: '7px rgba(8,10,8,.6)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            {renderRich(s.t)}
          </div>
        );
      })}
    </>
  );
};

export const Th: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('thong/base.mp4')} muted />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,12,9,0) 50%, rgba(6,12,9,.32) 62%, rgba(6,12,9,.55) 76%, rgba(6,12,9,.5) 100%)'}} />
      <Snow />

      {/* HOOK */}
      <LowBlock a={0.1} b={2.6}>
        <Kicker at={0.1}>Mùa Giáng Sinh 2026</Kicker>
        <Hair at={0.1} />
        <div style={{position: 'relative'}}><Main size={86} italic>Cây thông tươi</Main><Sparkles w={590} h={100} /></div>
      </LowBlock>
      <LowBlock a={2.64} b={4.8}>
        <Kicker at={2.64}>Quà tặng</Kicker>
        <Hair at={2.64} />
        <Main size={82} italic>không bán</Main>
      </LowBlock>
      <LowBlock a={4.9} b={7.7}>
        <Kicker at={4.9}>Danh sách quầy tặng</Kicker>
        <Hair at={4.9} />
        <Main size={74} italic>ở cuối clip ↓</Main>
      </LowBlock>

      {/* GUCCI */}
      <LowBlock a={7.86} b={10.66}>
        <Kicker at={7.86}>Gucci Beauty</Kicker>
        <Hair at={7.86} />
        <Main size={84}>−15% <span style={{fontStyle: 'italic', fontSize: 60}}>toàn bộ</span></Main>
      </LowBlock>
      <LowBlock a={10.7} b={14.9}>
        <Kicker at={10.7}>Hoá đơn sau giảm trên 4 triệu</Kicker>
        <Hair at={10.7} />
        <div style={{position: 'relative'}}><Main size={66} italic>tặng 1 cây thông tươi</Main><Sparkles w={650} h={80} /></div>
      </LowBlock>
      <LowBlock a={15.16} b={21.55}>
        <Kicker at={15.16}>Gucci Beauty · Bốc thăm</Kicker>
        <Hair at={15.16} />
        <OfferRow at={15.9} k="Nước hoa 50ml" v="1 cây son" />
        <OfferRow at={18.44} k="Nước hoa 100ml" v="1 chai nước hoa" />
      </LowBlock>
      <LowBlock a={21.6} b={25.7}>
        <Kicker at={21.6}>Cứ tham gia là trúng</Kicker>
        <Hair at={21.6} />
        <Main size={74} italic>không hên xui</Main>
      </LowBlock>
      <LowBlock a={27.76} b={31.7}>
        <Kicker at={27.76}>Gucci · Crescent Mall Q.7</Kicker>
        <Hair at={27.76} />
        <Main size={64} italic>còn rất nhiều cây thông</Main>
      </LowBlock>

      {/* BURBERRY & CHLOÉ */}
      <LowBlock a={32.2} b={34.66}>
        <Kicker at={32.2}>Tiếp theo</Kicker>
        <Hair at={32.2} />
        <Main size={80}>Burberry <span style={{fontStyle: 'italic', fontSize: 56, color: GOLD}}>&amp;</span> Chloé</Main>
      </LowBlock>
      <LowBlock a={34.7} b={40.45}>
        <Kicker at={34.7}>Hoá đơn 4 triệu</Kicker>
        <Hair at={34.7} />
        <Main size={68} italic>tặng cây thông mini</Main>
        <Reveal at={38.4}><Chip>+ quà mini size</Chip></Reveal>
      </LowBlock>

      <LowBlock a={42.18} b={45.15}>
        <Kicker at={42.18}>Nhắc lại nha</Kicker>
        <Hair at={42.18} />
        <div style={{position: 'relative'}}><Main size={84} italic>cây thông tươi</Main><Sparkles w={560} h={100} /></div>
      </LowBlock>

      {/* THỜI GIAN */}
      <LowBlock a={47.66} b={52.3}>
        <Kicker at={47.66}>Chương trình tặng cây thông</Kicker>
        <Hair at={47.66} />
        <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
          <Reveal at={49.6}><Main size={58} italic>hôm nay</Main></Reveal>
          <Reveal at={50.2}><Main size={46} italic color={GOLD}>đến</Main></Reveal>
          <Reveal at={50.6}><Main size={84}>20.12</Main></Reveal>
        </div>
      </LowBlock>

      {/* ĐỊA ĐIỂM */}
      <LowBlock a={52.38} b={63.1} bottom={1920 - 1528}>
        <Kicker at={52.38}>Quầy tặng cây thông tươi</Kicker>
        <Hair at={52.38} />
        <PlaceRow at={53.7} n="01" name="Generic Takashimaya" />
        <PlaceRow at={55.45} n="02" name="Burberry Takashimaya" />
        <PlaceRow at={58.8} n="03" name="Crescent Mall Q.7" sub="Gucci · Burberry · Chloé" />
        <PlaceRow at={61.55} n="04" name="Generic Aeon Tân Phú" />
      </LowBlock>
      <LowBlock a={66.2} b={71.3}>
        <Kicker at={66.2}>Mua sắm ưu đãi</Kicker>
        <Hair at={66.2} />
        <div style={{position: 'relative'}}><Main size={70} italic>+ cây thông tươi</Main><Sparkles w={520} h={84} /></div>
      </LowBlock>

      {/* KẾT */}
      <LowBlock a={71.46} b={76.5}>
        <Kicker at={71.46}>Follow để cập nhật</Kicker>
        <Hair at={71.46} />
        <Main size={70}>@darrenbeauty01</Main>
      </LowBlock>
      <LowBlock a={76.66} b={82.9}>
        <Kicker at={76.66}>Quà tặng có giới hạn</Kicker>
        <Hair at={76.66} />
        <Main size={72} italic>tại store</Main>
      </LowBlock>
      <LowBlock a={83.3} b={85.1}>
        <Kicker at={83.3}>Giáng Sinh an lành</Kicker>
        <Hair at={83.3} />
        <div style={{position: 'relative'}}><Main size={74} italic>cảm ơn đã xem</Main><Sparkles w={520} h={90} /></div>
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
