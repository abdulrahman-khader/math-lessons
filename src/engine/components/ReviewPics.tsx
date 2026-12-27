import type { ReactNode } from 'react';
import { num } from '../digits';
import { useSlide } from '../context';
import type { HlKey } from '../types';
import { Step } from './Steps';

/*
 * رسوم شرح المراجعة: كل رسم يأخذ step (كم خطوة ظهرت)، فتُبنى المسألة نفسها أمام الطالب خطوة خطوة.
 */

/** أسطر كبيرة: [٥] مظلَّل بالأصفر كما في الكتاب، و~٢٢ مشطوب. كل جزء معزول فلا يختلط اتجاه الأعداد */
export function Big({ t, small }: { t: string; small?: boolean }) {
  const many = t.split('\n').some((l) => l.split(' ').length > 5);
  return (
    <div className={'rvbig' + (small || many ? ' sm' : '')}>
      {t.split('\n').map((l, i) => (
        <div key={i}>
          {(l.match(/\[[^\]]*\]|\S+/g) ?? []).map((x, j) =>
            x.startsWith('[') ? <mark key={j}>{x.slice(1, -1)}</mark> : x.startsWith('~') ? <s key={j}>{x.slice(1)}</s> : <span key={j}>{x}</span>,
          )}
        </div>
      ))}
    </div>
  );
}

const rev = (v: number) => String(v).split('').reverse().map(Number);

interface Work { n: number; up: string[]; res: string[]; parts: { at: number; d: string }[][] }

/** يحسب خانات العملية الرأسية بعد إظهار step خطوة: الأعداد المرفوعة، والناتج، والنواتج الجزئية */
function work(nums: number[], op: '+' | '−' | '×', step: number): Work {
  const up: string[] = [];
  const res: string[] = [];
  const parts: Work['parts'] = [];
  const cols = nums.map(rev);
  if (op === '−') {
    const top = [...cols[0]];
    for (let i = 0; i < Math.min(step, top.length); i++) {
      const sub = cols[1][i] ?? 0;
      if (top[i] < sub) {
        let j = i + 1;
        while (top[j] === 0) j++;
        top[j] -= 1;
        up[j] = num(top[j]);
        for (let k = j - 1; k > i; k--) { top[k] = 9; up[k] = num(9); }
        top[i] += 10;
        up[i] = num(top[i]);
      }
      res[i] = num(top[i] - sub);
    }
    return { n: top.length, up, res, parts };
  }
  /** ضرب a في رقم d: خانات الناتج من المنزلة at، والمرفوع فوق المنزلة التالية */
  const times = (d: number, at: number, ups: boolean, until = Infinity) => {
    const out: { at: number; d: string }[] = Array.from({ length: at }, (_, i) => ({ at: i, d: num(0) }));
    let c = 0;
    cols[0].forEach((x, i) => {
      if (i >= until) return;
      const p = x * d + c;
      const last = i === cols[0].length - 1;
      c = Math.floor(p / 10);
      out.push({ at: i + at, d: num(p % 10) });
      if (last && c) out.push({ at: i + at + 1, d: num(c) });
      else if (c && ups) up[i + 1] = num(c);
    });
    return out;
  };
  if (op === '×') {
    if (cols[1].length === 1) {
      for (const x of times(cols[1][0], 0, true, step)) res[x.at] = x.d;
      return { n: cols[0].length, up, res, parts };
    }
    if (step >= 1) parts.push(times(cols[1][0], 0, step === 1));
    if (step >= 2) parts.push(times(cols[1][1], 1, step === 2));
    if (step >= 3) rev(nums[0] * nums[1]).forEach((d, i) => (res[i] = num(d)));
    return { n: 3, up, res, parts };
  }
  const n = Math.max(...cols.map((c) => c.length));
  let c = 0;
  for (let i = 0; i < Math.min(step, n); i++) {
    const p = cols.reduce((s, x) => s + (x[i] ?? 0), 0) + c;
    c = Math.floor(p / 10);
    res[i] = num(p % 10);
    if (c) { if (i === n - 1) res[i + 1] = num(c); else up[i + 1] = num(c); }
  }
  return { n, up, res, parts };
}

