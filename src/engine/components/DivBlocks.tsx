import { useState, type ReactNode } from 'react';
import { useSlide } from '../context';
import { num } from '../digits';
import { sAns } from '../sound';
import { lerp, rich, tw } from './Clip';
import { tensText } from './Fingers';
import { useRemoteWidget } from './Primary';
import { Btn, Pm, Txt, onesT } from './SubTools';

/*
 * القسمة بقطع النماذج كما في كتاب الرابع (استكشاف ٧-١): العشرات تُوزَّع على مجموعات منقّطة، والعشرات الباقية تُفكّ إلى آحاد، ثم تُوزَّع الآحاد، وما يبقى هو الباقي.
 * المراحل: ٠ المقسوم، ١ وزّعنا العشرات، ٢ فككنا العشرات الباقية، ٣ وزّعنا الآحاد.
 * كل مكعب يُرسم مرة واحدة ويتغير مكانه، فيُرى أن العشرة المفكوكة هي المكعبات نفسها.
 * DivModel: مع خطوات الحل (hl: m0…m3). DivExplorer: يغيّر المعلم أعداده. DivGroups: المجموعات جاهزة كما يرسمها الكتاب. ClipDiv: داخل المقطع.
 */

const ORANGE = '#E8793A';
const BLUE = '#1F62B0';
const RED = '#C62A1C';
const GREEN = '#067A3A';
const INK = '#0b1226';
const PAD = 12;

type Stage = -1 | 0 | 1 | 2 | 3;
type Spot = [x: number, y: number, size: number];

interface Dim {
  w: number;
  h: number;
  /** ضلع المكعب في العمود */
  cell: number;
  /** المسافة بين عمودين لم يوزَّعا */
  rod: number;
  x0: number;
  /** بداية الآحاد التي لم توزَّع، والمسافة بينها */
  ox: number;
  pitch: number;
  top: number;
  /** أعلى صف المجموعات */
  gy: number;
}
const MODEL: Dim = { w: 760, h: 596, cell: 24, rod: 36, x0: 14, ox: 290, pitch: 40, top: 8, gy: 318 };
const WIDE: Dim = { w: 900, h: 520, cell: 21, rod: 33, x0: 20, ox: 340, pitch: 35, top: 8, gy: 272 };

/** أعداد القسمة: qt وqo رقما الناتج، وlt العشرات الباقية، وones الآحاد بعد فكّها، وr الباقي */
function parts(a: number, d: number) {
  const [T, O] = [Math.floor(a / 10), a % 10];
  const qt = Math.floor(T / d);
  const lt = T - qt * d;
  const ones = O + lt * 10;
  const qo = Math.floor(ones / d);
  return { a, d, T, O, qt, lt, ones, qo, r: ones - qo * d };
}
type Parts = ReturnType<typeof parts>;

const onesCols = (p: Parts) => Math.ceil(p.qo / 5);
const groupW = (p: Parts, c: number) => 2 * PAD + p.qt * (c + 4) + onesCols(p) * (c + 4) - 4;
/** مكان المجموعة رقم g، والصف كله في وسط العرض */
function groupX(p: Parts, D: Dim, g: number) {
  const w = groupW(p, D.cell);
  const gap = Math.min(28, (D.w - p.d * w) / (p.d + 1));
  return (D.w - p.d * w - (p.d - 1) * gap) / 2 + g * (w + gap);
}
const inGroup = (p: Parts, D: Dim, g: number, tenSlot: number, i: number): Spot => [groupX(p, D, g) + PAD + tenSlot * (D.cell + 4), D.gy + PAD + i * D.cell, D.cell];
/** الآحاد في المجموعة أعمدة من ٥ تبدأ من الأسفل كما في الكتاب */
const oneInGroup = (p: Parts, D: Dim, g: number, s: number): Spot => [groupX(p, D, g) + PAD + (p.qt + Math.floor(s / 5)) * (D.cell + 4), D.gy + PAD + (10 - 2 * (s % 5) - 1) * D.cell, D.cell];

/** مكان الآحاد رقم j قبل توزيعها */
function looseOne(p: Parts, D: Dim, j: number): Spot {
  const many = p.ones > 30;
  const cols = many ? 15 : 5;
  const size = many ? D.pitch - 9 : D.pitch - 7;
  return [D.ox + (j % cols) * D.pitch, D.top + Math.floor(j / cols) * D.pitch, size];
}

/** مكان آحاد رقم j في مرحلة ما */
function oneSpot(p: Parts, D: Dim, j: number, stage: Stage): Spot {
  if (stage < 3) return looseOne(p, D, j);
  const shared = p.qo * p.d;
  return j < shared ? oneInGroup(p, D, j % p.d, Math.floor(j / p.d)) : looseOne({ ...p, ones: 0 }, D, j - shared);
}

