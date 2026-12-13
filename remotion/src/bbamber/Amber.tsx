// Burberry Goddess Amber Vanilla – review chuyên nghiệp + bảng note hương động (13/12/2026)
// Clip Darren đã cắt sẵn (43.5 s) → chỉ thêm lớp chữ. Mọi chữ ở nửa dưới (mép dưới khối y=1400, phụ đề top 1446),
// căn giữa thật x=540, không đè mặt. Note hương theo mô tả chính hãng Burberry.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Easing, interpolate, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {loadFonts} from '../fonts';
import SUBS from './subs.json';

export const FPS = 30;
export const TOTAL_F = 1304;
const CX = 190; const CW = 700;
const GOLD = '#E9C98E';
const GOLD2 = '#F6E2B6';
const SANS = 'Be Vietnam Pro';
const SERIF = 'NSD';
const SH = '0 2px 4px rgba(0,0,0,.45), 0 0 22px rgba(0,0,0,.4)';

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
const vis = (f: number, a: number, b: number, inF = 12, outF = 10, dy = 16) => {
  const i = interpolate(f, [a, a + inF], [0, 1], {...cl, easing: EIN});
  const o = interpolate(f, [b - outF, b], [1, 0], {...cl, easing: EOUT});
  const p = Math.min(i, o);
  return {opacity: p, transform: `translateY(${(1 - i) * dy - (1 - o) * 6}px)`, filter: `blur(${(1 - p) * 8}px)`};
};
// Hiện dần + nới bề ngang → hàng chữ luôn căn giữa theo các mục ĐÃ hiện
const Grow: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [S(at), S(at) + 12], [0, 1], {...cl, easing: EIN});
  return <div style={{...style, maxWidth: w * 520, flexShrink: 0, whiteSpace: 'nowrap', ...vis(f, S(at), 1e9, 10, 8, 12)}}>{children}</div>;
};
const Reveal: React.FC<{at: number; until?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, until = 1e9, children, style}) => {
  const f = useCurrentFrame();
  return <div style={{...style, ...vis(f, S(at), S(until), 10, 8, 12)}}>{children}</div>;
};

