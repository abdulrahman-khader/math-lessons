import { useState } from 'react';
import { useSlide } from '../context';
import { num } from '../digits';
import { sAns } from '../sound';
import { lerp, rich, tw } from './Clip';
import { useRemoteWidget } from './Primary';
import { Btn, Txt } from './SubTools';

/*
 * قسمة مضاعفات ١٠ و١٠٠ و١٠٠٠ (الرابع ٧-٢): المقسوم قطع متساوية (١٠٠ مثلًا) تُوزَّع على صفوف منقّطة بعدد المقسوم عليه،
 * فيُرى أن ٥٦ مئةً ÷ ٨ هي ٧ مئاتٍ كما أن ٥٦ ÷ ٨ = ٧.
 * TileModel: مع خطوات الحل (m0 القطع، m1 التوزيع). ZerosDivide: يضيف المعلم صفرًا كل مرة ويغيّر الأعداد. ClipTiles: داخل المقطع.
 */

const COLORS = ['#E8793A', '#1F62B0', '#067A3A', '#8E3B9E'];
const INK = '#0b1226';
const [W, H] = [760, 500];

interface Tiles {
  /** المقسوم عليه */
  d: number;
  /** ناتج الحقيقة الأساسية */
  q: number;
  /** عدد الأصفار المضافة: قيمة القطعة ١ أو ١٠ أو ١٠٠ أو ١٠٠٠ */
  k: number;
}

const pow = (k: number) => 10 ** k;

/** مقاسات القطع ومكان كل قطعة قبل التوزيع وبعده. القطع تبدأ من اليمين */
function layout({ d, q }: Tiles) {
  const loose = Math.min(10, Math.max(q, Math.ceil(Math.sqrt(d * q * 1.2))));
  const px = Math.min(96, (W - 30) / Math.max(loose, q));
  const py = Math.min(74, (H - 10) / d, (H - 10) / Math.ceil((d * q) / loose));
  const [w, h] = [px - 8, Math.min(py - 16, px * 0.62)];
  const right = W - 14;
  return {
    w,
    h,
    from: (j: number) => [right - ((j % loose) + 1) * px + 8, 8 + Math.floor(j / loose) * (h + 10)] as const,
    to: (j: number) => [right - (Math.floor(j / d) + 1) * px + 8, (j % d) * py + py / 2 - h / 2 + 4] as const,
    box: (g: number) => ({ x: right - q * px, y: g * py + 7, width: q * px + 8, height: py - 6 }),
  };
}

function Tile({ k, w, h }: { k: number; w: number; h: number }) {
  const size = Math.min(h * 0.72, w / (0.62 * (k + 1)));
  return (
    <>
      <rect width={w} height={h} rx={6} fill={COLORS[k]} />
      <Txt x={w / 2} y={h / 2 + size * 0.34} size={size} color="#fff">{num(pow(k))}</Txt>
    </>
  );
}