/**
 * عملية رأسية كما في الكتاب. step: كم منزلة حُلَّت (في الضرب في رقمين: الآحاد، ثم العشرات، ثم الجمع).
 * ask: سؤال تُكشف خاناته بضغطات، ورقمه يميّزه عن سؤال آخر في الشريحة. head: رأسا الآحاد والعشرات.
 */
export function Col({ nums, op, step = 0, ask, head }: { nums: number[]; op: '+' | '−' | '×'; step?: number; ask?: number; head?: boolean }) {
  const { activeHl } = useSlide();
  const key = (i: number) => `n${1000 + (ask ?? 0) * 50 + i}` as HlKey;
  const { n } = work(nums, op, 0);
  const s = ask === undefined ? step : Array.from({ length: n }, (_, i) => i).filter((i) => activeHl.has(key(i))).length;
  const { up, res, parts } = work(nums, op, s);
  const two = op === '×' && nums[1] > 9;
  const total = op === '+' ? nums.reduce((x, y) => x + y, 0) : op === '−' ? nums[0] - nums[1] : nums[0] * nums[1];
  const w = Math.max(...[...nums, total].map((v) => String(v).length));
  const at = (row: number, i: number) => ({ gridRow: row, gridColumn: w - i });
  const line = 3 + nums.length;
  const last = two ? line + 4 : line + 1;
  const now = !two && s > 0 ? s - 1 : -1;
  return (
    <div className="rvcol" style={{ gridTemplateColumns: `repeat(${w}, var(--cw)) .8em` }} role="img" aria-label={nums.map((v) => num(v)).join(` ${op} `)}>
      {head && <><b className="o" style={at(1, 0)}>آحَادٌ</b><b className="t" style={at(1, 1)}>عَشَرَاتٌ</b></>}
      <span className="rvroom" style={at(2, 0)} />
      {up.map((d, i) => <span key={'u' + i} className="rvup" style={at(2, i)}>{d}</span>)}
      {nums.map((v, r) => rev(v).map((d, i) => (
        <span key={r + '-' + i} className={(i === now && ask === undefined ? 'now ' : '') + (r === 0 && op === '−' && up[i] ? 'cut' : '')} style={at(3 + r, i)}>{num(d)}</span>
      )))}
      <span style={{ gridRow: line - 1, gridColumn: w + 1 }}>{op}</span>
      <i style={{ gridRow: line }} />
      {two && parts.map((p, r) => p.map((x) => <span key={'p' + r + x.at} className={r === s - 1 ? 'ok' : ''} style={at(line + 1 + r, x.at)}>{x.d}</span>))}
      {two && <><span className="rvroom2" style={at(line + 1, 0)} /><span className="rvroom2" style={at(line + 2, 0)} />{s > 1 && <span style={{ gridRow: line + 2, gridColumn: w + 1 }}>+</span>}<i style={{ gridRow: line + 3, visibility: s > 1 ? undefined : 'hidden' }} /></>}
      <span className="rvroom2" style={at(last, 0)} />
      {ask === undefined
        ? res.map((d, i) => <span key={'r' + i} className="ok" style={at(last, i)}>{d}</span>)
        : Array.from({ length: n }, (_, i) => (
            <span key={'r' + i} className="ok" style={at(last, i)}><Step className="bv" hl={[key(i)]}>{num(Number(rev(total)[i] ?? 0))}</Step></span>
          ))}
      {ask !== undefined && s >= n && res.slice(n).map((d, k) => <span key={'x' + k} className="ok" style={at(last, n + k)}>{d}</span>)}
    </div>
  );
}