// ---------- chữ ----------
const Kicker: React.FC<{children: React.ReactNode; at?: number; size?: number}> = ({children, at = 0, size = 25}) => {
  const f = useCurrentFrame();
  const ls = interpolate(f, [S(at), S(at) + 20], [0.42, 0.26], {...cl, easing: EIN});
  return <div style={{fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: `${ls}em`, marginRight: `-${ls}em`, color: GOLD, textShadow: SH, textTransform: 'uppercase', whiteSpace: 'nowrap', textAlign: 'center'}}>{children}</div>;
};
const Hair: React.FC<{at: number; w?: number}> = ({at, w = 110}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [S(at) + 4, S(at) + 18], [0, 1], {...cl, easing: EIN});
  return <div style={{width: w * p, height: 1.5, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, margin: '12px auto'}} />;
};
const Main: React.FC<{children: React.ReactNode; size?: number; italic?: boolean; color?: string}> = ({children, size = 84, italic, color = '#fff'}) => (
  <div style={{fontFamily: SERIF, fontWeight: italic ? 400 : 500, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.12, color, textShadow: SH, letterSpacing: '-0.01em', fontVariantNumeric: 'lining-nums', whiteSpace: 'nowrap', textAlign: 'center', paddingTop: '0.12em'}}>{children}</div>
);
const Dots: React.FC<{items: [number, string][]; size?: number}> = ({items, size = 52}) => (
  <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 16}}>
    {items.map(([t, s], i) => (
      <Grow key={i} at={t} style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
        {i > 0 && <span style={{color: GOLD, fontSize: size * 0.5, textShadow: SH}}>·</span>}
        <Main size={size} italic>{s}</Main>
      </Grow>
    ))}
  </div>
);
const Chip: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => (
  <Grow at={at} style={{padding: '0 7px'}}>
    <div style={{border: `1.5px solid ${GOLD}`, borderRadius: 999, padding: '9px 26px', fontFamily: SANS, fontWeight: 600, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', background: 'rgba(20,12,6,.42)', letterSpacing: '0.02em'}}>{children}</div>
  </Grow>
);
// Khối neo đáy: mép dưới y=1400, không bao giờ lên vùng mặt
const Block: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 2 || f > S(b) + 2) return null;
  return <div style={{position: 'absolute', left: CX, width: CW, bottom: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', ...vis(f, S(a), S(b))}}>{children}</div>;
};

// ---------- icon nét vàng vẽ dần ----------
const leafD = (() => {
  const pts: [number, number][] = [[-118, 25], [-96, 12], [-76, 24], [-56, 37], [-36, 17], [-18, 27], [0, 40], [18, 27], [36, 17], [56, 37], [76, 24], [96, 12], [118, 25], [160, 9], [200, 9]];
  return 'M' + pts.map(([a, r]) => `${(50 + r * Math.sin((a * Math.PI) / 180)).toFixed(1)} ${(46 - r * Math.cos((a * Math.PI) / 180)).toFixed(1)}`).join(' L') + ' Z';
})();
const POD = ['M20 84 C34 62 56 38 82 18', 'M27 88 C42 66 63 42 84 25', 'M20 84 C21 87 24 89 27 88', 'M82 18 C85 19 86 22 84 25'];
type Kind = 'lavender' | 'maple' | 'infusion' | 'caviar' | 'absolute' | 'roasted' | 'amber';
const ICON: Record<Kind, string[]> = {
  lavender: ['M50 93 L50 20', 'M50 80 Q37 71 32 58', 'M50 74 Q63 65 68 54',
    ...[0, 1, 2, 3, 4, 5].map((i) => { const y = 24 + i * 8; const s = i % 2 ? 1 : -1; return `M50 ${y + 7} C${50 + s * 2} ${y + 2} ${50 + s * 9} ${y - 2} ${50 + s * 10} ${y - 6} C${50 + s * 4} ${y - 5} ${50 + s} ${y + 1} 50 ${y + 7}`; })],
  maple: [leafD, 'M50 55 L50 92', 'M50 46 L50 20', 'M50 46 L26 30', 'M50 46 L74 30', 'M76 64 C76 64 68 74 68 79 a8 8 0 0 0 16 0 C84 74 76 64 76 64 Z'],
  infusion: [...POD, 'M34 14 C34 14 24 27 24 34 a10 10 0 0 0 20 0 C44 27 34 14 34 14 Z'],
  caviar: [...POD, ...[[34, 70], [44, 60], [54, 50], [64, 40], [40, 74], [50, 64], [60, 54], [70, 44]].map(([x, y]) => `M${x} ${y} m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0`)],
  absolute: [...POD, ...[0, 72, 144, 216, 288].map((a) => { const r = (a * Math.PI) / 180; const x = 30 + 10 * Math.sin(r), y = 30 - 10 * Math.cos(r); return `M30 30 Q${(30 + 14 * Math.sin(r - 0.5)).toFixed(1)} ${(30 - 14 * Math.cos(r - 0.5)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} Q${(30 + 14 * Math.sin(r + 0.5)).toFixed(1)} ${(30 - 14 * Math.cos(r + 0.5)).toFixed(1)} 30 30`; })],
  roasted: [...POD, 'M22 40 C16 32 28 26 22 16', 'M34 34 C28 26 40 20 34 10', 'M46 30 C41 23 50 18 46 10'],
  amber: ['M50 12 L82 34 L72 84 L28 84 L18 34 Z', 'M18 34 L82 34', 'M50 12 L37 34 L50 84', 'M50 12 L63 34 L50 84', 'M28 84 L37 34', 'M72 84 L63 34'],
};
const Icon: React.FC<{kind: Kind; at: number; size: number}> = ({kind, at, size}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [S(at), S(at) + 26], [0, 1], {...cl, easing: Easing.bezier(0.33, 0, 0.2, 1)});
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id={`g-${kind}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1CF" /><stop offset=".55" stopColor={GOLD} /><stop offset="1" stopColor="#B9874A" /></linearGradient>
      </defs>
      {ICON[kind].map((d, i) => (
        <path key={i} d={d} pathLength={1} fill="none" stroke={`url(#g-${kind})`} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, Math.max(0, p * 1.25 - i * 0.04))} />
      ))}
    </svg>
  );
};
const Medal: React.FC<{kind: Kind; at: number; d?: number; name: string; en: string; badge?: boolean}> = ({kind, at, d = 124, name, en, badge}) => {
  const f = useCurrentFrame();
  const t = f - S(at);
  const pop = interpolate(t, [0, 14], [0, 1], {...cl, easing: EIN});
  const glow = badge ? 0.5 + 0.5 * Math.sin(t / 9) : 0;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: d + 40, opacity: pop, transform: `translateY(${(1 - pop) * 18}px)`, filter: `blur(${(1 - pop) * 6}px)`}}>
      <div style={{position: 'relative', width: d, height: d, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(circle at 35% 30%, rgba(120,72,30,.55), rgba(28,16,8,.82) 70%)',
        border: `1.5px solid rgba(233,201,142,${0.55 + glow * 0.4})`,
        boxShadow: badge ? `0 0 ${18 + glow * 22}px rgba(240,190,110,${0.35 + glow * 0.3})` : '0 6px 18px rgba(0,0,0,.35)'}}>
        <Icon kind={kind} at={at + 0.1} size={d * 0.6} />
        {badge && (
          <div style={{position: 'absolute', top: -10, right: -16, background: `linear-gradient(135deg, ${GOLD2}, #C89550)`, color: '#2A170A', fontFamily: SANS, fontWeight: 800, fontSize: 16, letterSpacing: '0.14em', padding: '5px 10px 5px 12px', borderRadius: 999, transform: `scale(${interpolate(t, [8, 18], [0.4, 1], {...cl, easing: Easing.out(Easing.back(2))})})`, opacity: interpolate(t, [8, 12], [0, 1], cl)}}>MỚI</div>
        )}
      </div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: d < 130 ? 28 : 32, color: '#fff', marginTop: 12, whiteSpace: 'nowrap', textShadow: SH, lineHeight: 1.15, paddingTop: '0.1em'}}>{name}</div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 13, letterSpacing: '0.2em', color: GOLD, marginTop: 3, whiteSpace: 'nowrap'}}>{en}</div>
    </div>
  );
};
// Sao 4 cánh lấp lánh quanh vanilla mới
const Sparks: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const t = f - S(at);
  if (t < 0) return null;
  const P = [[-70, -50, 0], [72, -62, 9], [88, 30, 17], [-84, 22, 25], [10, -84, 33]];
  return (
    <>
      {P.map(([x, y, o], i) => {
        const k = ((t + o) % 40) / 40;
        const s = Math.sin(k * Math.PI);
        return <svg key={i} width="26" height="26" viewBox="-13 -13 26 26" style={{position: 'absolute', left: `calc(50% + ${x}px - 13px)`, top: `calc(62px + ${y}px)`, opacity: s * interpolate(t, [0, 10], [0, 1], cl), transform: `scale(${0.4 + s * 0.7})`}}>
          <path d="M0 -12 Q1.5 -1.5 12 0 Q1.5 1.5 0 12 Q-1.5 1.5 -12 0 Q-1.5 -1.5 0 -12Z" fill={GOLD2} />
        </svg>;
      })}
    </>
  );
};

