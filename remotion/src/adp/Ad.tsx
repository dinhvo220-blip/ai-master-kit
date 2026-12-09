// Acqua di Parma nến Holiday – pop-up escentials Takashimaya (09/12/2026) – dựa trên bbbrit/Br.tsx
// Darren 09/12: chữ CĂN GIỮA THẬT (tâm x=540, không lệch về 480), KHÔNG đè mặt → mọi chữ ở nửa dưới (y ≥ 1120),
// đoạn đánh son: nền mờ (ffmpeg blur sẵn) + người giữ nét (matte) + ảnh cây son.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 1951;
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

// Phụ đề 1 dòng, căn giữa x=540
const renderRich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color: '#F3DDB0'}}>{p}</span> : <span key={i}>{p}</span>));
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const low = LOW.some(([x, y]) => f >= S(x) && f <= S(y));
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
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: low ? 582 : 450, textAlign: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, color: '#fff', whiteSpace: 'nowrap',
            WebkitTextStroke: '7px rgba(10,8,6,.55)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            {renderRich(s.t)}
          </div>
        );
      })}
    </>
  );
};

// Bảng nốt hương: mỗi dòng căn giữa, nhãn tầng vàng nhỏ + nốt serif nghiêng
const Notes: React.FC<{at: number; rows: [string, string][]}> = ({at, rows}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, marginTop: 6}}>
    {rows.map(([k, v], i) => (
      <Reveal key={i} at={at + i * 0.45} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 14}}>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 21, letterSpacing: '0.2em', color: GOLD, textShadow: SH, textTransform: 'uppercase'}}>{k}</span>
        <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 38, color: '#fff', textShadow: SH, whiteSpace: 'nowrap'}}>{v}</span>
      </Reveal>
    ))}
  </div>
);
// Thời gian có bảng nốt hương → phụ đề dời xuống dưới bảng
const LOW: [number, number][] = [[21.2, 40.65]];

export const Ad: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('adp/base.mp4')} muted />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(12,9,6,.62) 0%, rgba(12,9,6,.55) 18%, rgba(12,9,6,.28) 28%, rgba(12,9,6,0) 36%)'}} />

      <LowBlock a={0.3} b={2.72}>
        <Kicker>Pop-up escentials</Kicker>
        <div style={{height: 6}} />
        <Main size={74}>Takashimaya</Main>
      </LowBlock>
      <LowBlock a={5.4} b={8.0}>
        <Kicker>Hôm nay không phải</Kicker>
        <div style={{height: 6}} />
        <Main size={74} italic>nước hoa</Main>
      </LowBlock>
      <LowBlock a={8.1} b={11.0}>
        <Kicker>Vẫn thơm, đó là</Kicker>
        <div style={{height: 6}} />
        <div style={{display: 'flex', gap: 18, alignItems: 'baseline', justifyContent: 'center'}}>
          <Reveal at={9.85}><Main size={78}>Nến</Main></Reveal>
          <Reveal at={10.15}><Main size={50} italic color="#F3DDB0">&amp;</Main></Reveal>
          <Reveal at={10.35}><Main size={78}>Diffuser</Main></Reveal>
        </div>
      </LowBlock>
      <LowBlock a={11.05} b={17.9}>
        <Kicker>Nến &amp; diffuser của</Kicker>
        <div style={{height: 6}} />
        <Main size={76}>Acqua di Parma</Main>
      </LowBlock>
      <LowBlock a={17.95} b={21.2}>
        <Kicker>Holiday Collection</Kicker>
        <div style={{height: 6}} />
        <Main size={74} italic>mùa Giáng sinh</Main>
      </LowBlock>

      <LowBlock a={21.25} b={28.2}>
        <Kicker>Nến · hương rừng thông</Kicker>
        <div style={{height: 4}} />
        <Main size={80}>Bosco</Main>
        <Notes at={22.0} rows={[['Đầu', 'thông'], ['Giữa', 'khuynh diệp'], ['Cuối', 'gỗ tuyết tùng']]} />
      </LowBlock>
      <LowBlock a={28.25} b={35.2}>
        <Kicker>Nến · bánh Giáng sinh Ý</Kicker>
        <div style={{height: 4}} />
        <Main size={80}>Panettone</Main>
        <Notes at={29.0} rows={[['Đầu', 'cam · bergamot · quýt'], ['Giữa', 'accord bánh panettone'], ['Cuối', 'vani']]} />
      </LowBlock>
      <LowBlock a={35.3} b={40.65}>
        <Kicker>Nến · kẹo nougat Ý</Kicker>
        <div style={{height: 4}} />
        <Main size={80}>Torrone</Main>
        <Notes at={35.9} rows={[['Đầu', 'hạt dẻ cười · petitgrain · dầu mè'], ['Giữa', 'nougat trắng · hoa cam'], ['Cuối', 'vani · Ecomusk · cacao']]} />
      </LowBlock>

      <LowBlock a={40.75} b={49.0}>
        <Kicker>3 mùi cho mùa Giáng sinh</Kicker>
        <div style={{height: 6}} />
        <Dots size={54} items={[[40.95, 'Bosco'], [41.2, 'Panettone'], [41.45, 'Torrone']]} />
      </LowBlock>
      <LowBlock a={49.05} b={52.42}>
        <Swap h={30} items={[[49.05, 50.6, <Kicker>Không thích nến?</Kicker>], [50.6, 1e9, <Kicker>Khuếch tán hương</Kicker>]]} />
        <div style={{height: 6}} />
        <Main size={80}>Diffuser</Main>
      </LowBlock>
      <LowBlock a={52.5} b={59.3}>
        <Kicker>Pop-up escentials · Takashimaya</Kicker>
        <div style={{height: 6}} />
        <Main size={70} italic>rất nhiều ưu đãi</Main>
      </LowBlock>
      <LowBlock a={59.36} b={63.4}>
        <Kicker>Xem lại clip trước</Kicker>
        <div style={{height: 6}} />
        <Main size={70} italic>ưu đãi từng ngày</Main>
      </LowBlock>
      <LowBlock a={63.45} b={65.03}>
        <Kicker>Darren · @darrenbeauty01</Kicker>
        <div style={{height: 6}} />
        <Main size={70} italic>cảm ơn đã xem</Main>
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
