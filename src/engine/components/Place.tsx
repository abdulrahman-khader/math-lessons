import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { num } from '../digits';
import { useSlide } from '../context';
import type { SlideDef } from '../types';
import { Blank, VSum } from './Cubes';
import { Card, Cols, Eq, QCard, SlideHead, Stack, IfTeams, GoHomeButton, MindMap, Winner } from './Layout';
import { ExitTicket, Goals, Grid } from './Blocks';
import { MCQ } from './MCQ';
import { Block } from './Multiply';
import { tensText } from './Fingers';
import { Sentence } from './Primary';
import { Step } from './Steps';
import { CarryArrow, ColAdd, offsetPos, useCarryArrows } from './Columns';
import { WordChoice } from './ChanceBook';

/* ---------- قطع الجمع والطرح في الصف الثاني: العشرات والآحاد، وجدول المنازل ---------- */

const T = (x: number) => Math.floor(x / 10) % 10;
const O = (x: number) => x % 10;

/** مجموعات من العشرات والآحاد، الأولى يمينًا كما تُقرأ الجملة. cross: [عشرات، آحاد] مشطوبة من المجموعة الأولى كما في الكتاب */
export function TenOnes({ values, big, cross, loose = 0 }: { values: number[]; big?: boolean; cross?: [number, number]; /** آحاد زيادة على ٩ بعد تفكيك عشرة */ loose?: number }) {
  const x = (kind: 'ten' | 'one', k: number, n: number, take: number) => <span key={k} className={'xb' + (k >= n - take ? ' on' : '')}><Block kind={kind} /></span>;
  return (
    <div className={'tenones' + (big ? ' big' : '')} role="img" aria-label={values.map((v) => num(v)).join(' و')}>
      {values.map((v, i) => {
        const [tt, to] = i === 0 && cross ? cross : [0, 0];
        const tens = Math.floor(v / 10);
        return (
          <div key={i} className="tgroup">
            <div className="bones">{Array.from({ length: O(v) }, (_, k) => x('one', k, O(v), to))}</div>
            {Array.from({ length: tens }, (_, k) => x('ten', k, tens, tt))}
          </div>
        );
      })}
      {loose > 0 && <div className="tgroup"><div className="bones">{Array.from({ length: loose }, (_, k) => x('one', k, loose, 0))}</div></div>}
    </div>
  );
}

/** سؤال جمع عشرات كما في الكتاب: العصي، ثم «٤ عشرات + ٢ عشرات = □ عشرات»، ثم الجملة بالأعداد */
export function TensCard({ n, a, b, op = '+', rods }: { n: number; a: number; b: number; op?: '+' | '−'; rods?: boolean }) {
  const v = op === '+' ? a + b : a - b;
  return (
    <QCard n={n} className="tenscard">
      {rods && <TenOnes values={op === '+' ? [a, b] : [a]} cross={op === '−' ? [b / 10, 0] : undefined} />}
      <div className="tenline">
        <b>{num(a / 10)}</b> عَشَرَاتٍ <span>{op}</span> <b>{num(b / 10)}</b> عَشَرَاتٍ <span>=</span> <Blank v={v / 10} /> عَشَرَاتٍ
      </div>
      <Sentence t={[a, op, b, '=', { b: v }]} />
    </QCard>
  );
}

/**
 * جمع أو طرح في جدول المنازل كما في الكتاب: خانة الآحاد ثم الرقم المحمول ثم خانة العشرات، كل ضغطة خانة.
 * table: جدول بعنواني آحاد وعشرات؛ وإلا خط منقط بين المنزلتين. carry: مربع الكتاب فوق العشرات.
 */
/** خانة تمتلئ مع خطوة الحل التي تحمل مفتاحها (sync)، لا بضغطة خاصة بها */
function HlBlank({ v, on }: { v: number; on: boolean }) {
  return (
    <span className="blank box">
      <span className={'bv hstep' + (on ? ' shown' : '')}>{num(v)}</span>
    </span>
  );
}

/**
 * sync (الجمع في أمثلة الشرح): الجدول يمتلئ مع خطوات الحل نفسها بدل ضغطات منفصلة:
 * hl n0 ناتج الآحاد كاملًا (١٢)، n1 صعود ١ إلى العشرات، n2 ناتج العشرات. وهي مفاتيح لوحة القطع PlaceMat نفسها.
 * مع إعادة التجميع: عملية الآحاد على جنب (٧ + ٥ = ١٢) عند n0، ثم n3 يُكتب ٢ في خانة الآحاد، وn1 يُرفع ١ إلى خانة العشرات، ولكلٍّ سهمه.
 */