// ---------- BẢNG NOTE HƯƠNG ----------
const CARD = {left: 190, top: 930, w: 700, h: 470};
const TIERS: [string, string, number][] = [['Hương đầu', 'TOP', 10.3], ['Hương giữa', 'HEART', 14.9], ['Hương cuối', 'BASE', 26.08]];
const NA = 10.3, NB = 29.86;
const Group: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const f = useCurrentFrame();
  if (f < S(a) - 1 || f > S(b) + 1) return null;
  // vào: vệt nhòe ngang co lại; ra: giãn + nhòe, chồng nhau 3 frame
  const i = interpolate(f, [S(a), S(a) + 10], [0, 1], {...cl, easing: Easing.out(Easing.exp)});
  const o = interpolate(f, [S(b) - 8, S(b) + 1], [1, 0], {...cl, easing: EOUT});
  const p = Math.min(i, o);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center',
      opacity: p, transform: `translateX(${(1 - i) * 50 - (1 - o) * 40}px) scaleX(${1 + (1 - i) * 0.12 + (1 - o) * 0.15})`, filter: `blur(${(1 - p) * 10}px)`}}>
      {children}
    </div>
  );
};
const NotesCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S(NA) - 1 || f > S(NB) + 1) return null;
  const t = f / FPS;
  const i = interpolate(f, [S(NA), S(NA) + 16], [0, 1], {...cl, easing: EIN});
  const o = interpolate(f, [S(NB) - 12, S(NB)], [1, 0], {...cl, easing: EOUT});
  const p = Math.min(i, o);
  const tier = t < 14.9 ? 0 : t < 26.08 ? 1 : 2;
  // thanh tiến trình chạy mượt giữa các tầng
  const prog = interpolate(t, [10.4, 11.0, 14.9, 15.5, 26.08, 26.7], [0, 0.17, 0.17, 0.5, 0.5, 0.83], {...cl, easing: EIN});
  const shine = interpolate(f, [S(NA) + 8, S(NA) + 32], [-0.3, 1.3], cl);
  return (
    <div style={{position: 'absolute', left: CARD.left, top: CARD.top, width: CARD.w, height: CARD.h, borderRadius: 36, overflow: 'hidden',
      opacity: p, transform: `translateY(${(1 - i) * 40 + (1 - o) * 10}px) scale(${0.97 + 0.03 * i})`,
      boxShadow: '0 24px 60px rgba(0,0,0,.45)', border: '1px solid rgba(233,201,142,.38)'}}>
      {/* kính mờ: video mờ render sẵn, cùng toạ độ khung hình */}
      <div style={{position: 'absolute', left: -CARD.left, top: -CARD.top, width: 1080, height: 1920}}>
        <OffthreadVideo src={staticFile('bbamber/blur.mp4')} muted />
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(34,20,10,.55), rgba(20,11,5,.72))'}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 70% at 20% 0%, rgba(240,190,110,.16), transparent 60%)'}} />
      <div style={{position: 'absolute', top: 0, bottom: 0, width: 160, left: `${shine * 100}%`, transform: 'skewX(-20deg)', background: 'linear-gradient(90deg, transparent, rgba(255,236,200,.22), transparent)'}} />

      {/* tiêu đề + tab tầng hương */}
      <div style={{position: 'absolute', top: 26, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 16, letterSpacing: '0.3em', color: GOLD}}>
        THÁP HƯƠNG · NHÓM HƯƠNG HỔ PHÁCH
      </div>
      <div style={{position: 'absolute', top: 66, left: 60, right: 60, height: 60}}>
        <div style={{position: 'absolute', top: 11, left: 0, right: 0, height: 1.5, background: 'rgba(233,201,142,.25)'}} />
        <div style={{position: 'absolute', top: 11, left: 0, width: `${prog * 100}%`, height: 1.5, background: `linear-gradient(90deg, transparent, ${GOLD2})`}} />
        {TIERS.map(([vn, en], k) => {
          const on = tier === k, done = tier > k;
          return (
            <div key={k} style={{position: 'absolute', left: `${(k * 2 + 1) / 6 * 100}%`, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: 22, height: 22, borderRadius: '50%', border: `1.5px solid ${GOLD}`, background: on ? GOLD2 : done ? 'rgba(233,201,142,.45)' : 'rgba(20,11,5,.9)', boxShadow: on ? '0 0 14px rgba(246,226,182,.8)' : 'none'}} />
              <div style={{marginTop: 8, fontFamily: SANS, fontWeight: on ? 700 : 500, fontSize: 19, color: on ? '#fff' : 'rgba(255,255,255,.5)', whiteSpace: 'nowrap', letterSpacing: '0.02em'}}>{vn}</div>
            </div>
          );
        })}
      </div>

      {/* HƯƠNG ĐẦU */}
      <Group a={10.3} b={14.9}>
        <div style={{display: 'flex', gap: 70, justifyContent: 'center', marginTop: 12}}>
          <Medal kind="lavender" at={10.9} d={150} name="Oải hương" en="LAVENDER ESSENCE" />
          <Medal kind="maple" at={11.8} d={150} name="Siro lá phong" en="MAPLE SYRUP ACCORD" />
        </div>
      </Group>
      {/* HƯƠNG GIỮA – mở bằng câu dẫn, rồi bộ tứ vanilla */}
      <Group a={14.9} b={16.4}>
        <div style={{marginTop: 70, fontFamily: SANS, fontWeight: 600, fontSize: 18, letterSpacing: '0.3em', color: GOLD}}>MỘT LÁT SAU</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: '#fff', marginTop: 6, whiteSpace: 'nowrap', paddingTop: '0.1em'}}>nhân vật chính xuất hiện</div>
      </Group>
      <Group a={16.38} b={26.08}>
        <div style={{position: 'relative', display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10}}>
          <Medal kind="infusion" at={16.6} d={112} name="Infusion" en="VANILLA" />
          <Medal kind="caviar" at={16.95} d={112} name="Caviar" en="VANILLA" />
          <Medal kind="absolute" at={17.35} d={112} name="Absolute" en="VANILLA" />
          <div style={{position: 'relative'}}>
            <Medal kind="roasted" at={19.2} d={112} name="Rang" en="VANILLA" badge />
            <Sparks at={19.5} />
          </div>
        </div>
        <div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 16, alignItems: 'baseline'}}>
          {([[23.3, 'khói'], [24.25, 'ngọt'], [25.35, 'caramel']] as [number, string][]).map(([a, s], k) => (
            <Grow key={k} at={a} style={{display: 'flex', gap: 14, alignItems: 'baseline'}}>
              {k > 0 && <span style={{color: GOLD, fontSize: 22}}>·</span>}
              <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 34, color: GOLD2, whiteSpace: 'nowrap'}}>{s}</span>
            </Grow>
          ))}
        </div>
      </Group>
      {/* HƯƠNG CUỐI */}
      <Group a={26.08} b={NB + 1}>
        <Medal kind="amber" at={26.4} d={160} name="Hổ phách" en="AMBERY ACCORD" />
        <div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 10, alignItems: 'baseline'}}>
          <Grow at={28.3}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 30, color: GOLD2}}>ấm áp hơn</span></Grow>
          <Grow at={29.1} style={{display: 'flex', gap: 14, alignItems: 'baseline'}}><span style={{color: GOLD, fontSize: 22}}>·</span><span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 30, color: GOLD2}}>sâu lắng hơn</span></Grow>
        </div>
      </Group>
    </div>
  );
};