/** خط أعداد كما في الكتاب، والقفزات أقواس تظهر واحدة بعد الأخرى. by: مقدار كل قفزة، step: كم قفزة ظهرت */
export function Hops({ min, max, tick = 1, from, by = [], step = 0, color = '#1f9a45' }: { min: number; max: number; tick?: number; from?: number; by?: number[]; step?: number; color?: string }) {
  const W = 660;
  const X = (v: number) => 44 + ((v - min) / (max - min)) * (W - 88);
  const y = 130;
  const stops = by.reduce<number[]>((a, d) => [...a, a[a.length - 1] + d], [from ?? min]);
  const cur = stops[Math.min(step, by.length)];
  const count = Math.round((max - min) / tick);
  return (
    <svg className="rvhops" viewBox={`0 0 ${W} ${from !== undefined && from % tick !== 0 ? 226 : 196}`} role="img" aria-label={`خط الأعداد من ${num(min)} إلى ${num(max)}`}>
      <line x1={16} x2={W - 16} y1={y} y2={y} stroke={color} strokeWidth={5} />
      <path d={`M4 ${y} l20 -10 v20 Z M${W - 4} ${y} l-20 -10 v20 Z`} fill={color} />
      {Array.from({ length: count + 1 }, (_, i) => min + i * tick).map((v, i) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={y - 12} y2={y + 12} stroke={color} strokeWidth={4} />
          {(String(max).length < 4 || i === 0 || i === count || i * 2 === count) && <text x={X(v)} y={y + 48} fontSize={count > 10 ? 27 : 31} fontWeight={700} textAnchor="middle" fill="#1a1a1a">{num(v)}</text>}
        </g>
      ))}
      {by.slice(0, step).map((_, i) => {
        const [a, b] = [X(stops[i]), X(stops[i + 1])];
        const h = Math.min(100, 38 + Math.abs(b - a) * 0.35);
        const e = b > a ? -1 : 1;
        return (
          <g key={i}>
            <path d={`M${a} ${y - 14} C${a} ${y - h} ${b} ${y - h} ${b} ${y - 18}`} fill="none" stroke="#e4231f" strokeWidth={5} />
            <path d={`M${b} ${y - 10} l${e * 14 - 2} -13 l13 -4 Z`} fill="#e4231f" />
          </g>
        );
      })}
      {from !== undefined && <circle cx={X(cur)} cy={y} r={11} fill="#1d57a6" />}
      {from !== undefined && from % tick !== 0 && <text x={X(from)} y={y + 86} fontSize={36} fontWeight={700} textAnchor="middle" fill="#1d57a6">{num(from)}</text>}
      {from !== undefined && from % tick !== 0 && <line x1={X(from)} x2={X(from)} y1={y} y2={y + 54} stroke="#1d57a6" strokeWidth={3} strokeDasharray="6 5" />}
    </svg>
  );
}

const TINT = ['#f6c58f', '#a9cdf0', '#bfe3b4', '#f7e59a'];

/** نموذج المستطيل: العشرات يسارًا والآحاد يمينًا كما في الكتاب، والنواتج الجزئية تظهر جزءًا جزءًا (الآحاد أولًا) */
export function Area({ cols, rows, step = 0 }: { cols: number[]; rows: number[]; step?: number }) {
  const [W, H] = [470, rows.length > 1 ? 280 : 170];
  const size = (v: number[], all: number) => { const t = v.map((x) => Math.sqrt(x)); const s = t.reduce((a, b) => a + b, 0); return t.map((x) => (x / s) * all); };
  const cw = size(cols, W);
  const rh = size(rows, H);
  const sum = (v: number[], n: number) => v.slice(0, n).reduce((a, b) => a + b, 0);
  const cells = [...rows.keys()].reverse().flatMap((r) => [...cols.keys()].reverse().map((c) => [r, c] as const));
  return (
    <svg className="rvarea" viewBox={`0 0 ${W + 90} ${H + 64}`} role="img" aria-label="نموذج المستطيل">
      {cells.map(([r, c], i) => (
        <g key={i}>
          <rect x={sum(cw, c) + 4} y={sum(rh, r) + 52} width={cw[c]} height={rh[r]} fill={TINT[i % 4]} stroke="#1a1a1a" strokeWidth={4} />
          {i < step && <text x={sum(cw, c) + 4 + cw[c] / 2} y={sum(rh, r) + 52 + rh[r] / 2 + 16} fontSize={44} fontWeight={700} textAnchor="middle" fill="#0a7a36">{num(cols[c] * rows[r])}</text>}
        </g>
      ))}
      {cols.map((v, c) => <text key={c} x={sum(cw, c) + 4 + cw[c] / 2} y={38} fontSize={38} fontWeight={700} textAnchor="middle" fill="#1a1a1a">{num(v)}</text>)}
      {rows.map((v, r) => <text key={r} x={W + 46} y={sum(rh, r) + 52 + rh[r] / 2 + 14} fontSize={38} fontWeight={700} textAnchor="middle" fill="#1a1a1a">{num(v)}</text>)}
    </svg>
  );
}

/** رسم وتحته سطر */
export const Under = ({ children, t }: { children: ReactNode; t: string }) => <div className="rvunder">{children}<Big t={t} small /></div>;
