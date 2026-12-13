// Bvlgari Eau Parfumée – Calendar 2027 (7 ngày 25→31) unboxing (13/12/2026) – dựa trên adp/Ad.tsx
// Clip Darren đã dựng sẵn trong CapCut → chỉ thêm lớp chữ, KHÔNG cắt, KHÔNG tách nền (tránh lỗi xoá phông).
// Đầu Darren rất cao (đỉnh tóc y≈120–200) → mọi chữ ở nửa dưới, căn giữa x=540, khối neo đáy ngay trên phụ đề.
// Đoạn cuối Darren cầm bảng "Ngày hội thành viên Takashimaya" (từ 119.7 s) → phụ đề dời lên trên bảng.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 3978;
const CX = 190; const CW = 700; // vùng chữ đối xứng quanh x=540, mép phải ≤ 890
const GOLD = '#E6CB92';
const GOLD_HI = '#F4E0B2';
const MINT = '#CFEBDD';
const SANS = 'Be Vietnam Pro';
const SERIF = 'NSD';
const SH = '0 2px 4px rgba(0,0,0,.55), 0 0 20px rgba(0,0,0,.45)';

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
// Kicker: chữ IN HOA giãn chữ, giãn dần 0.34em → 0.22em lúc hiện (tracking expand nhẹ)
const Kicker: React.FC<{children: React.ReactNode; at?: number}> = ({children, at}) => {
  const f = useCurrentFrame();
  const ls = at === undefined ? 0.22 : interpolate(f, [S(at), S(at) + 20], [0.34, 0.22], {...cl, easing: EIN});
  return <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: `${ls}em`, paddingLeft: `${ls}em`, color: GOLD, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.5}}>{children}</div>;
};
const Hair: React.FC<{at: number; w?: number}> = ({at, w = 84}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [S(at) + 4, S(at) + 18], [0, 1], {...cl, easing: EIN});
  return <div style={{width: w, height: 1.5, background: GOLD, opacity: 0.85, margin: '8px auto 4px', transform: `scaleX(${k})`}} />;
};
const Main: React.FC<{children: React.ReactNode; size?: number; italic?: boolean; color?: string}> = ({children, size = 80, italic, color = '#fff'}) => (
  <div style={{fontFamily: SERIF, fontWeight: italic ? 400 : 500, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.22, color, textShadow: SH, letterSpacing: '-0.005em', fontVariantNumeric: 'lining-nums', whiteSpace: 'nowrap', textAlign: 'center', paddingTop: '0.06em'}}>{children}</div>
);
// Ô đổi chữ mượt: chữ cũ tan ra, chữ mới hiện, chồng nhau vài frame, luôn căn giữa
const Swap: React.FC<{items: [number, number, React.ReactNode][]; h: number}> = ({items, h}) => (
  <div style={{position: 'relative', height: h, width: CW}}>
    {items.map(([a, b, n], i) => (
      <Reveal key={i} at={a} until={b + 0.1} style={{position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center'}}>{n}</Reveal>
    ))}
  </div>
);

// Hàng 7 ô ngày 25→31: ngày đang mở vàng + gạch chân, ngày đã qua trắng, ngày chưa tới mờ
const DAYS = [25, 26, 27, 28, 29, 30, 31];
const DayRow: React.FC<{cur: number; at: number; stagger?: number}> = ({cur, at, stagger = 0}) => {
  const f = useCurrentFrame();
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 26}}>
      {DAYS.map((d, i) => {
        const a = S(at + i * stagger);
        const p = interpolate(f, [a, a + 10], [0, 1], {...cl, easing: EIN});
        const on = d === cur;
        const past = d < cur;
        const u = interpolate(f, [S(at) + 6, S(at) + 18], [0, 1], {...cl, easing: EIN});
        return (
          <div key={d} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p * (on ? 1 : past ? 0.82 : 0.48), transform: `translateY(${(1 - p) * 10}px)`}}>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: on ? 500 : 400, fontSize: on ? 46 : 36, lineHeight: 1.15, color: on ? GOLD_HI : '#fff', textShadow: SH, fontVariantNumeric: 'lining-nums'}}>{d}</div>
            <div style={{width: 30, height: 2, marginTop: 4, background: GOLD, transform: `scaleX(${on ? u : 0})`}} />
          </div>
        );
      })}
    </div>
  );
};

// Khối chữ nửa dưới: mép dưới cố định (bottom) ngay trên phụ đề → không lên vùng mặt
const BOT = 1920 - 1338;
const LowBlock: React.FC<{a: number; b: number; children: React.ReactNode; bottom?: number}> = ({a, b, children, bottom = BOT}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  const v = vis(f, S(a), S(b));
  return <div style={{position: 'absolute', left: CX, width: CW, bottom, display: 'flex', flexDirection: 'column', alignItems: 'center', ...v}}>{children}</div>;
};