// ---------- phụ đề 1 dòng ----------
const renderRich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color: GOLD2, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500}}>{p}</span> : <span key={i}>{p}</span>));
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
        const fs = Math.min(44, Math.floor(CW / (0.55 * len)));
        return (
          <div key={i} style={{position: 'absolute', left: CX, width: CW, top: 1446, textAlign: 'center', opacity: p, transform: `translateY(${(1 - pi) * 8}px)`, filter: `blur(${(1 - p) * 5}px)`,
            fontFamily: SANS, fontWeight: 600, fontSize: fs, color: '#fff', whiteSpace: 'nowrap',
            WebkitTextStroke: '7px rgba(12,8,5,.5)', paintOrder: 'stroke fill', textShadow: '0 2px 14px rgba(0,0,0,.45)'}}>
            {renderRich(s.t)}
          </div>
        );
      })}
    </>
  );
};

// điểm cắt trong clip CapCut → phóng nhẹ + nhòe cho mượt
const CUTS = [5.4, 7.6, 11.07, 12.53, 16.67, 18.87, 21.73, 30.13, 32.4, 37.33, 41.93];
const Pin: React.FC = () => (
  <svg width="24" height="30" viewBox="0 0 22 28" style={{marginRight: 12, flex: 'none'}}>
    <path d="M11 1.5C5.8 1.5 1.8 5.5 1.8 10.6c0 6.6 9.2 15.9 9.2 15.9s9.2-9.3 9.2-15.9C20.2 5.5 16.2 1.5 11 1.5z" fill="none" stroke={GOLD} strokeWidth="2" />
    <circle cx="11" cy="10.5" r="3.2" fill={GOLD} />
  </svg>
);