interface CubeDef {
  key: string;
  at: (s: Stage) => Spot;
  /** ترتيب حركته داخل مرحلته، من ٠ إلى ١ */
  order: (s: Stage) => number;
  color: (s: Stage) => string;
}

function cubesOf(p: Parts, D: Dim): CubeDef[] {
  const out: CubeDef[] = [];
  const oneOrder = (j: number) => j / Math.max(1, p.ones);
  for (let k = 0; k < p.T; k++)
    for (let i = 0; i < 10; i++) {
      const loose: Spot = [D.x0 + k * D.rod, D.top + i * D.cell, D.cell];
      const shared = k < p.qt * p.d;
      const j = p.O + (k - p.qt * p.d) * 10 + i;
      out.push({
        key: `t${k}-${i}`,
        at: (s) => (shared ? (s >= 1 ? inGroup(p, D, k % p.d, Math.floor(k / p.d), i) : loose) : s >= 2 ? oneSpot(p, D, j, s) : loose),
        order: (s) => (shared ? k / Math.max(1, p.T) : s === 3 ? oneOrder(j) : i / 10),
        color: (s) => (!shared && s >= 2 ? BLUE : ORANGE),
      });
    }
  for (let j = 0; j < p.O; j++) out.push({ key: `o${j}`, at: (s) => oneSpot(p, D, j, s), order: () => oneOrder(j), color: () => ORANGE });
  return out;
}

const Box = ({ x, y, w, h, color = INK, op = 1 }: { x: number; y: number; w: number; h: number; color?: string; op?: number }) => <rect x={x} y={y} width={w} height={h} rx={20} fill="none" stroke={color} strokeWidth={3.5} strokeDasharray="11 8" opacity={op} />;

function Groups({ p, D, op = 1 }: { p: Parts; D: Dim; op?: number }) {
  return (
    <>
      {Array.from({ length: p.d }, (_, g) => (
        <Box key={g} x={groupX(p, D, g)} y={D.gy} w={groupW(p, D.cell)} h={10 * D.cell + 2 * PAD} op={op} />
      ))}
    </>
  );
}

/** إطار الباقي حول الآحاد التي لم تكفِ المجموعات */
function Rest({ p, D, op = 1 }: { p: Parts; D: Dim; op?: number }) {
  if (!p.r) return null;
  const rows = Math.ceil(p.r / 5);
  const w = Math.min(5, p.r) * D.pitch;
  return (
    <g opacity={op}>
      <Box x={D.ox - 12} y={D.top - 4} w={w + 18} h={rows * D.pitch + 4} color={RED} />
      <Txt x={D.ox + Math.max(w, 130) / 2} y={D.top + rows * D.pitch + 44} size={36} color={RED}>{`الْبَاقِي ${num(p.r)}`}</Txt>
    </g>
  );
}

/** المكعبات كلها في مرحلة واحدة، وتنتقل بين المراحل بحركة CSS */
function Cubes({ p, D, stage }: { p: Parts; D: Dim; stage: Stage }) {
  return (
    <>
      {cubesOf(p, D).map((c) => {
        const [x, y, s] = c.at(stage);
        return <rect key={c.key} className="stcube" width={30} height={30} rx={4} fill={c.color(stage)} stroke="#fff" strokeWidth={2.5} style={{ transform: `translate(${x}px, ${y}px) scale(${s / 30})`, transitionDelay: `${Math.round(c.order(stage) * 500)}ms` }} />;
      })}
    </>
  );
}

/** القسمة المكتوبة كما في الكتاب: المقسوم عليه عن يسار الخط، والناتج فوق المقسوم */
function Bracket({ x, y, p, size, gap = size * 0.72, qt, qo }: { x: number; y: number; p: Parts; size: number; gap?: number; qt?: boolean; qo?: boolean }) {
  const bar = x + size * 0.62;
  const [tx, ox] = [bar + gap * 0.62, bar + gap * 1.62];
  const top = y - size * 0.92;
  return (
    <g>
      <Txt x={x} y={y} size={size}>{num(p.d)}</Txt>
      <path d={`M${x - size * 0.5} ${y + size * 0.32} H${bar} V${top} H${ox + gap * 0.62}`} fill="none" stroke={INK} strokeWidth={size / 15} strokeLinejoin="round" />
      <Txt x={tx} y={y} size={size}>{num(p.T)}</Txt>
      <Txt x={ox} y={y} size={size}>{num(p.O)}</Txt>
      {qt && p.qt > 0 && <g className="stpop"><Txt x={tx} y={top - size * 0.28} size={size} color={GREEN}>{num(p.qt)}</Txt></g>}
      {qo && <g className="stpop"><Txt x={ox} y={top - size * 0.28} size={size} color={GREEN}>{num(p.qo)}</Txt></g>}
    </g>
  );
}