const Rows = ({ t, op = 1 }: { t: Tiles; op?: number }) => {
  const L = layout(t);
  return (
    <g opacity={op}>
      {Array.from({ length: t.d }, (_, g) => <rect key={g} {...L.box(g)} rx={12} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 7" />)}
    </g>
  );
};

/** القطع موزّعة أو غير موزّعة، والحركة بينهما بـCSS */
function Board({ shared, ...t }: Tiles & { shared: boolean }) {
  const L = layout(t);
  const n = t.d * t.q;
  return (
    <>
      {shared && <Rows t={t} />}
      {Array.from({ length: n }, (_, j) => {
        const [x, y] = shared ? L.to(j) : L.from(j);
        return <g key={j} className="stcube" style={{ transform: `translate(${x}px, ${y}px)`, transitionDelay: `${Math.round((j / n) * 500)}ms` }}><Tile k={t.k} w={L.w} h={L.h} /></g>;
      })}
    </>
  );
}

/** القطع بجانب خطوات الحل: m0 تظهر القطع، m1 تتوزع */
export function TileModel(t: Tiles) {
  const { activeHl } = useSlide();
  const shared = activeHl.has('m1');
  const on = shared || activeHl.has('m0');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="divsvg" role="img" aria-label={`${num(t.d * t.q)} قطعة، كل قطعة ${num(pow(t.k))}، على ${num(t.d)} مجموعات`}>
      {on && <g className="stpop"><Board {...t} shared={shared} /></g>}
    </svg>
  );
}

/** القطع داخل المقطع (دالة في الزمن): تتوزع ابتداءً من at */
export function ClipTiles({ t, at, d, q, k }: Tiles & { t: number; at: number }) {
  const T = { d, q, k };
  const L = layout(T);
  const n = d * q;
  return (
    <g>
      <Rows t={T} op={tw(t, at - 0.6, at)} />
      {Array.from({ length: n }, (_, j) => {
        const m = tw(t, at + (j / n) * 1.4, at + (j / n) * 1.4 + 0.9);
        const [a, b] = [L.from(j), L.to(j)];
        return <g key={j} transform={`translate(${lerp(a[0], b[0], m)} ${lerp(a[1], b[1], m)})`}><Tile k={k} w={L.w} h={L.h} /></g>;
      })}
    </g>
  );
}

/* ---------- الأداة ---------- */

const UNITS = [
  ['', '', ''],
  ['عَشَرَتَانِ', 'عَشَرَاتٍ', 'عَشَرَةً'],
  ['مِئَتَانِ', 'مِئَاتٍ', 'مِئَةً'],
  ['أَلْفَانِ', 'آلَافٍ', 'أَلْفًا'],
];
/** «٥٦ مئةً» و«٧ مئاتٍ»؛ الآحاد عدد وحده */
function unitText(n: number, k: number) {
  const [two, few, many] = UNITS[k];
  return k === 0 ? num(n) : n === 2 ? two : `${num(n)} ${n <= 10 ? few : many}`;
}

export const Step2 = ({ label, value, off, on }: { label: string; value: string; off: [boolean, boolean]; on: (by: 1 | -1) => void }) => (
  <div className="ffstep">
    <span>{label}</span>
    <button aria-label={`إنقاص ${label}`} disabled={off[0]} onClick={() => on(-1)}>−</button>
    <b>{value}</b>
    <button aria-label={`زيادة ${label}`} disabled={off[1]} onClick={() => on(1)}>+</button>
  </div>
);

/** نبدأ بالحقيقة الأساسية، ثم نضيف صفرًا كل مرة؛ الناتج مخفي حتى نوزّع */
export function ZerosDivide({ d: d0, q: q0 }: { d: number; q: number }) {
  const [{ d, q, k, done }, set] = useState({ d: d0, q: q0, k: 0, done: false });
  const limit = (v: number) => Math.max(2, Math.min(9, v));
  const setD = (v: number) => set({ d: limit(v), q, k: 0, done: false });
  const setQ = (v: number) => set({ d, q: limit(v), k: 0, done: false });
  const buttons = [
    { key: 's', label: 'نُوَزِّعُ', on: done, disabled: done },
    { key: 'z', label: 'نُضِيفُ صِفْرًا', on: false, disabled: !done || k === 3 },
    { key: 'r', label: 'مِنْ جَدِيدٍ', on: false, disabled: k === 0 && !done },
  ];
  const go = (key: string) => {
    if (key === 's') (set({ d, q, k, done: true }), sAns());
    else if (key === 'z') set({ d, q, k: k + 1, done: false });
    else set({ d, q, k: 0, done: false });
  };
  useRemoteWidget(
    () => ({
      title: 'القسمة ونمط الأصفار',
      info: `${num(d * q * pow(k))} ÷ ${num(d)}`,
      steppers: [
        { key: 'd', label: 'المقسوم عليه', value: d, min: 2, max: 9 },
        { key: 'q', label: 'ناتج الحقيقة', value: q, min: 2, max: 9 },
      ],
      buttons,
    }),
    (key, v) => {
      if (v !== undefined) {
        if (key === 'd') setD(v);
        if (key === 'q') setQ(v);
      } else if (buttons.some((b) => b.key === key && !b.disabled)) go(key);
    },
    [d, q, k, done],
  );
  const msg = done ? `فِي كُلِّ مَجْمُوعَةٍ: **${unitText(q, k)}**` : `مَعَنَا **${unitText(d * q, k)}**، نُوَزِّعُهَا عَلَى **${num(d)}**`;
  return (
    <div className="x5 subtool">
      <div className="zdrow">
        <div className="zdside">
          <div className="zdlines" aria-live="polite">
            {Array.from({ length: k + 1 }, (_, i) => (
              <div key={i} className={'eq' + (i === k ? ' now' : '')}>
                {num(d * q)}<b>{'٠'.repeat(i)}</b> ÷ {num(d)} ={i < k || done ? <> {num(q)}<b>{'٠'.repeat(i)}</b></> : null}
              </div>
            ))}
          </div>
          <Step2 label="الْمَقْسُومُ" value={num(d * q)} off={[q === 2, q === 9]} on={(by) => setQ(q + by)} />
          <Step2 label="الْمَقْسُومُ عَلَيْهِ" value={num(d)} off={[d === 2, d === 9]} on={(by) => setD(d + by)} />
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="zdsvg" role="img" aria-label={`${num(d * q)} قطعة من ${num(pow(k))}`}>
          <Board key={`${d}-${q}-${k}`} d={d} q={q} k={k} shared={done} />
        </svg>
      </div>
      <div className="fcap"><span>{rich(msg)}</span></div>
      <div className="hopx-ctrl">{buttons.map((b) => <Btn key={b.key} on={() => go(b.key)} off={b.disabled}>{b.label}</Btn>)}</div>
    </div>
  );
}
