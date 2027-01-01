import { useState, type ReactNode } from 'react';
import { num } from '../digits';
import { sAns } from '../sound';
import { BookFill } from './BookPage';
import { rich } from './Clip';
import { BookNum, useQnum } from './Homework';
import { useRemoteWidget } from './Primary';
import { riyal } from './Shop';
import { Ctrls, NextButton, Step, TimerButton } from './Steps';
import { Btn } from './SubTools';

/*
 * النقود في كتاب الصف الثاني (الفصل السابع): ورقة ١٠٠ حمراء و٥٠ خضراء و١٠ برتقالية و٥ بنفسجية، وقطعتا الريالين والريال،
 * مرسومة لا مصوّرة. ومعها صفوف العدّ التصاعدي، وأسئلة «نعم أو لا»، وأداة النقود.
 */

export type Money = 100 | 50 | 10 | 5 | 2 | 1;
const NOTE: Record<number, [string, string, string]> = { 100: ['#f6cfcb', '#c0392b', '#8e1f14'], 50: ['#cfe8c8', '#3f8f3a', '#1f5f1f'], 10: ['#fbe0b4', '#d08a1e', '#7c4c08'], 5: ['#e9d3ea', '#9a4f9e', '#5f2a66'] };
export const sumOf = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);

/** ورقة أو قطعة داخل رسم؛ (x, y) أعلى يسارها. الورقة ١٣٠ × ٦٤ والقطعة قطرها ٦٤ */
export function Cash({ v, x, y, s = 1, op = 1 }: { v: Money; x: number; y: number; s?: number; op?: number }) {
  if (op <= 0.01) return null;
  if (v <= 2)
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
        <circle cx={32} cy={32} r={31} fill={v === 1 ? '#d8b65a' : '#b9c0c8'} stroke="#7d6a34" strokeWidth={2} />
        <circle cx={32} cy={32} r={22} fill={v === 1 ? '#e9ecef' : '#e6c874'} stroke="#8d8457" strokeWidth={1.5} />
        <text x={32} y={45} textAnchor="middle" fontSize={34} fontWeight={800} fill="#2b2b2b">{num(v)}</text>
      </g>
    );
  const [bg, mid, ink] = NOTE[v];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <rect width={130} height={64} rx={5} fill={bg} stroke={ink} strokeWidth={2.5} />
      <rect x={6} y={6} width={118} height={52} rx={3} fill="none" stroke={mid} strokeWidth={1.5} />
      <path d="M10 50 Q34 30 60 46 T122 38 V58 H10Z" fill={mid} opacity={0.35} />
      <path d="M28 46 V26 M28 26 q-9 -3 -14 5 M28 26 q9 -3 14 5 M28 26 q-5 -9 -13 -7 M28 26 q5 -9 13 -7 M17 50 L39 42 M39 50 L17 42" fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
      <text x={84} y={44} textAnchor="middle" fontSize={v === 100 ? 34 : 38} fontWeight={800} fill={ink}>{num(v)}</text>
    </g>
  );
}
const wide = (v: Money) => (v <= 2 ? 64 : 130);
export const CashPic = ({ v }: { v: Money }) => <svg className="bkcash" viewBox={`-2 -2 ${wide(v) + 4} 68`} role="img" aria-label={riyal(v)}><Cash v={v} x={0} y={0} /></svg>;

/** مجموعة متراكبة كما في الكتاب، والأكبر يمينًا */
export function CashPile({ v, cols = 6 }: { v: Money[]; cols?: number }) {
  const rows: Money[][] = [];
  v.forEach((x) => {
    const last = rows[rows.length - 1];
    if (!last || last.length === cols || last[0] !== x) rows.push([x]);
    else last.push(x);
  });
  const W = 130 + (Math.max(...rows.map((r) => r.length)) - 1) * 52;
  return (
    <svg className="bkpile" viewBox={`-4 -4 ${W + 8} ${rows.length * 74}`} role="img" aria-label={v.map((x) => num(x)).join('، ')}>
      {rows.map((r, i) => r.map((x, j) => <Cash key={`${i}-${j}`} v={x} x={W - wide(x) - j * (x <= 2 ? 68 : 52)} y={i * 74} />))}
    </svg>
  );
}

