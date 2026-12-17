// escentials – tặng cây thông tươi hoá đơn trên 6 triệu (17/12/2026) – dựa trên bvtree/Tr.tsx
// Clip chính giữ nguyên độ dài (Darren: không cắt). 4 clip DJI chèn làm B-roll full màn, vào/ra bằng zoom-blur.
// Khối chữ ở vùng trần trên đầu, phụ đề 1 dòng ở đáy vùng an toàn. Căn giữa x=540.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Easing, interpolate, random, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 2023;
const CX = 190; const CW = 700;
const GOLD = '#EBD3A0';
const SANS = 'Be Vietnam Pro';
const SERIF = 'NSD';
const SH = '0 2px 4px rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.5)';
const TOP = 262;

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


// Khối chữ trên đầu: mép trên cố định ở vùng trần
const TopBlock: React.FC<{a: number; b: number; top?: number; children: React.ReactNode}> = ({a, b, top = TOP, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  const v = vis(f, S(a), S(b), 12, 10, -12);
  return <div style={{position: 'absolute', left: CX, width: CW, top, display: 'flex', flexDirection: 'column', alignItems: 'center', ...v}}>{children}</div>;
};
const BLOCKS: [number, number][] = [[0.1,7.0],[7.12,10.95],[11.34,17.2],[17.3,22.6],[22.74,27.6],[27.64,30.8],[30.86,34.9],[34.94,37.2],[37.24,41.6],[41.66,44.6],[44.74,50.4],[51.44,54.3],[54.42,59.1],[59.24,67.3]];
// Lớp tối mềm vùng trần, chỉ hiện khi có khối chữ
const TopShade: React.FC = () => {
  const f = useCurrentFrame();
  const o = Math.max(0, ...BLOCKS.map(([a, b]) => Math.min(interpolate(f, [S(a) - 6, S(a) + 8], [0, 1], cl), interpolate(f, [S(b) - 6, S(b) + 8], [1, 0], cl))));
  return <AbsoluteFill style={{opacity: o, background: 'linear-gradient(180deg, rgba(14,10,6,.66) 0%, rgba(14,10,6,.56) 14%, rgba(14,10,6,.26) 25%, rgba(14,10,6,0) 34%)'}} />;
};
const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{border: `1.5px solid ${GOLD}`, borderRadius: 999, padding: '7px 24px', fontFamily: SANS, fontWeight: 600, fontSize: 28, color: '#fff', letterSpacing: '0.04em', whiteSpace: 'nowrap', background: 'rgba(14,10,6,.45)', marginTop: 12}}>{children}</div>
);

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
        const fs = Math.min(46, Math.floor(CW / (0.55 * len)));
        return (
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: 1418 + (46 - fs) / 2, textAlign: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, color: '#fff', whiteSpace: 'nowrap',
            WebkitTextStroke: '7px rgba(14,10,6,.62)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            {renderRich(s.t)}
          </div>
        );
      })}
    </>
  );
};


// B-roll: [file, bắt đầu (s), kết thúc (s), startFrom trong clip (s), tốc độ]
const BROLL: [string, number, number, number, number][] = [
  ['b3', 17.3, 20.6, 0, 1],
  ['b0', 22.74, 27.64, 1.4, 1],
  ['b2', 27.64, 30.86, 0, 0.97],
  ['b1', 30.86, 34.1, 0, 1],
];
// Điểm cắt: chèn B-roll + 2 điểm cắt có sẵn trong clip gốc
const CUTS = [17.3, 20.6, 22.74, 27.64, 30.86, 34.1, 41.63, 51.43];
const Cam: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  let k = 0;
  for (const c of CUTS) {
    const d = f - c * FPS;
    if (d >= -7 && d < 0) k = Math.max(k, Easing.in(Easing.quad)((d + 7) / 7));
    else if (d >= 0 && d < 10) k = Math.max(k, Easing.out(Easing.cubic)(1 - d / 10));
  }
  return <AbsoluteFill style={{transform: `scale(${1 + 0.1 * k})`, filter: k > 0.01 ? `blur(${14 * k}px) brightness(${1 + 0.18 * k})` : undefined}}>{children}</AbsoluteFill>;
};
const Broll: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {BROLL.map(([n, a, b, from, rate]) => {
        if (f < S(a) || f >= S(b)) return null;
        const p = (f - S(a)) / (S(b) - S(a));
        return (
          <AbsoluteFill key={n} style={{transform: `scale(${1.0 + 0.035 * p})`}}>
            <Sequence from={S(a)} durationInFrames={S(b) - S(a)} layout="none">
              <OffthreadVideo src={staticFile(`esctree/${n}.mp4`)} startFrom={S(from)} playbackRate={rate} muted />
            </Sequence>
          </AbsoluteFill>
        );
      })}
    </>
  );
};
const Row: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{display: 'flex', alignItems: 'baseline', gap: 18, justifyContent: 'center'}}>{children}</div>;
const Chips: React.FC<{items: [string, number][]}> = ({items}) => (
  <div style={{display: 'flex', gap: 12, justifyContent: 'center'}}>
    {items.map(([t, at]) => <Reveal key={t} at={at}><Chip>{t}</Chip></Reveal>)}
  </div>
);

