import { useState } from 'react';
import { num } from '../digits';
import { sAns } from '../sound';
import { SvgEq, rich } from './Clip';
import { divPieces } from './Division';
import { Step2 } from './DivZeros';
import { useRemoteWidget } from './Primary';
import { Btn, Txt } from './SubTools';

/*
 * قسمة عدد من ثلاثة أرقام بالمئات والعشرات والآحاد (الرابع ٧-٥ و٧-٧): نوزّع المئات، ثم نفك الباقي إلى عشرات، ثم إلى آحاد.
 * PlaceDivide: يغيّر المعلم الأعداد ويمشي خطوة خطوة، والقسمة الرأسية تُكتب بجانبها. PlaceMatDiv وSvgDiv داخل المقطع.
 * NearDivide: التقدير بالعددين المتناغمين على خط الأعداد (٧-٤).
 */

const C = ['#8E3B9E', '#E8793A', '#1F62B0'];
const INK = '#0b1226';
const RED = '#c62a1c';
const GREEN = '#067A3A';
const NAMES = ['الْمِئَاتُ', 'الْعَشَرَاتُ', 'الْآحَادُ'];
const UNIT = [['مِئَةٌ', 'مِئَتَانِ', 'مِئَاتٍ', 'مِئَةً'], ['عَشَرَةٌ', 'عَشَرَتَانِ', 'عَشَرَاتٍ', 'عَشَرَةً'], ['وَاحِدٌ', 'اثْنَانِ', 'آحَادٍ', 'وَاحِدًا']];
const amount = (n: number, p: number) => (n === 1 ? UNIT[p][0] : n === 2 ? UNIT[p][1] : n >= 3 && n <= 10 ? `${num(n)} ${UNIT[p][2]}` : `${num(n)} ${UNIT[p][3]}`);

interface Frame {
  loose: number[];
  q: number[];
  /** كم قطعة من القسمة الرأسية كُتبت */
  shown: number;
  /** المنزلة التي نعمل عليها */
  at: number;
  next: string;
  msg: string;
}

/** كل مراحل القسمة، مرحلة لكل ضغطة */
export function divFrames(a: number, d: number): Frame[] {
  const loose = [Math.floor(a / 100), Math.floor(a / 10) % 10, a % 10];
  const q = [0, 0, 0];
  const out: Frame[] = [];
  let shown = 0;
  let started = false;
  const push = (at: number, msg: string) => out.push({ loose: [...loose], q: [...q], shown, at, msg, next: '' });
  push(0, `مَعَنَا **${num(a)}**، نُوَزِّعُهَا بِالتَّسَاوِي عَلَى **${num(d)}**`);
  for (let i = 0; i < 3; i++) {
    const cur = loose[i];
    if (!started && cur < d && i < 2) {
      if (cur === 0) continue;
      loose[i + 1] += cur * 10;
      loose[i] = 0;
      out[out.length - 1].next = i === 0 ? 'نَفُكُّ الْمِئَاتِ' : 'نَفُكُّ الْعَشَرَاتِ';
      push(i + 1, `${NAMES[i]} لَا تَكْفِي ${num(d)}، فَنَفُكُّهَا: صَارَ مَعَنَا **${amount(loose[i + 1], i + 1)}**`);
      continue;
    }
    started = true;
    q[i] = Math.floor(cur / d);
    loose[i] -= q[i] * d;
    shown += 3;
    out[out.length - 1].next = ['نُوَزِّعُ الْمِئَاتِ', 'نُوَزِّعُ الْعَشَرَاتِ', 'نُوَزِّعُ الْآحَادَ'][i];
    push(i, q[i] === 0 ? `${NAMES[i]} لَا تَكْفِي ${num(d)}، فَنَكْتُبُ **٠** فِي النَّاتِجِ` : `فِي كُلِّ مَجْمُوعَةٍ **${amount(q[i], i)}**${loose[i] ? `، وَبَقِيَ **${amount(loose[i], i)}**` : ''}`);
    if (i < 2) {
      const r = loose[i];
      loose[i + 1] += r * 10;
      loose[i] = 0;
      shown += 1;
      out[out.length - 1].next = i === 0 ? 'نُنْزِلُ الْعَشَرَاتِ' : 'نُنْزِلُ الْآحَادَ';
      push(i + 1, loose[i + 1] === 0 ? `لَا ${i === 0 ? 'عَشَرَاتِ' : 'آحَادَ'} مَعَنَا` : `${r ? 'نَفُكُّ الْبَاقِيَ: ' : ''}صَارَ مَعَنَا **${amount(loose[i + 1], i + 1)}**`);
    }
  }
  const last = out[out.length - 1];
  last.msg = `${num(a)} ÷ ${num(d)} = **${num(Math.floor(a / d))}**${a % d ? `، وَالْبَاقِي **${num(a % d)}**` : '، وَلَا يَبْقَى شَيْءٌ'}`;
  return out;
}