/** نقود في صف وتحتها العدّ التصاعدي خانةً خانة، ثم المجموع. unit: «ريالًا» بعد كل خانة كما في ٧-٢ */
export function BookCash({ v, total, unit, label }: { v: Money[]; total?: boolean; unit?: boolean; label?: ReactNode }) {
  let sum = 0;
  return (
    <div className="bkmoney">
      {v.map((x, i) => {
        sum += x;
        return <div key={i}><CashPic v={x} /><p><u><BookFill>{num(sum)}</BookFill></u>{unit && <small>{sum <= 10 ? 'رِيَالَاتٍ' : 'رِيَالًا'}</small>}</p></div>;
      })}
      {total && <div className="all"><p>{label}<u><BookFill>{num(sum)}</BookFill></u> رِيَالًا</p></div>}
    </div>
  );
}

/** بطاقة السعر */
export const PriceTag = ({ v, blank }: { v: number; blank?: boolean }) => <span className="bktag">{blank ? <BookFill>{num(v)}</BookFill> : num(v)} <small>{v >= 3 && v <= 10 ? 'رِيَالَاتٍ' : v === 100 ? 'رِيَالٍ' : 'رِيَالًا'}</small></span>;

/** اختيار بالتحويط: الحلقة الخضراء حول الصحيح */
export const BookRing = ({ options, answer }: { options: ReactNode[]; answer: number }) => <ol className="bkring">{options.map((o, i) => <li key={i}>{o}{i === answer && <Step className="bv b4ring"><span className="sr">صحيح</span></Step>}</li>)}</ol>;

/** سؤال نقود كما في الصفحة: النقود وعدّها، ثم الشيء وسعره، ثم «نعم / لا» إن وُجد سؤال «هل يكفي؟» */
export function BookBuy({ items, time }: { items: { n: number; v: Money[]; pic: ReactNode; price: number; /** السعر نكتبه نحن */ write?: boolean; unit?: boolean }[]; time?: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className={'bkbuy c' + items.length}>
        {items.map((q) => (
          <div key={q.n} data-qnum={q0(q.n)}>
            <BookNum n={q.n} />
            <BookCash v={q.v} unit={q.unit} />
            <div className="bkthing">{q.pic}<PriceTag v={q.price} blank={q.write} /></div>
            {!q.write && <BookRing options={['نَعَمْ', 'لَا']} answer={sumOf(q.v) >= q.price ? 0 : 1} />}
          </div>
        ))}
      </div>
      <Ctrls><NextButton />{time && <TimerButton sec={time} />}</Ctrls>
    </>
  );
}

/** أسئلة مصوّرة في أعمدة: صورة وعنوان، ثم اختيار بالتحويط أو أي جواب */
export function BookPick2({ items, time, pair }: { items: { n: number; title?: ReactNode; pic?: ReactNode; options?: ReactNode[]; answer?: number; body?: ReactNode }[]; time?: number; /** الاختيارات تحت بعضها */ pair?: boolean }) {
  const q0 = useQnum();
  return (
    <>
      <div className={'bkpicks c' + items.length + (pair ? ' pair' : '')}>
        {items.map((q) => (
          <div key={q.n} className="bkitem" data-qnum={q0(q.n)}>
            <BookNum n={q.n} />
            <div>
              {q.title && <p>{q.title}</p>}
              {q.pic && <div className="bkthing">{q.pic}</div>}
              {q.options && <BookRing options={q.options} answer={q.answer ?? 0} />}
              {q.body}
            </div>
          </div>
        ))}
      </div>
      <Ctrls><NextButton />{time && <TimerButton sec={time} />}</Ctrls>
    </>
  );
}