/** النموذج بجانب خطوات الحل: تتحرك القطع مع الخطوة التي تحمل m0 (المقسوم) ثم m1 ثم m2 ثم m3. قبل الخطوة الأولى المكان فارغ */
export function DivModel({ a, d }: { a: number; d: number }) {
  const { activeHl } = useSlide();
  const p = parts(a, d);
  const stage = ([3, 2, 1, 0] as const).find((k) => activeHl.has(`m${k}`)) ?? -1;
  return (
    <svg viewBox={`0 0 ${MODEL.w} ${MODEL.h}`} className="divsvg" role="img" aria-label={`نموذج ${num(a)} ÷ ${num(d)}`}>
      {stage >= 0 && (
        <g className="stpop">
          {stage >= 1 && <Groups p={p} D={MODEL} />}
          <Cubes p={p} D={MODEL} stage={stage} />
          {stage === 3 && <Rest p={p} D={MODEL} />}
          <Bracket x={556} y={176} p={p} size={76} qt={stage >= 1} qo={stage === 3} />
        </g>
      )}
    </svg>
  );
}

/** المجموعات مقسّمة جاهزة والباقي بجانبها، كما يرسمها الكتاب في أسئلته */
export function DivGroups({ a, d }: { a: number; d: number }) {
  const p = parts(a, d);
  const c = 26;
  const w = p.d * (groupW(p, c) + 18) + (p.r ? 24 + c : 0);
  const D: Dim = { ...MODEL, w: p.d * (groupW(p, c) + 18), cell: c, gy: 6 };
  const shared = { ...p, r: 0 };
  return (
    <svg viewBox={`0 0 ${w} ${10 * c + 2 * PAD + 12}`} className="divsvg groups" role="img" aria-label={`${num(d)} مجموعات، في كل مجموعة ${num(p.qt * 10 + p.qo)}${p.r ? ` ويبقى ${num(p.r)}` : ''}`}>
      <Groups p={shared} D={D} />
      {cubesOf(p, D).flatMap((q) => {
        const [x, y, s] = q.at(3);
        return y < D.gy + PAD || (p.r > 0 && /^o|^t/.test(q.key) && isRest(p, q.key)) ? [] : [<rect key={q.key} x={x} y={y} width={s} height={s} rx={3} fill={ORANGE} stroke="#fff" strokeWidth={2.5} />];
      })}
      {Array.from({ length: p.r }, (_, i) => <rect key={`r${i}`} x={w - c - 6} y={D.gy + PAD + (9 - 2 * i) * c} width={c} height={c} rx={3} fill={ORANGE} stroke="#fff" strokeWidth={2.5} />)}
    </svg>
  );
}
/** هل هذا المكعب من الباقي؟ */
function isRest(p: Parts, key: string) {
  const [k, i] = key.slice(1).split('-').map(Number);
  const j = key[0] === 'o' ? k : k < p.qt * p.d ? -1 : p.O + (k - p.qt * p.d) * 10 + i;
  return j >= p.qo * p.d;
}

/** أسماء أجزاء القسمة على صورتها في الكتاب */
export function DivNames() {
  return (
    <svg viewBox="0 0 640 260" className="divsvg" role="img" aria-label="ناتج القسمة فوق الخط، والمقسوم تحته، والمقسوم عليه عن يساره">
      <Txt x={470} y={72} size={50} color={GREEN}>نَاتِجُ الْقِسْمَةِ</Txt>
      <path d="M20 218 H310 V104 H630" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <Txt x={470} y={178} size={50} color={ORANGE}>الْمَقْسُومُ</Txt>
      <Txt x={160} y={178} size={50} color={BLUE}>الْمَقْسُومُ عَلَيْهِ</Txt>
    </svg>
  );
}

/* ---------- الأداة التي يغيّر المعلم أعدادها ---------- */

const groupsT = (d: number) => (d === 2 ? 'مَجْمُوعَتَيْنِ' : `${num(d)} مَجْمُوعَاتٍ`);