/** قطعة: مئة مربع، وعشرة عمود، وواحد مكعب صغير */
function Chip({ p, x, y, s }: { p: number; x: number; y: number; s: number }) {
  const w = [26, 9, 13][p] * s;
  const h = [26, 26, 13][p] * s;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx={2} fill={C[p]} stroke="#fff" strokeWidth={1} />
      {p === 0 && <path d={`M${w / 2} 0 V${h} M0 ${h / 2} H${w}`} stroke="#fff" strokeWidth={1.2} />}
      {p === 1 && <path d={`M0 ${h / 3} H${w} M0 ${(2 * h) / 3} H${w}`} stroke="#fff" strokeWidth={1.2} />}
    </g>
  );
}
const STEP = [[31, 31, 8], [13, 31, 20], [17, 17, 15]];
const COLX = [0, 284, 568];
const CW = 272;

/** لوح المنازل (٨٤٠ × ٥٠٠): فوق ما لم يُوزَّع، وتحت صف لكل مجموعة */
export function PlaceMatDiv({ f, d }: { f: Frame; d: number }) {
  const top = 182;
  const rowH = (500 - top) / d;
  const s = Math.min(1.5, (rowH - 8) / 28);
  return (
    <g>
      {COLX.map((x, p) => (
        <g key={p}>
          <rect x={x} y={2} width={CW} height={170} rx={14} fill={f.at === p ? '#fff8dc' : '#f4f6f9'} stroke={f.at === p ? '#f5b81c' : '#c9ced6'} strokeWidth={4} />
          <Txt x={x + CW / 2} y={34} size={28} color={C[p]}>{NAMES[p]}</Txt>
          {Array.from({ length: f.loose[p] }, (_, j) => <Chip key={j} p={p} x={x + 10 + (j % STEP[p][2]) * STEP[p][0]} y={46 + Math.floor(j / STEP[p][2]) * STEP[p][1] * (f.loose[p] > 75 && p === 1 ? 0.95 : 1)} s={1} />)}
          {Array.from({ length: d }, (_, g) => (
            <g key={g}>
              <rect x={x} y={top + g * rowH + 2} width={CW} height={rowH - 5} rx={9} fill="#fff" stroke={INK} strokeWidth={2} strokeDasharray="7 6" />
              {Array.from({ length: f.q[p] }, (_, j) => <Chip key={j} p={p} x={x + 10 + j * Math.min(STEP[p][0] * s, 28.5)} y={top + g * rowH + rowH / 2 - ([26, 26, 13][p] * s) / 2} s={p === 0 ? Math.min(s, 0.98) : s} />)}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

/** القسمة الرأسية داخل رسم: كل رقم في الناتج فوق منزلته. (x, y) أعلى يسار المقسوم */
export function SvgDiv({ x, y, a, d, shown, size = 54 }: { x: number; y: number; a: number; d: number; shown: number; size?: number }) {
  const [w, h] = [size * 0.72, size * 1.04];
  const n = String(a).length;
  const cx = (c: number) => x + (c - 0.5) * w;
  const ry = (row: number) => y + (row - 2) * h + size * 0.9;
  const text = (v: number, end: number, row: number, color: string) => String(v).split('').map((ch, i, all) => <Txt key={`${row}-${end}-${i}-${color}`} x={cx(end - all.length + 1 + i)} y={ry(row)} size={size} color={color}>{num(Number(ch))}</Txt>);
  return (
    <g>
      <path d={`M${x + n * w + 10} ${y} H${x - 6} V${y + h * 1.06} H${x - w - 12}`} fill="none" stroke={INK} strokeWidth={4} />
      <Txt x={x - w / 2 - 6} y={ry(2)} size={size} color={RED}>{num(d)}</Txt>
      {text(a, n, 2, INK)}
      {divPieces(a, d).slice(0, shown).map((p, j) => (
        <g key={j}>
          {p.t === 'q' && text(p.v, p.col, 1, GREEN)}
          {p.t === 'prod' && <>{text(p.v, p.end, p.row, INK)}<Txt x={x + n * w + 16} y={ry(p.row)} size={size * 0.8} color={RED}>−</Txt><path d={`M${x} ${ry(p.row) + size * 0.16} H${x + n * w}`} stroke={INK} strokeWidth={3} /></>}
          {p.t === 'diff' && text(p.v, p.end, p.row, INK)}
          {p.t === 'down' && text(p.v, p.col, p.row, C[2])}
        </g>
      ))}
    </g>
  );
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function PlaceDivide({ a: a0, d: d0 }: { a: number; d: number }) {
  const [{ a, d, k }, set] = useState({ a: a0, d: d0, k: 0 });
  const frames = divFrames(a, d);
  const f = frames[k];
  const end = k === frames.length - 1;
  const digit = (p: number) => Math.floor(a / p) % 10;
  const steppers = [
    { key: '100', label: 'الْمِئَاتُ', value: digit(100), min: 1, max: 9 },
    { key: '10', label: 'الْعَشَرَاتُ', value: digit(10), min: 0, max: 9 },
    { key: '1', label: 'الْآحَادُ', value: digit(1), min: 0, max: 9 },
    { key: 'd', label: 'الْمَقْسُومُ عَلَيْهِ', value: d, min: 2, max: 9 },
  ];
  const change = (key: string, v: number) => {
    const s = steppers.find((x) => x.key === key);
    if (!s) return;
    const c = clamp(v, s.min, s.max);
    set(key === 'd' ? { a, d: c, k: 0 } : { a: a + (c - s.value) * Number(key), d, k: 0 });
  };
  const next = () => {
    if (end) return;
    set({ a, d, k: k + 1 });
    if (k + 2 === frames.length) sAns();
  };
  useRemoteWidget(
    () => ({ title: 'القسمة بالمنازل', info: `${num(a)} ÷ ${num(d)}`, steppers, buttons: [{ key: 'n', label: end ? 'انتهينا' : f.next, disabled: end }, { key: 'b', label: 'خطوة للخلف', disabled: k === 0 }, { key: 'r', label: 'من جديد', disabled: k === 0 }] }),
    (key, v) => (v !== undefined ? change(key, v) : key === 'n' ? next() : key === 'b' ? set({ a, d, k: Math.max(0, k - 1) }) : set({ a, d, k: 0 })),
    [a, d, k],
  );
  return (
    <div className="x5 subtool pdtool">
      <div className="pdsteps">{[...steppers.slice(0, 3).reverse(), steppers[3]].map((s) => <Step2 key={s.key} label={s.label} value={num(s.value)} off={[s.value === s.min, s.value === s.max]} on={(by) => change(s.key, s.value + by)} />)}</div>
      <svg viewBox="0 0 1330 504" className="stsvg" role="img" aria-label={`${num(a)} ÷ ${num(d)}`}>
        <g className="stpop" key={`${a}-${d}-${k}`}><PlaceMatDiv f={f} d={d} /></g>
        <SvgDiv x={1060} y={66} a={a} d={d} shown={f.shown} size={52} />
      </svg>
      <div className="fcap" aria-live="polite"><span>{rich(f.msg)}</span></div>
      <div className="hopx-ctrl">
        <Btn primary on={next} off={end}>{end ? 'انْتَهَيْنَا' : f.next}</Btn>
        <Btn on={() => set({ a, d, k: 0 })} off={k === 0}>مِنْ جَدِيدٍ</Btn>
      </div>
    </div>
  );
}

/* ---------- التقدير على خط الأعداد ---------- */

/** العددان المتناغمان قبل المقسوم وبعده، والأقرب منهما */
export function nearPair(a: number, d: number) {
  let p = 1;
  while (d * p * 10 <= a) p *= 10;
  const lo = Math.floor(a / (d * p)) * d * p;
  const hi = lo + d * p;
  return { lo, hi, near: a - lo < hi - a ? lo : hi };
}

/** خط أعداد بين عددين متناغمين مع d، والمقسوم عليه نقطة. stage: ١ العددان، ٢ الأقرب. (عرضه ١٢٠٠ وارتفاعه ٢٤٠) */
export function NearLine({ a, d, stage }: { a: number; d: number; stage: number }) {
  const { lo, hi, near } = nearPair(a, d);
  const X = (v: number) => 130 + ((v - lo) / (hi - lo)) * 940;
  return (
    <g>
      <line x1={60} x2={1140} y1={130} y2={130} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={130 + i * 94} x2={130 + i * 94} y1={i % 10 ? 118 : 106} y2={i % 10 ? 142 : 154} stroke={INK} strokeWidth={i % 10 ? 3 : 6} />)}
      {stage >= 1 && [lo, hi].map((v) => (
        <g key={v}>
          {stage >= 2 && v === near && <circle cx={X(v)} cy={190} r={64} fill="#dff3e4" stroke={GREEN} strokeWidth={5} />}
          <Txt x={X(v)} y={208} size={48} color={stage >= 2 && v === near ? GREEN : INK}>{num(v)}</Txt>
        </g>
      ))}
      <circle cx={X(a)} cy={130} r={15} fill={RED} />
      <Txt x={X(a)} y={88} size={54} color={RED}>{num(a)}</Txt>
    </g>
  );
}

export function NearDivide({ a: a0, d: d0 }: { a: number; d: number }) {
  const [{ a, d, k }, set] = useState({ a: a0, d: d0, k: 0 });
  const { lo, hi, near } = nearPair(a, d);
  const digit = (p: number) => Math.floor(a / p) % 10;
  const steppers = [
    { key: '100', label: 'الْمِئَاتُ', value: digit(100), min: 1, max: 9 },
    { key: '10', label: 'الْعَشَرَاتُ', value: digit(10), min: 0, max: 9 },
    { key: '1', label: 'الْآحَادُ', value: digit(1), min: 0, max: 9 },
    { key: 'd', label: 'الْمَقْسُومُ عَلَيْهِ', value: d, min: 2, max: 9 },
  ];
  const change = (key: string, v: number) => {
    const s = steppers.find((x) => x.key === key);
    if (!s) return;
    const c = clamp(v, s.min, s.max);
    set(key === 'd' ? { a, d: c, k: 0 } : { a: a + (c - s.value) * Number(key), d, k: 0 });
  };
  const labels = ['الْعَدَدَانِ الْمُتَنَاغِمَانِ', 'أَيُّهُمَا أَقْرَبُ؟', 'نُقَدِّرُ النَّاتِجَ'];
  const next = () => {
    if (k === 3) return;
    set({ a, d, k: k + 1 });
    if (k === 2) sAns();
  };
  useRemoteWidget(
    () => ({ title: 'تقدير ناتج القسمة', info: `${num(a)} ÷ ${num(d)}`, steppers, buttons: [{ key: 'n', label: labels[k] ?? 'انتهينا', disabled: k === 3 }, { key: 'r', label: 'من جديد', disabled: k === 0 }] }),
    (key, v) => (v !== undefined ? change(key, v) : key === 'n' ? next() : set({ a, d, k: 0 })),
    [a, d, k],
  );
  return (
    <div className="x5 subtool pdtool">
      <div className="pdsteps">{[...steppers.slice(0, 3).reverse(), steppers[3]].map((s) => <Step2 key={s.key} label={s.label} value={num(s.value)} off={[s.value === s.min, s.value === s.max]} on={(by) => change(s.key, s.value + by)} />)}</div>
      <svg viewBox="0 0 1200 430" className="stsvg" role="img" aria-label={`${num(a)} بين ${num(lo)} و${num(hi)}`}>
        <g transform="translate(0 60)"><NearLine a={a} d={d} stage={k} /></g>
        {k >= 1 && <g className="stpop">{[[lo, 210], [hi, 990]].map(([v, x]) => <SvgEq key={v} x={x} y={360} size={42} parts={[d, '×', v / d, '=', v]} />)}</g>}
      </svg>
      <div className="fcap" aria-live="polite">
        <span>{rich(k === 0 ? `نُرِيدُ نَاتِجَ **${num(a)} ÷ ${num(d)}** تَقْرِيبًا` : k === 1 ? `عَدَدَانِ تَسْهُلُ قِسْمَتُهُمَا عَلَى ${num(d)}: **${num(lo)}** وَ**${num(hi)}**` : k === 2 ? `الْأَقْرَبُ إِلَى ${num(a)} هُوَ **${num(near)}**` : `${num(near)} ÷ ${num(d)} = **${num(near / d)}**، فَالنَّاتِجُ **${num(near / d)}** تَقْرِيبًا`)}</span>
      </div>
      <div className="hopx-ctrl">
        <Btn primary on={next} off={k === 3}>{labels[k] ?? 'انْتَهَيْنَا'}</Btn>
        <Btn on={() => set({ a, d, k: 0 })} off={k === 0}>مِنْ جَدِيدٍ</Btn>
      </div>
    </div>
  );
}