/** «أحوّط المجموعة التي تساوي ١٠٠»: حلقة حول المجموعة إن ساوت، وإلا مجموعها تحتها */
export function BookHundred({ items, time }: { items: { n: number; v: Money[] }[]; time?: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className={'bkhund c' + items.length}>
        {items.map((q) => {
          const s = sumOf(q.v);
          return (
            <div key={q.n} data-qnum={q0(q.n)}>
              <BookNum n={q.n} />
              <div className="bkcircle"><CashPile v={q.v} />{s === 100 && <Step className="bv b4ring"><span className="sr">تساوي ١٠٠</span></Step>}</div>
              <p><BookFill>{num(s)} {s === 100 ? 'رِيَالٍ ✓' : s <= 102 && s > 100 ? 'رِيَالٍ' : 'رِيَالًا'}</BookFill></p>
            </div>
          );
        })}
      </div>
      <Ctrls><NextButton />{time && <TimerButton sec={time} />}</Ctrls>
    </>
  );
}

/** «٥٠ ريالًا = …»: الورقة يمينًا، وما يساويها من الفئات الأخرى سطرًا سطرًا */
export const BookEqual = ({ v, rows }: { v: Money; rows: [text: string, v: Money][] }) => (
  <div className="bkequal">
    <div><CashPic v={v} /><b>=</b></div>
    <ul>{rows.map(([t, m]) => <li key={t}><BookFill>{t}</BookFill><CashPic v={m} /></li>)}</ul>
  </div>
);

/** جدول: كم ورقة من كل فئة؛ العدد يُكتب تحت الفئة */
export const CashTable = ({ head, rows }: { head: [string, string]; rows: [Money, number][] }) => (
  <table className="bkcount"><tbody>
    <tr><th>{head[0]}</th>{rows.map(([v]) => <td key={v}><CashPic v={v} /></td>)}</tr>
    <tr><th>{head[1]}</th>{rows.map(([v, n]) => <td key={v}><BookFill>{num(n)}</BookFill></td>)}</tr>
  </tbody></table>
);

/** عدّ قفزي في سطر وفيه خانات فارغة. blank: مواضع الفراغات */
export const BookSkip = ({ v, blank }: { v: number[]; blank: number[] }) => <div className="bkskip">{v.map((x, i) => <b key={x}>{blank.includes(i) ? <u><BookFill>{num(x)}</BookFill></u> : num(x)}{i < v.length - 1 && '،'}</b>)}</div>;

/** سبّورة صغيرة عليها عدّ طالب */
export const ChalkNote = ({ name, text, v }: { name: string; text: string; v: Money[] }) => (
  <div className="bkchalk"><div><b>{name}</b><span>{text}</span></div><CashPile v={v} cols={2} /></div>
);

/* ---------- الأداة ---------- */