// Khối 1 ngày: kicker + hàng 7 ngày + dòng serif đổi theo lời
const Day: React.FC<{d: number; a: number; b: number; lines: [number, number, React.ReactNode][]; kicker?: [number, number, string][]}> = ({d, a, b, lines, kicker}) => (
  <LowBlock a={a} b={b}>
    {kicker ? <Swap h={39} items={kicker.map(([x, y, t]) => [x, y, <Kicker>{t}</Kicker>])} /> : <Kicker at={a}>Ô ngày {d}</Kicker>}
    <div style={{height: 10}} />
    <Swap h={92} items={lines} />
    <div style={{height: 14}} />
    <DayRow cur={d} at={a + 0.15} />
  </LowBlock>
);

// Phụ đề 1 dòng, căn giữa x=540, viền tối (không hộp nền)
const renderRich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color: GOLD_HI}}>{p}</span> : <span key={i}>{p}</span>));
const SIGN: [number, number] = [122.57, 133];
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const up = f >= S(SIGN[0]);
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
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: up ? 1098 : 1388, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, lineHeight: 1.3, color: '#fff', whiteSpace: 'nowrap',
            WebkitTextStroke: up ? '0px transparent' : '8px rgba(10,8,6,.66)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            <span style={up ? {background: 'rgba(22,14,10,.62)', borderRadius: 999, padding: '4px 28px 6px'} : undefined}>{renderRich(s.t)}</span>
          </div>
        );
      })}
    </>
  );
};

// Chuyển cảnh nhẹ tại các điểm cắt CapCut: phóng 3.5% + nhòe 4px trong 4 frame mỗi bên
const CUTS = [115, 203, 284, 832, 974, 1125, 1170, 1492, 1849, 1903, 2341, 2588, 2892, 3094, 3677];
const cam = (f: number) => {
  let z = 1, bl = 0;
  for (const c of CUTS) {
    const d = f - c;
    if (d >= -4 && d < 0) { const k = (d + 5) / 5; z = 1 + 0.035 * k; bl = 4 * k; }
    if (d >= 0 && d < 6) { const k = 1 - Easing.out(Easing.cubic)(d / 6); z = 1 + 0.035 * k; bl = 4 * k; }
  }
  return {z, bl};
};