export function PlaceSum({ nums, op = '+', table, carry, rings, wrong, matHl, sync }: { nums: number[]; op?: '+' | '−'; table?: boolean; carry?: boolean; rings?: number[]; wrong?: [number, number]; matHl?: boolean; sync?: boolean }) {
  const { activeHl } = useSlide();
  const synced = sync === true && op === '+';
  const total = op === '+' ? nums.reduce((s, x) => s + x, 0) : nums[0] - nums[1];
  const onesSum = nums.reduce((s, x) => s + O(x), 0);
  const c = op === '+' ? Math.floor(onesSum / 10) : 0;
  const borrow = op === '−' && O(nums[0]) < O(nums[1]);
  const row0 = (table ? 1 : 0) + (carry ? 1 : 0) + 1;
  const last = row0 + nums.length - 1;
  const cell = (r: number, col: number) => ({ gridRow: r + 1, gridColumn: col });
  // إعادة التجميع في الجمع: يُكتب ناتج جمع الآحاد كاملًا (١٢) في منزلة الآحاد، ولأن المنزلة لا تتّسع لرقمين يطير ١ إلى خانة الحمل فوق العشرات
  /** عملية الآحاد على جنب، ومنها رقم الآحاد إلى خانته ورقم العشرات إلى خانة العشرات */
  const side = synced && !!carry && c > 0 && !wrong;
  const fly = op === '+' && !!carry && c > 0 && !wrong && !side;
  const box = useRef<HTMLDivElement>(null);
  useCarryArrows(box, '.psum', '.pones .blank');
  useLayoutEffect(() => {
    const el = box.current;
    if (!side || !el) return;
    const draw = () => {
      const q = (s: string) => el.querySelector<HTMLElement>(s);
      const so = q('.pside .so');
      const st = q('.pside:not(.px) .st');
      const sx = q('.pside.px .sx');
      const tb = q('.ptens .blank');
      const ob = q('.pones .blank');
      const cb = q('.pc .blank');
      if (!so || !st || !ob || !cb || !sx || !tb) return;
      const o = offsetPos(el);
      const at = (e: HTMLElement) => { const p = offsetPos(e); return { x: p.x - o.x, y: p.y - o.y, w: e.offsetWidth, h: e.offsetHeight }; };
      const a = at(so), b = at(st), ones = at(ob), car = at(cb);
      const set = (g: string, d: string, tx: number, ty: number, up = false) => {
        const line = el.querySelector<SVGPathElement>(`.sarrows .${g} .ca-line`);
        line?.setAttribute('d', d);
        el.querySelector(`.sarrows .${g} .ca-head`)?.setAttribute('d', up ? `M${tx - 7} ${ty + 13} L${tx} ${ty} L${tx + 7} ${ty + 13}` : `M${tx + 13} ${ty - 7} L${tx} ${ty} L${tx + 13} ${ty + 7}`);
        if (line) line.style.setProperty('--len', String(Math.ceil(line.getTotalLength()) + 2));
      };
      // رقم الآحاد: من أسفله، ينحني تحت السطر إلى خانة الآحاد
      const s1 = { x: a.x + a.w / 2, y: a.y + a.h + 4 };
      const t1 = { x: ones.x + ones.w + 8, y: ones.y + ones.h * 0.7 };
      set('sa-o', `M${s1.x} ${s1.y} C${s1.x} ${s1.y + 40} ${t1.x + 40} ${t1.y + 16} ${t1.x + 4} ${t1.y}`, t1.x, t1.y);
      // رقم العشرات: من أعلاه، يصعد ثم يتّجه إلى خانة العشرات فوق
      const s2 = { x: b.x + b.w / 2, y: b.y - 4 };
      const t2 = { x: car.x + car.w + 8, y: car.y + car.h / 2 };
      set('sa-t', `M${s2.x} ${s2.y} Q${s2.x} ${t2.y} ${t2.x + 4} ${t2.y}`, t2.x, t2.y);
      // ناتج العشرات: من أسفله، تحت السطر إلى خانة العشرات من تحتها
      const x = at(sx), tens = at(tb);
      const s3 = { x: x.x + x.w / 2, y: x.y + x.h + 4 };
      const t3 = { x: tens.x + tens.w / 2, y: tens.y + tens.h + 8 };
      set('sa-x', `M${s3.x} ${s3.y} C${s3.x} ${s3.y + 46} ${t3.x} ${t3.y + 46} ${t3.x} ${t3.y + 4}`, t3.x, t3.y, true);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  });
  useLayoutEffect(() => {
    const el = box.current;
    if (!fly || !el) return;
    const measure = () => {
      // من رقم العشرات داخل «١٢» المكتوبة في منزلة الآحاد إلى خانة الحمل فوق العشرات (المسافة بلا تكبير المسرح)
      const g = el.querySelector<HTMLElement>('.pghost .pg1');
      const t = el.querySelector<HTMLElement>('.pc .blank');
      if (!g || !t) return;
      const k = el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1;
      const a = g.getBoundingClientRect();
      const b = t.getBoundingClientRect();
      el.style.setProperty('--fly-x', `${(a.left + a.width / 2 - (b.left + b.width / 2)) / k}px`);
      el.style.setProperty('--fly', `${(a.top + a.height / 2 - (b.top + b.height / 2)) / k}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fly]);
  return (
    <div ref={box} className={'psum' + (table ? ' tb' : '') + (total > 99 ? ' h' : '') + (borrow ? ' borrow' : '') + (fly ? ' fly' : '') + (side ? ' side' : '')} role="img" aria-label={nums.map((x) => num(x)).join(` ${op} `)} style={{ '--n': nums.length } as React.CSSProperties}>
      {table && (
        <>
          <span className="ph t" style={cell(0, 2)}>عَشَرَاتٌ</span>
          <span className="ph o" style={cell(0, 3)}>آحَادٌ</span>
        </>
      )}
      {nums.map((x, i) => (
        <Fragment key={i}>
          <span className={'pd' + (i === 0 ? ' top' : '')} style={cell(row0 + i, 2)}>{x >= 10 ? num(T(x)) : ''}</span>
          <span className={'pd' + (i === 0 ? ' top' : '')} style={cell(row0 + i, 3)}>
            {wrong && O(x) === 0 ? '' : num(O(x))}
            {rings?.includes(i) && <Step className="dring">{num(O(x))}</Step>}
          </span>
        </Fragment>
      ))}
      <span className="pop" style={cell(last, 4)}>{op}</span>
      <i className="pline" style={{ gridRow: last + 2, gridColumn: '1 / 4' }} />
      {wrong ? (
        <>
          <span className="pd" style={cell(last + 2, 2)}>{num(T(wrong[0]))}</span>
          <span className="pd" style={cell(last + 2, 3)}>{num(O(wrong[0]))}</span>
        </>
      ) : (
        <>
          {op === '−' && carry && (
            <>
              <span className="pd pc" style={cell(table ? 1 : 0, 2)}>{borrow ? <Blank v={T(nums[0]) - 1} box hl={matHl ? ['n0'] : undefined} /> : <Blank v="" box empty />}</span>
              <span className="pd pc" style={cell(table ? 1 : 0, 3)}>{borrow ? <Blank v={O(nums[0]) + 10} box /> : <Blank v="" box empty />}</span>
            </>
          )}
          <span className="pd pones" style={cell(last + 2, 3)}>{synced ? <HlBlank v={onesSum % 10} on={activeHl.has(side ? 'n3' : 'n0')} /> : <Blank v={fly ? onesSum % 10 : O(total)} box hl={matHl ? [op === '+' ? 'n0' : 'n1'] : undefined} />}</span>
          {side && (
            <>
              <span className={'pside' + (activeHl.has('n0') && !activeHl.has('n2') ? ' on' : '')} style={cell(last + 2, 5)} aria-hidden="true">
                {nums.map((x, i) => (
                  <Fragment key={i}>
                    {i > 0 && <span>+</span>}
                    <span>{num(O(x))}</span>
                  </Fragment>
                ))}
                <span>=</span>
                <span className="pres">
                  <b className="st">{num(c)}</b>
                  <b className="so">{num(onesSum % 10)}</b>
                </span>
              </span>
              {/* جمع العشرات على جنب: المحمول وعشرات الأعداد، وناتجه إلى خانة العشرات */}
              <span className={'pside px' + (activeHl.has('n2') ? ' on' : '')} style={cell(last + 2, 5)} aria-hidden="true">
                {[c, ...nums.filter((x) => x >= 10).map(T)].map((d, i) => (
                  <Fragment key={i}>
                    {i > 0 && <span>+</span>}
                    <span className={i === 0 ? 'pcar' : undefined}>{num(d)}</span>
                  </Fragment>
                ))}
                <span>=</span>
                <span className="pres">
                  <b className="st sx">{num(Math.floor(total / 10))}</b>
                </span>
              </span>
              <svg className="sarrows" aria-hidden="true">
                <g className={'sa-o' + (activeHl.has('n3') && !activeHl.has('n1') ? ' on' : '')}><path className="ca-line" /><path className="ca-head" /></g>
                <g className={'sa-t' + (activeHl.has('n1') && !activeHl.has('n2') ? ' on' : '')}><path className="ca-line" /><path className="ca-head" /></g>
                <g className={'sa-x' + (activeHl.has('n2') ? ' on' : '')}><path className="ca-line" /><path className="ca-head" /></g>
              </svg>
            </>
          )}
          {op === '+' && carry && (
            <span className="pd pc" style={cell(table ? 1 : 0, 2)}>
              {c ? synced ? <HlBlank v={c} on={activeHl.has('n1')} /> : <Blank v={c} box hl={matHl ? ['n1'] : undefined} /> : <Blank v="" box empty />}
              {fly && <CarryArrow />}
            </span>
          )}
          <span className="pd ptens" style={cell(last + 2, 2)}>{/* في الطرح يُكتب صفر العشرات أيضًا (٢٦ − ١٩ = ٠٧): لا تبقى خانة بلا جواب */ (total >= 10 || (op === '−' && nums[0] >= 10)) && (synced ? <HlBlank v={T(total)} on={activeHl.has('n2')} /> : <Blank v={T(total)} box hl={matHl && op === '−' ? ['n2'] : undefined} />)}</span>
          {total > 99 && <span className="pd" style={cell(last + 2, 1)}><Blank v={Math.floor(total / 100)} box /></span>}
        </>
      )}
      {table && <i className="pcol" style={{ gridRow: `1 / span ${last + 3}`, gridColumn: 3 }} />}
      {!table && <i className="pdash" style={{ gridRow: `1 / span ${last + 3}`, gridColumn: 3 }} />}
    </div>
  );
}

/** بطاقة سؤال جدول المنازل؛ blocks: قطع الكتاب بجانب الجدول */
export function PlaceCard({ n, nums, op, table, carry, blocks, rings }: { n: number; nums: number[]; op?: '+' | '−'; table?: boolean; carry?: boolean; blocks?: boolean; rings?: number[] }) {
  return (
    <QCard n={n} className="vcard pcard">
      <PlaceSum nums={nums} op={op} table={table} carry={carry} rings={rings} />
      {blocks && <TenOnes values={nums} />}
    </QCard>
  );
}

/** لوحة الطرح بالقطع: hl n0 نفك عشرة إلى ١٠ آحاد، n1 نشطب آحاد المطروح، n2 نشطب عشراته */
export function SubMat({ a, b, big }: { a: number; b: number; big?: boolean }) {
  const { activeHl } = useSlide();
  const borrow = O(a) < O(b);
  const open = borrow && activeHl.has('n0');
  const tens = T(a) - (open ? 1 : 0);
  const ones = O(a) + (open ? 10 : 0);
  const xo = activeHl.has('n1') ? O(b) : 0;
  const xt = activeHl.has('n2') ? T(b) : 0;
  return (
    <div className={'pmat' + (big ? ' big' : '')}>
      <div className="pmh t">عَشَرَاتٌ</div>
      <div className="pmh o">آحَادٌ</div>
      <div className="pmc t">{Array.from({ length: tens }, (_, k) => <span key={k} className={'xb' + (k >= tens - xt ? ' on' : '')}><Block kind="ten" /></span>)}</div>
      <div className="pmc o"><div className="pmring">{Array.from({ length: ones }, (_, k) => <span key={k} className={'xb' + (k >= ones - xo ? ' on' : '')}><Block kind="one" /></span>)}</div></div>
    </div>
  );
}

/** جدول «أطرح الآحاد: هل هناك ضرورة لإعادة التجميع؟» */
export function SubRegroupTable({ rows }: { rows: { n: number; a: number; b: number }[] }) {
  return (
    <table className="data rgt">
      <thead>
        <tr>
          <th />
          <th>أَطْرَحُ الآحَادَ. هَلْ هُنَاكَ ضَرُورَةٌ لِإِعَادَةِ التَّجْمِيعِ؟ (أُحَوِّطُ الإِجَابَةَ)</th>
          <th>أَكْتُبُ نَاتِجَ الطَّرْحِ</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ n, a, b }) => (
          <tr key={n} data-qnum={n}>
            <th><span className="qnum">{num(n)}</span> <span className="eq">{num(a)} − {num(b)}</span></th>
            <td><WordChoice words={['نَعَمْ', 'لَا']} ans={O(a) < O(b) ? 'نَعَمْ' : 'لَا'} /></td>
            <td><Sentence t={[a, '−', b, '=', { b: a - b }]} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** «أجد ناتج الطرح، ثم أتحقق مستعملًا الجمع»: الطرح رأسيًّا، وبجانبه الجمع للتحقق؛ est: التقدير إن طلبه الكتاب */
export function CheckCard({ n, a, b, est }: { n: number; a: number; b: number; est?: ReactNode }) {
  return (
    <QCard n={n} className="vcard">
      <div className="vrow">
        <VSum a={a} op="−" b={b} v={a - b} />
        <div className="vsum" aria-label="التحقق">
          <span />
          <span className="vn"><Blank v={a - b} /></span>
          <span className="vop">+</span>
          <span className="vn">{num(b)}</span>
          <span className="vline" />
          <span />
          <span className="vn vans"><Blank v={a} /></span>
        </div>
      </div>
      {est && <Stack><Step kind="ans" label="التَّقديرُ">{est}</Step></Stack>}
    </QCard>
  );
}

/** الطرح وجمع التحقق بلا بطاقة: تحت صورة الكتاب */
export function CheckRow({ a, b }: { a: number; b: number }) {
  return (
    <div className="vrow">
      <VSum a={a} op="−" b={b} v={a - b} />
      <VSum a={a - b} op="+" b={b} v={a} />
    </div>
  );
}

/** «أوجد ناتج الجمع، ثم تحقق من معقولية الإجابة بالتقدير» */
export function EstAddCard({ n, a, b, est }: { n: number; a: number; b: number; est: ReactNode }) {
  return (
    <QCard n={n} className="vcard">
      <ColAdd nums={[a, b]} />
      <Stack><Step kind="ans" label="التَّقديرُ">{est}</Step></Stack>
    </QCard>
  );
}

/** عدد بقطع المئات والعشرات والآحاد */
export function Blocks3({ v }: { v: number }) {
  const h = Math.floor(v / 100);
  return (
    <div className="blocks3" role="img" aria-label={num(v)}>
      <div className="b3o">{Array.from({ length: O(v) }, (_, k) => <Block key={k} kind="one" />)}</div>
      <div className="b3t">{Array.from({ length: T(v) }, (_, k) => <Block key={k} kind="ten" />)}</div>
      <div className="b3h">{Array.from({ length: h }, (_, k) => <Block key={k} kind="hundred" />)}</div>
    </div>
  );
}

const onesWord = (k: number) => (k > 10 ? 'آحَادًا' : 'آحَادٍ');

/** جدول «أجمع الآحاد، وأجمع العشرات»: كل صف سؤال من الكتاب، وكل ضغطة خانة */
export function RegroupTable({ rows }: { rows: { n: number; a: number; b: number }[] }) {
  return (
    <table className="data rgt">
      <thead>
        <tr>
          <th />
          <th>أَجْمَعُ الآحَادَ، وَأَجْمَعُ الْعَشَرَاتِ</th>
          <th>هَلْ هُنَاكَ ضَرُورَةٌ لِإِعَادَةِ التَّجْمِيعِ؟ (أُحَوِّطُ الإِجَابَةَ)</th>
          <th>أَكْتُبُ نَاتِجَ الْجَمْعِ</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ n, a, b }) => {
          const ones = O(a) + O(b);
          const tens = T(a) + T(b);
          return (
            <tr key={n} data-qnum={n}>
              <th><span className="qnum">{num(n)}</span> <span className="eq">{num(a)} + {num(b)}</span></th>
              <td><Blank v={ones} /> {onesWord(ones)} <Blank v={tens} /> عَشَرَاتٍ</td>
              <td><WordChoice words={['نَعَمْ', 'لَا']} ans={ones >= 10 ? 'نَعَمْ' : 'لَا'} /></td>
              <td><Blank v={a + b} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/**
 * لوحة المنازل بالقطع: العددان بعضهما تحت بعض، وتجتمع الآحاد مع التحويط. hl: n0 تحويط عشرة آحاد، n1 استبدالها بعشرة.
 */
export function PlaceMat({ a, b, big }: { a: number; b?: number; big?: boolean }) {
  const { activeHl } = useSlide();
  const ring = activeHl.has('n0');
  const done = activeHl.has('n1');
  const ones = O(a) + (b === undefined ? 0 : O(b));
  const left = done ? ones - 10 : ones;
  const rods = (k: number) => Array.from({ length: k }, (_, i) => <Block key={i} kind="ten" />);
  const cubes = (k: number) => Array.from({ length: k }, (_, i) => <Block key={i} kind="one" />);
  const split = b !== undefined && !ring && !done;
  return (
    <div className={'pmat' + (big ? ' big' : '') + (split ? ' two' : '')}>
      <div className="pmh t">عَشَرَاتٌ</div>
      <div className="pmh o">آحَادٌ</div>
      <div className="pmc t">
        {split ? <><div className="pmr">{rods(T(a))}</div><div className="pmr">{rods(T(b))}</div></> : <>{rods(T(a) + (b === undefined ? 0 : T(b)))}{done && <span className="newten"><Block kind="ten" /></span>}</>}
      </div>
      <div className="pmc o">
        {split ? (
          <><div className="pmring">{cubes(O(a))}</div><div className="pmring">{cubes(O(b))}</div></>
        ) : ring && !done ? (
          <><div className="pmring on">{cubes(10)}</div>{left > 10 && <div className="pmring">{cubes(left - 10)}</div>}</>
        ) : (
          <div className="pmring">{cubes(left)}</div>
        )}
      </div>
    </div>
  );
}

/** المستكشف: نضيف قطعًا إلى اللوحة، فإذا بلغت الآحاد عشرة أو أكثر نعيد التجميع */
/**
 * لوحة منازل نضيف إليها أو نطرح منها بأزرار.
 * add (مع tensOnly): مهمة واضحة: «معنا start، نضيف add عشرات عشرةً عشرةً. كم يصير؟»، ويتوقف الزر عند الوصول، وتظهر الجملة.
 */
export function RegroupExplorer({ start = 17, tensOnly, open, add, addOnes }: { start?: number; tensOnly?: boolean; open?: boolean; add?: number; /** مهمة: نضيف هذا العدد من الآحاد (ومعه add عشرات إن وُجد)، ونعيد التجميع إن صارت ١٠ أو أكثر */ addOnes?: number }) {
  const [t, setT] = useState(Math.floor(start / 10));
  const [o, setO] = useState(start % 10);
  // ما أضفناه يُحسب من العدد نفسه: العدد الآن − البداية (إعادة التجميع لا تغيّره)
  const [onesIn, setOnesIn] = useState(0);
  const [tensIn, setTensIn] = useState(0);
  const added = t - Math.floor(start / 10);
  const task = add !== undefined || addOnes !== undefined;
  const goal = (add ?? 0) * 10 + (addOnes ?? 0);
  const done = task && tensIn >= (add ?? 0) && onesIn >= (addOnes ?? 0) && o < 10;
  const reset = () => { setT(Math.floor(start / 10)); setO(start % 10); setOnesIn(0); setTensIn(0); };
  const btn = (label: ReactNode, on: () => void, off?: boolean, primary?: boolean) => (
    <button type="button" className={'btn' + (primary ? ' primary' : '')} disabled={off} onClick={on}>{label}</button>
  );
  return (
    <div className="pexwrap">
      {task && (
        <div className="ptask">
          {addOnes === undefined ? (
            <>مَعَنَا <b>{num(start)}</b>، نُضِيفُ <b>{tensText(add ?? 0)}</b> عَشَرَةً بَعْدَ عَشَرَةٍ. كَمْ يَصِيرُ مَعَنَا؟</>
          ) : (
            <>مَعَنَا <b>{num(start)}</b>، نُضِيفُ <b>{num(goal)}</b>. كَمْ يَصِيرُ مَعَنَا؟</>
          )}
        </div>
      )}
      <div className="pexplore">
        <div className="pmat big">
          <div className="pmh t">عَشَرَاتٌ</div>
          <div className="pmh o">آحَادٌ</div>
          <div className="pmc t">{Array.from({ length: t }, (_, k) => <Block key={k} kind="ten" />)}</div>
          <div className="pmc o"><div className="pmring">{Array.from({ length: o }, (_, k) => <Block key={k} kind="one" />)}</div></div>
        </div>
        <Stack>
          {tensOnly ? (
            <div className="pnow">{tensText(t)} = <b>{num(t * 10)}</b></div>
          ) : (
            <div className="pnow"><b>{num(t)}</b> عَشَرَاتٍ وَ<b>{num(o)}</b> {onesWord(o)}</div>
          )}
          {add !== undefined && addOnes === undefined && <div className="padded">أَضَفْنَا: {added ? tensText(added) : 'لَا شَيْءَ'}</div>}
          {addOnes !== undefined && <div className="padded">أَضَفْنَا: {num(tensIn * 10 + onesIn)} مِنْ {num(goal)}</div>}
          {addOnes !== undefined && o >= 10 && <div className="padded warn">{num(o)} آحَادٍ: نُعِيدُ التَّجْمِيعَ!</div>}
          {open && btn('أَطْرَحُ آحَادًا', () => setO(o - 1), o <= 0)}
          {open && btn('أَفُكُّ عَشَرَةً', () => { setT(t - 1); setO(o + 10); }, t <= 0 || o >= 10)}
          {!tensOnly && !open && btn(task ? 'نُضِيفُ وَاحِدًا' : 'أُضِيفُ آحَادًا', () => { setO(o + 1); setOnesIn(onesIn + 1); }, o >= 18 || (addOnes !== undefined && onesIn >= addOnes), addOnes !== undefined)}
          {!open && (!task || (add ?? 0) > 0) && btn(tensOnly || task ? 'نُضِيفُ عَشَرَةً' : 'أُضِيفُ عَشَرَةً', () => { setT(t + 1); setTensIn(tensIn + 1); }, t >= 9 || (task && tensIn >= (add ?? 0)), task)}
          {!tensOnly && !open && btn(task ? 'نُعِيدُ التَّجْمِيعَ' : 'أُعِيدُ التَّجْمِيعَ', () => { setO(o - 10); setT(t + 1); }, o < 10 || t >= 9, task && o >= 10)}
          {btn('أَبْدَأُ مِنْ جَدِيدٍ', reset)}
          {done && (
            <div className="pans">
              <Eq>{num(start)} + {num(goal)} = {num(start + goal)}</Eq>
            </div>
          )}
        </Stack>
      </div>
    </div>
  );
}

export const near = (x: number) => Math.round(x / 10) * 10;

/** تقدير الناتج كما في الكتاب: العددان، وبجانب كل واحد أقرب عشرة له، ثم ناتج التقريب */
export function RoundSum({ a, b, op = '+' }: { a: number; b: number; op?: '+' | '−' }) {
  const ra = near(a);
  const rb = near(b);
  const at = (r: number, c: number) => ({ gridRow: r, gridColumn: c });
  return (
    <div className="rsum">
      <span style={at(1, 4)}>{num(a)}</span>
      <span style={at(2, 4)}>{num(b)}</span>
      <span style={at(2, 5)}>{op}</span>
      <i style={{ gridRow: 3, gridColumn: '4 / 6' }} />
      <span className="rar" style={at(1, 3)}>⟵</span>
      <span className="rar" style={at(2, 3)}>⟵</span>
      <span style={at(1, 1)}><Blank v={ra} box /></span>
      <span style={at(2, 1)}><Blank v={rb} box /></span>
      <span style={at(2, 2)}>{op}</span>
      <i style={{ gridRow: 3, gridColumn: '1 / 3' }} />
      <span style={at(4, 1)}><Blank v={op === '+' ? ra + rb : ra - rb} box /></span>
    </div>
  );
}

export function RoundCard({ n, a, b, op }: { n: number; a: number; b: number; op?: '+' | '−' }) {
  return (
    <QCard n={n} className="vcard rcard">
      <RoundSum a={a} b={b} op={op} />
    </QCard>
  );
}

/** شريحة الأهداف */
export const goalsSlide = (idea: ReactNode, goals: string[], words?: ReactNode): SlideDef => ({
  sec: 'start', min: 1,
  notes: 'اقرأ فكرة الدرس، واسأل الطلاب ماذا يتوقعون أن يتعلموا.',
  content: (
    <>
      <h2>ماذا سنتعلم اليوم؟</h2>
      <Cols even>
        <Stack>
          <Card kind="rule" cap="فكرة الدرس">{idea}</Card>
          {words && <Card kind="rule" cap="المفردات">{words}</Card>}
        </Stack>
        <Card kind="ex" cap="في نهاية الدرس أستطيع أن…"><Goals items={goals} /></Card>
      </Cols>
    </>
  ),
});

type Mind = { cap: string; text: ReactNode };

/** ملخص الدرس: أربعة فروع */
export const mindSlide = (center: ReactNode, items: [Mind, Mind, Mind, Mind]): SlideDef => ({
  sec: 'close', min: 1,
  notes: 'اطلب من الطلاب إكمال كل فرع شفهيًا قبل أن تشير إليه.',
  content: (
    <>
      <SlideHead tag="أهمّ الأفكار" kind="rule">ملخص الدرس</SlideHead>
      <MindMap
        center={center}
        items={[{ kind: 'rule', ...items[0] }, { kind: 'ex', ...items[1] }, { kind: 'qs', ...items[2] }, { kind: 'warn', ...items[3] }]}
      />
    </>
  ),
});

type Ticket = [q: string, options: [string, string, string], answer: string];

/** تذكرة الخروج: سهل، متوسط، صعب */
export const exitSlide = (title: string, qs: [Ticket, Ticket, Ticket]): SlideDef => ({
  sec: 'close', min: 3,
  notes: 'تذكرة الخروج: يجيب كل طالب في ورقة صغيرة.',
  content: (
    <>
      <SlideHead tag="تذكرة الخروج" kind="qs">{title}</SlideHead>
      <ExitTicket>
        {qs.map(([q, options, answer]) => <MCQ key={q} q={q} options={options} answer={answer as never} />)}
      </ExitTicket>
    </>
  ),
});

/** أسئلة اختيار للصف كله: تهيئة أو «نعمل معًا» */
export const askSlide = (sec: 'engage' | 'elab', title: string, qs: Ticket[], notes: string): SlideDef => ({
  sec, min: 3, notes,
  content: (
    <>
      <SlideHead tag={sec === 'engage' ? 'نتذكر' : 'نعمل معًا'} kind={sec === 'engage' ? 'ink' : 'ex'}>{title}</SlideHead>
      <Grid cols={3}>
        {qs.map(([q, options, answer]) => <MCQ key={q} q={q} options={options} answer={answer as never} award />)}
      </Grid>
    </>
  ),
});

/** شريحة مقطع فكرة الدرس */
export const clipSlide = (clip: ReactNode, notes: string): SlideDef => ({
  sec: 'explain', min: 1, notes,
  content: (
    <>
      <SlideHead tag="مقطع قصير" kind="rule">الفكرة في دقيقة</SlideHead>
      {clip}
    </>
  ),
});

/** المقطع الكرتوني الذي يفتح الدرس: قصة فيها مشكلة الدرس، يتوقف عند سؤال بلا جواب */
export const storySlide = (clip: ReactNode, notes: string, title = 'ماذا حدثَ؟'): SlideDef => ({
  sec: 'engage', min: 2, notes,
  content: (
    <>
      <SlideHead tag="قصة قصيرة" kind="ex">{title}</SlideHead>
      {clip}
    </>
  ),
});

/** شريحة الختام نفسها في كل درس */
export const endSlide: SlideDef = {
  sec: 'close', min: 1,
  notes: 'أعلن الفريق الفائز إن كانت في الحصة فرق، واشكر الطلاب.',
  content: (
    <>
      <SlideHead tag="الختام" kind="ink">
        <IfTeams>الفريق الفائز</IfTeams>
        <IfTeams none>انتهى الدرس، شكرًا لكم</IfTeams>
      </SlideHead>
      <Stack>
        <Winner />
        <GoHomeButton />
      </Stack>
    </>
  ),
};

/** عشرات وآحاد داخل مقطع SVG: العشرات يسارًا، والآحاد بعدها في عمودين من خمسة */
export function SvgBlocks({ x, y, tens = 0, ones = 0, s = 18, op = 1, tenColor = '#e8701a', oneColor = '#e8701a' }: { x: number; y: number; tens?: number; ones?: number; s?: number; op?: number; tenColor?: string; oneColor?: string }) {
  if (op <= 0.01) return null;
  const line = { stroke: '#7a3b00', strokeWidth: 1.5 };
  const onesX = x + tens * (s + 8) + 10;
  return (
    <g opacity={op}>
      {Array.from({ length: tens }, (_, k) => (
        <g key={k}>
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={x + k * (s + 8)} y={y + i * s} width={s} height={s} fill={tenColor} {...line} />)}
        </g>
      ))}
      {Array.from({ length: ones }, (_, k) => (
        <rect key={k} x={onesX + Math.floor(k / 5) * (s * 1.5 + 6)} y={y + (k % 5) * (s * 2)} width={s * 1.5} height={s * 1.5} fill={oneColor} {...line} />
      ))}
    </g>
  );
}

/**
 * الجمع بإعادة التجميع داخل مقطع، بطريقة أمثلة الشرح: نجمع الآحاد على جنب (رقم العشرات برتقالي والآحاد أخضر)،
 * سهم ينقل رقم الآحاد إلى خانة الآحاد، ثم سهم يرفع ١ إلى خانة العشرات، ثم نجمع العشرات على جنب وسهم إلى خانتها.
 * كل سهم يختفي عند الخطوة التالية، ولا يُكتب رقمان في خانة الآحاد أبدًا.
 * at: أزمنة الخطوات { ones: جمع الآحاد، write: كتابة الآحاد، carry: رفع ١، tens: جمع العشرات، end: الناتج }
 */
export function SvgCarryAdd({ t, nums, at, x = 1020, y = 160, size = 76 }: { t: number; nums: number[]; at: { ones: number; write: number; carry: number; tens: number; end: number }; x?: number; y?: number; size?: number }) {
  const k = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const sOnes = nums.reduce((a, v) => a + O(v), 0);
  const c = Math.floor(sOnes / 10);
  const sTens = c + nums.reduce((a, v) => a + T(v), 0);
  const gap = size * 1.25;
  const line = y + (nums.length - 1) * gap + size * 0.35;
  const ry = line + size * 1.1;
  const cy = y - size;
  const tx = x - size * 0.5, ox = x + size * 0.5;
  const fs = 58, step = 58, sx = 790;
  const tc = (cx: number, by: number, v: number | string, color = 'var(--ink)', sz = fs) => (
    <text x={cx} y={by} fontSize={sz} textAnchor="middle" fill={color} direction="ltr" style={{ fontWeight: 800 }}>{typeof v === 'number' ? num(v) : v}</text>
  );
  /** صف حساب من اليمين إلى اليسار؛ يرجع مواضع النواتج */
  const row = (by: number, parts: { v: number | string; color?: string }[], res: number[], colors: string[]) => {
    const els = parts.map((p, i) => <g key={i}>{tc(sx - i * step, by, p.v, p.color ?? 'var(--muted)')}</g>);
    const base = sx - parts.length * step - 8;
    const pos = res.map((_, i) => base - i * 46);
    return {
      pos,
      el: (
        <>
          {els}
          {res.map((d, i) => (
            <g key={'r' + i}>
              <rect x={pos[i] - 22} y={by - fs * 0.78} width={44} height={fs * 0.98} rx={10} fill={colors[i]} />
              {tc(pos[i], by, d)}
            </g>
          ))}
        </>
      ),
    };
  };
  const oy = 190, ty2 = 440;
  const onesParts = nums.flatMap((v, i) => (i ? [{ v: '+' }, { v: O(v) }] : [{ v: O(v) }])).concat([{ v: '=' }]);
  const R1 = row(oy, onesParts, [O(sOnes), c], ['#c2e8cd', '#fbd6ab']);
  const tensParts = [{ v: c, color: 'var(--ans)' } as { v: number | string; color?: string }, ...nums.filter((v) => v >= 10).flatMap((v) => [{ v: '+' }, { v: T(v) }])].concat([{ v: '=' }]);
  const R2 = row(ty2, tensParts, [sTens], ['#fbd6ab']);
  const mid = (by: number) => by - fs * 0.3;
  /** سهم يرسم نفسه بين a و b ويختفي عند hide */
  const arrow = (d: string, head: string, a: number, hide: number) => {
    if (t < a || t >= hide) return null;
    const p = k(a, a + 0.9);
    return (
      <g fill="none" stroke="var(--ans)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        {p > 0.95 && <path d={head} />}
      </g>
    );
  };
  const box = (cx: number, by: number, sz: number) => <rect x={cx - sz * 0.42} y={by - sz * 0.82} width={sz * 0.84} height={sz * 1.0} rx={10} fill="none" stroke="var(--muted)" strokeWidth={3} strokeDasharray="8 6" opacity={0.6} />;
  const D = (cx: number, by: number, v: number | string, color = 'var(--ink)', sz = size) => tc(cx, by, v, color, sz);
  const oT = ox - size * 0.42 - 6, tT = tx - size * 0.42 - 6, cT = tx - size * 0.3 - 6;
  return (
    <g>
      {nums.map((v, i) => (
        <g key={i}>
          {v >= 10 && D(tx, y + i * gap, T(v))}
          {D(ox, y + i * gap, O(v))}
        </g>
      ))}
      {D(x + size * 1.5, y + (nums.length - 1) * gap, '+')}
      <line x1={x - size * 1.2} x2={x + size * 2} y1={line} y2={line} stroke="var(--ink)" strokeWidth={5} />
      {box(tx, cy, size * 0.62)}
      {box(tx, ry, size)}
      {box(ox, ry, size)}
      {t >= at.carry + 0.9 && D(tx, cy, c, 'var(--ans)', size * 0.6)}
      {t >= at.write + 0.9 && D(ox, ry, O(sOnes), 'var(--good)')}
      {t >= at.tens + 1.6 && D(tx, ry, sTens, 'var(--good)')}
      <g opacity={k(at.ones, at.ones + 0.5)}>{R1.el}</g>
      <g opacity={k(at.tens, at.tens + 0.5)}>{R2.el}</g>
      {arrow(`M ${R1.pos[0]} ${oy + 18} Q ${R1.pos[0]} ${mid(ry)} ${oT - 12} ${mid(ry)}`, `M ${oT - 26} ${mid(ry) - 12} L ${oT - 10} ${mid(ry)} L ${oT - 26} ${mid(ry) + 12}`, at.write, at.carry)}
      {arrow(`M ${R1.pos[1]} ${oy - fs * 0.85} Q ${R1.pos[1]} ${mid(cy) + 6} ${cT - 12} ${mid(cy) + 6}`, `M ${cT - 26} ${mid(cy) - 6} L ${cT - 10} ${mid(cy) + 6} L ${cT - 26} ${mid(cy) + 18}`, at.carry, at.tens)}
      {arrow(`M ${R2.pos[0]} ${ty2 - fs * 0.85} Q ${R2.pos[0]} ${mid(ry)} ${tT - 12} ${mid(ry)}`, `M ${tT - 26} ${mid(ry) - 12} L ${tT - 10} ${mid(ry)} L ${tT - 26} ${mid(ry) + 12}`, at.tens + 0.7, at.end)}
    </g>
  );
}

/** جمع أو طرح رأسي داخل مقطع: رقما كل عدد في منزلتيهما، والإشارة يمين العدد الأخير */
/**
 * الجمع العمودي في المقاطع. sum: ناتج جمع الآحاد كاملًا (١٤): يُكتب كله في منزلة الآحاد حين تظهر ones،
 * ثم مع تقدّم carry من ٠ إلى ١ يصعد رقم العشرات إلى أعلى العشرات، لأن المنزلة لا تتّسع لرقمين.
 */
export function SvgVertical({ x, y, nums, op = '+', size = 76, ones, tens, carry, borrow = 0, opacity = 1, sum }: { x: number; y: number; nums: number[]; op?: string; size?: number; ones?: number; tens?: number; carry?: number; borrow?: number; opacity?: number; sum?: number }) {
  const gap = size * 1.25;
  const D = (cx: number, cy: number, v: number | string, o = 1, color = 'var(--ink)', sz = size) =>
    o <= 0.01 ? null : <text x={cx} y={cy} opacity={o} fontSize={sz} textAnchor="middle" fill={color} direction="ltr" style={{ fontWeight: 800 }}>{typeof v === 'number' ? num(v) : v}</text>;
  const line = y + (nums.length - 1) * gap + size * 0.35;
  const fly = sum !== undefined && sum >= 10;
  const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;
  return (
    <g opacity={opacity}>
      {nums.map((v, i) => (
        <g key={i}>
          {v >= 10 && D(x - size * 0.5, y + i * gap, T(v))}
          {D(x + size * 0.5, y + i * gap, O(v))}
        </g>
      ))}
      {D(x + size * 1.5, y + (nums.length - 1) * gap, op)}
      <line x1={x - size * 1.2} x2={x + size * 2} y1={line} y2={line} stroke="var(--ink)" strokeWidth={5} />
      {!fly && carry !== undefined && D(x - size * 0.5, y - size, 1, carry, 'var(--bad)', size * 0.6)}
      {borrow > 0.01 && (
        <g opacity={borrow}>
          {D(x - size * 0.5, y - size, T(nums[0]) - 1, 1, 'var(--bad)', size * 0.6)}
          {D(x + size * 0.5, y - size, O(nums[0]) + 10, 1, 'var(--bad)', size * 0.6)}
          {[-0.5, 0.5].map((k) => <line key={k} x1={x + size * (k - 0.35)} x2={x + size * (k + 0.35)} y1={y + 6} y2={y - size * 0.7} stroke="var(--bad)" strokeWidth={5} />)}
        </g>
      )}
      {fly && ones !== undefined && (() => {
        const k = carry ?? 0;
        const ry = line + size * 1.1;
        // «١٤» متلاصقان في منزلة الآحاد، ثم يصعد ١ (يكبر قليلًا عند انطلاقه) ويرجع الرقم الباقي إلى وسط المنزلة
        const lift = Math.sin(Math.min(1, k * 1.6) * Math.PI) * 0.15;
        return (
          <>
            {D(lerpN(x + size * 0.5 + size * 0.3, x + size * 0.5, k), ry, ones >= 0 ? ones : 0, 1, 'var(--good)')}
            {D(lerpN(x + size * 0.5 - size * 0.3, x - size * 0.5, k), lerpN(ry, y - size, k), Math.floor((sum ?? 0) / 10), 1, k > 0.98 ? 'var(--bad)' : 'var(--good)', size * (lerpN(1, 0.6, k) + lift))}
          </>
        );
      })()}
      {!fly && ones !== undefined && D(x + size * 0.5, line + size * 1.1, ones >= 0 ? ones : 0, 1, 'var(--good)')}
      {tens !== undefined && D(x - size * 0.5, line + size * 1.1, tens, 1, 'var(--good)')}
    </g>
  );
}