/** المعلم يضع النقود بأي ترتيب، ثم نرتّبها من الأكبر، ثم نعدّها واحدة واحدة. target: سعر الشيء الذي نشتريه */
export function CashTool({ start, kinds = [50, 10, 5, 2, 1], target, thing }: { start: Money[]; kinds?: Money[]; target?: number; thing?: ReactNode }) {
  const [{ v, k }, set] = useState<{ v: Money[]; k: number }>({ v: start, k: 0 });
  const sorted = v.every((x, i) => i === 0 || v[i - 1] >= x);
  const total = sumOf(v);
  const done = v.length > 0 && k === v.length;
  const add = (x: Money) => v.length < 12 && set({ v: [...v, x], k: 0 });
  const sort = () => set({ v: [...v].sort((a, b) => b - a), k: 0 });
  const count = () => {
    if (!sorted || done) return;
    set({ v, k: k + 1 });
    if (k + 1 === v.length) sAns();
  };
  useRemoteWidget(
    () => ({ title: 'النقود', info: done ? riyal(total) : k ? num(sumOf(v.slice(0, k))) : `${num(v.length)} قطع`, steppers: [], buttons: [{ key: 's', label: 'نرتّب', disabled: sorted }, { key: 'c', label: 'نعدّ', disabled: !sorted || done || !v.length }, ...kinds.map((x) => ({ key: `a${x}`, label: `+ ${num(x)}`, disabled: v.length >= 12 })), { key: 'z', label: 'نشيل الأخيرة', disabled: !v.length }, { key: 'r', label: 'من جديد' }] }),
    (key) => (key === 's' ? sort() : key === 'c' ? count() : key === 'z' ? set({ v: v.slice(0, -1), k: 0 }) : key === 'r' ? set({ v: start, k: 0 }) : add(Number(key.slice(1)) as Money)),
    [v, k],
  );
  const W = 1380;
  const perRow = 6;
  const cell = W / perRow;
  const msg = !v.length ? 'نَضَعُ النُّقُودَ' : !sorted ? 'نُرَتِّبُ النُّقُودَ: **الْأَكْبَرُ أَوَّلًا**' : done ? (target === undefined ? `الْمَجْمُوعُ: **${num(total)}** رِيَالًا` : total >= target ? `مَعَنَا **${num(total)}**، وَالسِّعْرُ **${num(target)}**: **يَكْفِي**` : `مَعَنَا **${num(total)}**، وَالسِّعْرُ **${num(target)}**: **لَا يَكْفِي**`) : 'نَعُدُّ عَدًّا تَصَاعُدِيًّا، وَنَبْدَأُ بِالْأَكْبَرِ';
  return (
    <div className="x5 subtool cashtool">
      <div className="cashadd">
        {kinds.map((x) => <button key={x} type="button" className="btn" disabled={v.length >= 12} aria-label={`نضيف ${riyal(x)}`} onClick={(e) => (e.currentTarget.blur(), add(x))}><CashPic v={x} /></button>)}
        {target !== undefined && <div className="bkthing">{thing}<PriceTag v={target} /></div>}
      </div>
      <svg viewBox={`0 0 ${W} 380`} className="stsvg" role="img" aria-label={v.map((x) => num(x)).join('، ') || 'لا نقود'}>
        {v.map((x, i) => {
          const s = 1.5;
          const cx = W - (i % perRow) * cell - cell / 2;
          const y = 6 + Math.floor(i / perRow) * 188;
          return (
            <g key={`${i}-${x}`} className="stpop">
              <Cash v={x} x={cx - (wide(x) * s) / 2} y={y} s={s} />
              {i < k && <text x={cx} y={y + 158} textAnchor="middle" fontSize={58} fontWeight={800} fill={i === k - 1 ? '#0a7a36' : '#1a1a1a'}>{num(sumOf(v.slice(0, i + 1)))}</text>}
            </g>
          );
        })}
      </svg>
      <div className="fcap" aria-live="polite"><span>{rich(msg)}</span></div>
      <div className="hopx-ctrl">
        <Btn primary={!sorted} on={sort} off={sorted}>نُرَتِّبُ</Btn>
        <Btn primary={sorted} on={count} off={!sorted || done || !v.length}>نَعُدُّ</Btn>
        <Btn on={() => set({ v: v.slice(0, -1), k: 0 })} off={!v.length}>نَرْفَعُ الْأَخِيرَةَ</Btn>
        <Btn on={() => set({ v: start, k: 0 })}>مِنْ جَدِيدٍ</Btn>
      </div>
    </div>
  );
}

/** النقود في المقطع والقصة: صف من اليمين، والعدّ التصاعدي تحت كل قطعة في وقته (at) */
export function ClipCash({ v, x, y, s = 1.4, gap = 24, at, t, seen = () => 1 }: { v: Money[]; /** يمين الصف */ x: number; y: number; s?: number; gap?: number; at?: number[]; t: number; seen?: (i: number) => number }) {
  let edge = x;
  let sum = 0;
  return (
    <g>
      {v.map((m, i) => {
        const w = wide(m) * s;
        edge -= w;
        const left = edge;
        edge -= gap;
        sum += m;
        return <g key={i}><Cash v={m} x={left} y={y} s={s} op={seen(i)} />{at && t >= at[i] && <text x={left + w / 2} y={y + 64 * s + 66} textAnchor="middle" fontSize={60} fontWeight={800} fill={i === v.length - 1 ? 'var(--good)' : 'var(--ink)'}>{num(sum)}</text>}</g>;
      })}
    </g>
  );
}