export const Bc: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  const {z, bl} = cam(f);
  const signOn = f >= S(SIGN[0]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, filter: bl > 0.05 ? `blur(${bl}px)` : undefined}}>
        <OffthreadVideo src={staticFile('bvcal/base.mp4')} muted />
      </AbsoluteFill>
      {/* lớp tối mềm phía dưới để chữ trắng đọc được trên hộp kem */}
      <AbsoluteFill style={{background: signOn
        ? 'transparent'
        : 'linear-gradient(180deg, rgba(10,7,5,0) 50%, rgba(10,7,5,.30) 60%, rgba(10,7,5,.56) 70%, rgba(10,7,5,.6) 80%, rgba(10,7,5,.35) 100%)'}} />

      {/* HOOK */}
      <LowBlock a={0.15} b={3.7}>
        <Kicker at={0.15}>Bvlgari · Eau Parfumée</Kicker>
        <Hair at={0.15} />
        <Main size={84}>Calendar 2027</Main>
        <Reveal at={1.95}><Main size={42} italic color={GOLD_HI}>unboxing cùng Darren</Main></Reveal>
      </LowBlock>
      <LowBlock a={3.85} b={7.45}>
        <Kicker at={3.85}>Hoa văn đặc trưng</Kicker>
        <Hair at={3.85} />
        <Main size={78} italic>vàng ánh kim</Main>
      </LowBlock>
      <LowBlock a={7.6} b={10.45}>
        <Kicker at={7.6}>Lần này là màu</Kicker>
        <Hair at={7.6} />
        <Main size={78} italic color={MINT}>xanh pastel</Main>
      </LowBlock>
      <LowBlock a={10.6} b={13.25}>
        <Kicker at={10.6}>Cảm hứng</Kicker>
        <Hair at={10.6} />
        <Main size={78} italic>nước Ý</Main>
      </LowBlock>

      {/* 7 NGÀY */}
      <LowBlock a={13.4} b={26.55}>
        <Swap h={39} items={[[13.4, 17.1, <Kicker>Set chỉ có</Kicker>], [17.1, 1e9, <Kicker>Không mở trước · giữ bất ngờ</Kicker>]]} />
        <div style={{height: 10}} />
        <Swap h={92} items={[[13.4, 17.1, <Main size={78}>7 ngày</Main>], [17.1, 1e9, <Main size={70} italic>cùng Darren đoán</Main>]]} />
        <div style={{height: 14}} />
        <DayRow cur={0} at={15.46} stagger={0.12} />
      </LowBlock>

      <Day d={25} a={26.66} b={34.3} lines={[[26.66, 29.95, <Main size={78}>Ngày 25</Main>], [29.95, 1e9, <Main size={66} italic>bên trong là gì?</Main>]]} />
      <Day d={26} a={34.4} b={41.8} lines={[[34.4, 36.9, <Main size={78}>Ngày 26</Main>], [36.9, 1e9, <Main size={66} italic>ngăn kéo bí mật</Main>]]} />
      <Day d={27} a={41.92} b={49.55} kicker={[[41.92, 47.0, 'Ô ngày 27'], [47.0, 1e9, 'Bạn đoán là gì?']]}
        lines={[[41.92, 43.8, <Main size={78}>Ngày 27</Main>], [43.8, 47.0, <Main size={66} italic>to hơn</Main>], [47.0, 1e9, <Main size={60} italic>comment cho Darren</Main>]]} />
      <Day d={28} a={49.64} b={54.7} lines={[[49.64, 51.4, <Main size={78}>Ngày 28</Main>], [51.4, 1e9, <Main size={66} italic>một ống dài</Main>]]} />
      <Day d={29} a={58.58} b={68.9} lines={[[58.58, 64.4, <Main size={78}>Ngày 29</Main>], [64.4, 1e9, <Main size={66} italic>đậm chất Ý</Main>]]} />
      <Day d={30} a={69.0} b={82.35} kicker={[[69.0, 75.4, 'Ô ngày 30'], [75.4, 1e9, 'Bạn đoán là gì?']]}
        lines={[[69.0, 72.4, <Main size={78}>Ngày 30</Main>], [72.4, 75.4, <Main size={66} italic>to lắm</Main>], [75.4, 1e9, <Main size={60} italic>comment cho Darren</Main>]]} />
      <Day d={31} a={82.46} b={86.6} kicker={[[82.46, 84.0, 'Ô cuối cùng'], [84.0, 1e9, 'Darren đoán là']]}
        lines={[[82.46, 84.0, <Main size={78}>Ngày 31</Main>], [84.0, 1e9, <Main size={56} italic>chai nước hoa full size?</Main>]]} />

      {/* QUÀ TẶNG */}
      <LowBlock a={86.75} b={96.25}>
        <Swap h={39} items={[[86.75, 90.8, <Kicker>Mua để khui chung vui</Kicker>], [90.8, 93.75, <Kicker>Hoặc mua để</Kicker>], [93.75, 1e9, <Kicker>Như một</Kicker>]]} />
        <Hair at={86.75} />
        <Swap h={92} items={[[86.75, 90.8, <Main size={70} italic>cuối năm</Main>], [90.8, 93.75, <Main size={74} italic>tặng quà</Main>], [93.75, 1e9, <Main size={70} italic>box quà bí mật</Main>]]} />
      </LowBlock>
      <LowBlock a={96.4} b={102.95}>
        <Kicker at={96.4}>Chào đón năm mới</Kicker>
        <Hair at={96.4} />
        <Main size={66} italic>bằng những bất ngờ</Main>
      </LowBlock>
      <LowBlock a={103.1} b={106.95}>
        <Kicker at={103.1}>Món siêu hiếm</Kicker>
        <Hair at={103.1} />
        <Main size={80}>Calendar 2027</Main>
      </LowBlock>
      <LowBlock a={107.05} b={119.5}>
        <Swap h={39} items={[[107.05, 113.5, <Kicker>Quà tặng kèm</Kicker>], [113.5, 116.05, <Kicker>Nhanh tay kẻo hết set</Kicker>], [116.05, 1e9, <Kicker>Quà tặng · chọn 1 trong 2</Kicker>]]} />
        <Hair at={107.05} />
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 22}}>
          <Reveal at={108.3}><Main size={62} italic>Sữa tắm</Main></Reveal>
          <Reveal at={109.8}><Main size={36} color={GOLD}>hoặc</Main></Reveal>
          <Reveal at={109.9}><Main size={62} italic>Body lotion</Main></Reveal>
        </div>
        <Reveal at={110.4}>
          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 25, letterSpacing: '0.08em', color: '#fff', opacity: 0.9, textShadow: SH, marginTop: 6, whiteSpace: 'nowrap'}}>full size · tùy theo list cửa hàng</div>
        </Reveal>
      </LowBlock>

      {/* đoạn cầm bảng Takashimaya: chỉ 1 chip nhỏ trên phụ đề */}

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