export const Amber: React.FC<{safe?: boolean}> = ({safe}) => {
  loadFonts(); loadSerif();
  const f = useCurrentFrame();
  let k = 0;
  for (const c of CUTS) {
    const d = f - S(c);
    if (d >= -4 && d < 0) k = Math.max(k, interpolate(d, [-4, 0], [0, 1], cl));
    if (d >= 0 && d <= 6) k = Math.max(k, interpolate(d, [0, 6], [1, 0], {...cl, easing: EIN}));
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1 + 0.035 * k})`, filter: `blur(${4 * k}px) contrast(1.04) saturate(1.04)`}}>
        <OffthreadVideo src={staticFile('bbamber/base.mp4')} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(130% 90% at 50% 40%, transparent 55%, rgba(10,6,3,.35) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,8,4,0) 46%, rgba(14,8,4,.32) 60%, rgba(14,8,4,.55) 76%, rgba(14,8,4,.5) 84%, rgba(14,8,4,.15) 95%)'}} />

      {/* HOOK */}
      <Block a={0.15} b={2.05}>
        <Kicker at={0.15}>Review nhanh</Kicker>
        <Hair at={0.15} />
        <Main size={86}>Burberry Goddess</Main>
        <Reveal at={0.7}><Main size={50} italic color={GOLD2}>Amber Vanilla</Main></Reveal>
      </Block>
      <Block a={2.45} b={4.82}>
        <Kicker at={2.45}>Phiên bản mới</Kicker>
        <Hair at={2.45} />
        <Main size={80}>Bộ 3 vanilla</Main>
        <Reveal at={4.3}><Main size={48} italic color={GOLD2}>quen thuộc</Main></Reveal>
      </Block>
      <Block a={4.86} b={7.88}>
        <Kicker at={4.86}>Lần này có thêm</Kicker>
        <Hair at={4.86} />
        <Main size={84}>+1 vanilla mới</Main>
        <div style={{height: 4}} />
        <Dots size={46} items={[[6.4, 'ngọt ấm hơn'], [7.3, 'sâu hơn']]} />
      </Block>
      <Block a={7.92} b={10.3}>
        <Kicker at={7.92}>Eau de Parfum Intense</Kicker>
        <Hair at={7.92} />
        <Main size={84}>Goddess</Main>
        <Reveal at={8.3}><Main size={70} italic color={GOLD2}>Amber Vanilla</Main></Reveal>
      </Block>

      <NotesCard />

      <Block a={29.9} b={34.2}>
        <Kicker at={29.9}>Hợp nhất với</Kicker>
        <Hair at={29.9} />
        <div style={{display: 'flex', gap: 0, justifyContent: 'center', marginTop: 6}}>
          <Chip at={31.6}>Mùa lạnh</Chip>
          <Chip at={32.25}>Tiệc tối</Chip>
          <Chip at={33.2}>Lễ cuối năm</Chip>
        </div>
      </Block>
      <Block a={34.24} b={36.94}>
        <Kicker at={34.24}>Xịt lên là thành</Kicker>
        <Hair at={34.24} />
        <Main size={74} italic>nhân vật chính</Main>
        <Reveal at={36.0}><Main size={44} color={GOLD2}>của buổi tiệc</Main></Reveal>
      </Block>
      <Block a={36.98} b={40.58}>
        <Kicker at={36.98}>Tóm lại</Kicker>
        <Hair at={36.98} />
        <Dots size={58} items={[[37.95, 'ngọt ấm'], [38.5, 'nữ tính'], [39.1, 'sang']]} />
        <Reveal at={39.5}><div style={{marginTop: 14, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: '#fff', letterSpacing: '0.04em', textShadow: SH}}>Nhất định phải thử</div></Reveal>
      </Block>
      <Block a={40.64} b={43.45}>
        <Kicker at={40.64}>Ghé test liền</Kicker>
        <Hair at={40.64} />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Pin /><Main size={66}>Burberry</Main></div>
        <Reveal at={41.5}><Main size={46} italic color={GOLD2}>Takashimaya</Main></Reveal>
      </Block>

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