export function DivExplorer({ a: a0, d: d0 }: { a: number; d: number }) {
  const [[a, d], setPair] = useState([a0, d0]);
  const [stage, setStage] = useState<Stage>(0);
  const p = parts(a, d);
  const set = (k: string, v: number) => {
    const next: [number, number] = k === 't' ? [v * 10 + p.O, d] : k === 'o' ? [p.T * 10 + v, d] : [a, v];
    setPair(next);
    setStage(0);
  };
  const steppers = [
    { key: 't', label: 'عشرات المقسوم', value: p.T, min: 1, max: 9, color: ORANGE },
    { key: 'o', label: 'آحاد المقسوم', value: p.O, min: 0, max: 9, color: ORANGE },
    { key: 'd', label: 'المقسوم عليه', value: d, min: 2, max: 9, color: INK },
  ];
  const go = (s: Stage) => {
    setStage(s);
    if (s === 3) sAns();
  };
  const buttons = [
    { key: '1', label: 'نُوَزِّعُ الْعَشَرَاتِ', on: stage >= 1, disabled: stage !== 0 },
    { key: '2', label: 'نَفُكُّ الْعَشَرَاتِ الْبَاقِيَةَ', on: stage >= 2 && p.lt > 0, disabled: stage !== 1 || p.lt === 0 },
    { key: '3', label: 'نُوَزِّعُ الْآحَادَ', on: stage === 3, disabled: !(stage === 2 || (stage === 1 && p.lt === 0)) },
    { key: '0', label: 'مِنْ جَدِيدٍ', on: false, disabled: stage === 0 },
  ];
  useRemoteWidget(
    () => ({ title: 'نموذج القسمة', info: `${num(a)} ÷ ${num(d)}`, steppers, buttons }),
    (k, v) => {
      if (v !== undefined) {
        const s = steppers.find((x) => x.key === k);
        if (s) set(k, Math.max(s.min, Math.min(s.max, v)));
      } else if (buttons.some((b) => b.key === k && !b.disabled)) go(Number(k) as Stage);
    },
    [a, d, stage],
  );
  const msg =
    stage <= 0
      ? `مَعَنَا **${num(a)}**، نُوَزِّعُهَا بِالتَّسَاوِي عَلَى **${groupsT(d)}**`
      : stage === 1
        ? p.qt === 0
          ? `الْعَشَرَاتُ **لَا تَكْفِي** ${groupsT(d)}، فَنَفُكُّهَا إِلَى آحَادٍ`
          : `فِي كُلِّ مَجْمُوعَةٍ: **${tensText(p.qt)}**${p.lt ? `، وَبَقِيَ: **${tensText(p.lt)}**` : ''}`
        : stage === 2
          ? `صَارَ مَعَنَا: **${onesT(p.ones)}**`
          : `فِي كُلِّ مَجْمُوعَةٍ **${num(p.qt * 10 + p.qo)}**، ${p.r ? `وَالْبَاقِي **${num(p.r)}**` : 'وَلَا يَبْقَى شَيْءٌ'}`;
  const xs: Record<string, number> = { d: 1000, t: 1168, o: 1298 };
  return (
    <div className="x5 subtool">
      <svg viewBox="0 0 1400 520" className="stsvg" role="img" aria-label={`${num(a)} ÷ ${num(d)}`}>
        {stage >= 1 && <Groups p={p} D={WIDE} />}
        <Cubes key={`${a}-${d}`} p={p} D={WIDE} stage={stage} />
        {stage === 3 && <Rest p={p} D={WIDE} />}
        <Bracket x={xs.d} y={246} p={p} size={110} gap={130} qt={stage >= 1} qo={stage === 3} />
        {steppers.map(({ key, ...s }) => <Pm key={key} {...s} x={xs[key]} y={376} set={(v) => set(key, v)} />)}
      </svg>
      <div className="fcap" aria-live="polite"><span>{rich(msg)}</span></div>
      <div className="hopx-ctrl">{buttons.map((b) => <Btn key={b.key} on={() => go(Number(b.key) as Stage)} off={b.disabled}>{b.label}</Btn>)}</div>
    </div>
  );
}

/** النموذج داخل المقطع (دالة في الزمن فقط): at أوقات المراحل ١ و٢ و٣ بالثواني */
export function ClipDiv({ t, a, d, at, children }: { t: number; a: number; d: number; at: [number, number, number]; children?: ReactNode }) {
  const p = parts(a, d);
  const k = (i: number, order: number) => tw(t, at[i] + order * 1.6, at[i] + order * 1.6 + 1);
  return (
    <g>
      <g opacity={tw(t, at[0] - 1, at[0])}><Groups p={p} D={WIDE} /></g>
      {cubesOf(p, WIDE).map((c) => {
        let [x, y, s] = c.at(0);
        ([1, 2, 3] as const).forEach((st) => {
          const to = c.at(st);
          const m = k(st - 1, c.order(st));
          [x, y, s] = [lerp(x, to[0], m), lerp(y, to[1], m), lerp(s, to[2], m)];
        });
        return <rect key={c.key} x={x} y={y} width={s} height={s} rx={s / 8} fill={t >= at[1] ? c.color(2) : ORANGE} stroke="#fff" strokeWidth={2} />;
      })}
      <Rest p={p} D={WIDE} op={tw(t, at[2] + 2.8, at[2] + 3.4)} />
      <Bracket x={1040} y={260} p={p} size={110} gap={100} qt={t >= at[0] + 2} qo={t >= at[2] + 2.6} />
      {children}
    </g>
  );
}
