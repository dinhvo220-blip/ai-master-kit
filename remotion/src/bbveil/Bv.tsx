// Burberry Brit Matte Lip Veil – 3 màu 620/93/601 (06/12/2026) – dựa trên bbson/Bs.tsx
// Kem–mực–beige mật ong; tiêu đề ở dải trên (trên tóc), thẻ chip 1 hàng để không đè mặt.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';
import PIECES from './pieces.json';

export const FPS = 30;
export const TOTAL_F = 4173;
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


// Mỗi piece: Ken Burns nhẹ; jump cut trong cùng đoạn → đổi zoom 1.0/1.06; đổi đoạn → zoom-blur mượt
const PS = PIECES as {t: number; d: number; r: number}[];
const ZOOM: number[] = []; {let z = 0; PS.forEach((p, i) => { if (i > 0 && p.r === PS[i - 1].r) z = 1 - z; else z = 0; ZOOM.push(z); });}
const pieceAt = (f: number) => { let k = 0; for (let i = 0; i < PS.length; i++) if (f >= S(PS[i].t)) k = i; return k; };
const camera = (f: number) => {
  const k = pieceAt(f); const p = PS[k];
  const A = S(p.t), B = S(p.t + p.d);
  let z = 1 + ZOOM[k] * 0.06 + interpolate(f, [A, B], [0, 0.025], cl);
  let blur = 0, br = 1;
  // zoom-blur tại chỗ đổi đoạn (7 frame trước, 10 frame sau)
  for (let i = 1; i < PS.length; i++) {
    const c = S(PS[i].t); const big = PS[i].r !== PS[i - 1].r;
    const pre = big ? 7 : 3, post = big ? 10 : 4;
    let q = 0;
    if (f >= c - pre && f < c) q = interpolate(f, [c - pre, c], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
    if (f >= c && f < c + post) q = interpolate(f, [c, c + post], [1, 0], {...cl, easing: Easing.out(Easing.quad)});
    if (q > 0) { blur = Math.max(blur, q * (big ? 14 : 5)); z += q * (big ? 0.1 : 0.03); br = Math.max(br, 1 + q * (big ? 0.18 : 0.06)); }
  }
  return {z, blur, br};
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

const Shades: React.FC<{codes: [string, string][]; cur: number}> = ({codes, cur}) => (
  <div style={{display: 'flex', justifyContent: 'center', gap: 26, marginTop: 14}}>
    {codes.map(([c], i) => (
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
    <Main size={50} italic>{sub}</Main>
  </div>
);
const ORDER: [string, string][] = [['620', 'Peony'], ['93', 'Russet'], ['601', 'British Rose']];
const RECAP: [string, string][] = [['601', 'British Rose'], ['93', 'Russet'], ['620', 'Peony']];

// Tên sản phẩm: chữ giãn dần + vệt sáng quét qua
const Hero: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const t = f - S(a);
  const ls = interpolate(t, [0, 22], [0.32, 0.02], {...cl, easing: EIN});
  const op = interpolate(t, [0, 12], [0, 1], cl);
  const sweep = interpolate(t, [10, 34], [-30, 130], cl);
  return (
    <div style={{opacity: op, filter: `blur(${(1 - op) * 10}px)`}}>
      <div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 98, lineHeight: 1.04, color: '#fff', letterSpacing: `${ls}em`, whiteSpace: 'nowrap', textShadow: SH,
        WebkitMaskImage: `linear-gradient(100deg, #000 0%, #000 ${sweep - 12}%, rgba(0,0,0,.55) ${sweep}%, #000 ${sweep + 12}%, #000 100%)`}}>Brit Matte</div>
      <div style={{fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', fontSize: 98, lineHeight: 1.04, color: '#F3DDB0', letterSpacing: `${ls}em`, whiteSpace: 'nowrap', textShadow: SH}}>Veil</div>
    </div>
  );
};

export const Bv: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const cam = camera(f);
  const shadeCur = f < S(55.6) ? 0 : f < S(72.85) ? 1 : 2;
  const recapCur = f < S(110.35) ? 0 : f < S(113.29) ? 1 : 2;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: cam.blur > 0.05 ? `blur(${cam.blur}px) brightness(${cam.br})` : undefined, transform: `scale(${cam.z})`}}>
        <OffthreadVideo src={staticFile('bbveil/base.mp4')} muted />
      </AbsoluteFill>
      <Broll src="bbveil/br0.mp4" a={19.98} b={22.33} />
      <Broll src="bbveil/br1.mp4" a={98.0} b={104.0} />

      {/* 1. Hook */}
      <TopBlock a={0.15} b={7.3}>
        <Swap h={30} items={[[0.15, 4.6, <Kicker>3 tông son lì</Kicker>], [4.6, 1e9, <Kicker>Dễ dùng · dễ tặng</Kicker>]]} />
        <Hair />
        <Main size={92}>Burberry <i style={{fontWeight: 400}}>Beauty</i></Main>
      </TopBlock>
      <TopBlock a={7.4} b={9.85}>
        <Kicker>Lưu lại clip này nhé</Kicker>
        <Hair w={70} />
        <Main size={70} italic>biết đâu sẽ cần</Main>
      </TopBlock>

      {/* 2. Chất son */}
      <TopBlock a={9.95} b={19.9}>
        <Kicker>Chất son</Kicker>
        <Hair />
        <Swap h={90} items={[[9.95, 13.9, <Main size={80} italic>son lì</Main>], [13.9, 17.95, <Main size={80} italic>dạng lỏng</Main>], [17.95, 1e9, <Main size={70} italic>không khô · không rít</Main>]]} />
      </TopBlock>
      <TopBlock a={20.1} b={22.25}>
        <Kicker>Điểm thú vị</Kicker>
        <Hair />
        <Main size={80} italic>đầu bông</Main>
      </TopBlock>

      {/* 3. Swatch */}
      <TopBlock a={22.8} b={34.0}>
        <Kicker>Swatch</Kicker>
        <Hair />
        <Swap h={80} items={[[22.8, 29.65, <Main size={70}>Test <i style={{fontWeight: 400}}>lên tay</i></Main>], [29.65, 1e9, <Dots size={60} items={[[29.7, 'Mềm'], [30.6, 'Mướt'], [31.4, 'Mỏng']]} />]]} />
      </TopBlock>

      {/* 4. Tên sản phẩm */}
      <TopBlock a={34.15} b={41.3}>
        <Kicker>Burberry · son lì dạng lỏng</Kicker>
        <Hair />
        <Hero a={36.3} />
      </TopBlock>

      {/* 5. Ba mã màu */}
      <TopBlock a={41.45} b={89.85}>
        <Swap h={30} items={[
          [41.45, 44.9, <Kicker>Màu 01</Kicker>], [44.9, 50.15, <Kicker>Hồng pha ánh cam</Kicker>], [50.15, 55.55, <Kicker>Chất lì · đầu bông</Kicker>],
          [55.6, 57.4, <Kicker>Màu 02</Kicker>], [57.4, 65.8, <Kicker>Tông đỏ cam</Kicker>], [65.8, 72.8, <Kicker>Dễ tán · mỏng</Kicker>],
          [72.85, 80.35, <Kicker>Màu 03 · Darren thích nhất</Kicker>], [80.35, 83.1, <Kicker>Lên môi nam tự nhiên</Kicker>], [83.1, 1e9, <Kicker>Làm nền · mix mọi màu</Kicker>],
        ]} />
        <Hair />
        <Swap h={128} items={[
          [41.45, 55.55, <Code n="620" sub="Peony" />],
          [55.6, 72.8, <Code n="93" sub="Russet" />],
          [72.85, 1e9, <Code n="601" sub="British Rose" />],
        ]} />
        <Shades codes={ORDER} cur={shadeCur} />
      </TopBlock>

      {/* 6. Chất kem lì · 3 màu dễ */}
      <TopBlock a={90.0} b={94.4}>
        <Kicker>Chất son</Kicker>
        <Hair />
        <Main size={70} italic>kem lì · mỏng mướt</Main>
      </TopBlock>
      <TopBlock a={94.5} b={97.95}>
        <Kicker>3 màu</Kicker>
        <Hair />
        <Dots size={56} items={[[95.9, 'Dễ dùng'], [97.0, 'Dễ tặng'], [97.5, 'Dễ đánh']]} />
      </TopBlock>
      <TopBlock a={98.05} b={105.3}>
        <Swap h={30} items={[[98.05, 102.2, <Kicker>Màu ở giữa</Kicker>], [102.2, 1e9, <Kicker>Đầu bông · dễ tán</Kicker>]]} />
        <Hair />
        <Main size={70} italic>mix được mọi màu</Main>
      </TopBlock>

      {/* 7. Tổng hợp */}
      <TopBlock a={105.45} b={116.85}>
        <Kicker>Tổng hợp 3 màu</Kicker>
        <Hair />
        <Swap h={128} items={[
          [105.45, 110.35, <Code n="601" sub="British Rose" />],
          [110.35, 113.29, <Code n="93" sub="Russet" />],
          [113.29, 1e9, <Code n="620" sub="Peony" />],
        ]} />
        <Shades codes={RECAP} cur={recapCur} />
      </TopBlock>

      {/* 8. Store */}
      <TopBlock a={116.95} b={125.75}>
        <Swap h={30} items={[[116.95, 123.0, <Kicker>Burberry Beauty đã có makeup</Kicker>], [123.0, 1e9, <Kicker>Store duy nhất có Burberry makeup</Kicker>]]} />
        <Hair />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Pin /><Main size={60}>Burberry Takashimaya</Main></div>
      </TopBlock>

      {/* 9. Ưu đãi */}
      <TopBlock a={131.15} b={136.9}>
        <Swap h={30} items={[[131.15, 132.3, <Kicker>Đang có ưu đãi</Kicker>], [132.3, 1e9, <Kicker>Đến hết tháng này</Kicker>]]} />
        <Hair />
        <Main size={104}>−10<span style={{fontSize: 70}}>%</span></Main>
      </TopBlock>

      {/* 10. Kết */}
      <TopBlock a={137.0} b={139.1}>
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