export const Et: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cam>
        <OffthreadVideo src={staticFile('esctree/base.mp4')} muted />
        <Broll />
      </Cam>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,10,6,0) 62%, rgba(14,10,6,.3) 70%, rgba(14,10,6,.5) 79%, rgba(14,10,6,.42) 100%)'}} />
      <TopShade />

      <TopBlock a={0.1} b={7.0}>
        <Kicker at={0.1}>escentials · Crescent Mall</Kicker>
        <Hair at={0.1} />
        <div style={{position: 'relative'}}><Main size={62} italic>cây thông tươi tặng khách</Main><Sparkles w={680} h={80} /></div>
      </TopBlock>
      <TopBlock a={7.12} b={10.95}>
        <Kicker at={7.12}>Chương trình diễn ra</Kicker>
        <Hair at={7.12} />
        <Row>
          <Reveal at={8.9}><Main size={62} italic>hôm nay</Main></Reveal>
          <Reveal at={9.4}><Main size={44} italic color={GOLD}>đến</Main></Reveal>
          <Reveal at={9.6}><Main size={80}>20.12</Main></Reveal>
        </Row>
      </TopBlock>
      <TopBlock a={11.34} b={17.2}>
        <Kicker at={11.34}>Hoá đơn trên 6 triệu</Kicker>
        <Hair at={11.34} />
        <div style={{position: 'relative'}}><Main size={64} italic>tặng 1 cây thông tươi</Main><Sparkles w={660} h={80} /></div>
      </TopBlock>
      <TopBlock a={17.3} b={22.6}>
        <Kicker at={17.3}>Áp dụng tại escentials</Kicker>
        <Hair at={17.3} />
        <Main size={66}>Crescent Mall</Main>
        <Reveal at={19.95}><Main size={50} italic color={GOLD}>& Takashimaya</Main></Reveal>
      </TopBlock>
      <TopBlock a={22.74} b={27.6}>
        <Kicker at={22.74}>Quà Giáng Sinh</Kicker>
        <Hair at={22.74} />
        <div style={{position: 'relative'}}><Main size={62} italic>trong hộp xinh xắn</Main><Sparkles w={560} h={80} /></div>
      </TopBlock>
      <TopBlock a={27.64} b={30.8}>
        <Kicker at={27.64}>Trang trí</Kicker>
        <Hair at={27.64} />
        <Main size={72} italic>thật nổi bật</Main>
      </TopBlock>
      <TopBlock a={30.86} b={34.9}>
        <Kicker at={30.86}>Rất nhiều brand</Kicker>
        <Hair at={30.86} />
        <Main size={64} italic>mua là có cây thông</Main>
      </TopBlock>
      <TopBlock a={34.94} b={37.2}>
        <Kicker at={34.94}>Từ giờ đến</Kicker>
        <Hair at={34.94} />
        <Main size={84}>20.12</Main>
      </TopBlock>
      <TopBlock a={37.24} b={41.6}>
        <Kicker at={37.24}>Đặc biệt cuối tuần này</Kicker>
        <Hair at={37.24} />
        <Main size={64} italic>khắc tên trên chai</Main>
      </TopBlock>
      <TopBlock a={41.66} b={44.6}>
        <Kicker at={41.66}>Nhanh tay ghé</Kicker>
        <Hair at={41.66} />
        <Main size={58} italic>trải nghiệm & nhận quà</Main>
      </TopBlock>
      <TopBlock a={44.74} b={50.4}>
        <Kicker at={44.74}>Phiên bản giới hạn</Kicker>
        <Hair at={44.74} />
        <Main size={66} italic>số lượng có hạn</Main>
        <Reveal at={48.1}><Chip>HĐ trên 6 triệu · tặng 1 cây thông</Chip></Reveal>
      </TopBlock>
      <TopBlock a={51.44} b={54.3}>
        <Kicker at={51.44}>Quà tặng thêm</Kicker>
        <Hair at={51.44} />
        <Main size={66} italic>extra cây thông</Main>
      </TopBlock>
      <TopBlock a={54.42} b={59.1}>
        <Kicker at={54.42}>Vẫn được tặng</Kicker>
        <Hair at={54.42} />
        <Chips items={[['Mini size', 55.7], ['Hàng thử', 57.2], ['Quà khác', 58.4]]} />
      </TopBlock>
      <TopBlock a={59.24} b={67.3}>
        <Kicker at={59.24}>escentials · hôm nay – 20.12</Kicker>
        <Hair at={59.24} />
        <Main size={62}>Hoá đơn trên 6 triệu</Main>
        <Reveal at={65.4}><div style={{position: 'relative'}}><Chip>Tặng thêm 1 cây thông tươi</Chip><Sparkles w={420} h={70} /></div></Reveal>
      </TopBlock>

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
