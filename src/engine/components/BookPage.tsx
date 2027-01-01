import { isValidElement, Fragment, type CSSProperties, type ReactNode } from 'react';
import { num } from '../digits';
import type { HlKey } from '../types';
import { BookNum, useQnum } from './Homework';
import { near } from './Place';
import { Ctrls, NextButton, Step, TimerButton } from './Steps';

/*
 * شرائح بشكل صفحة الكتاب (meta.look: 'book'): الوسوم وخط الأعداد والمسائل في أماكنها كما في الصفحة، مكبّرة.
 * الخانات فارغة بلا إطار ولا «؟» ليكتب الطالب فيها بقلم السبورة، والإجابة تظهر خضراء في مكانها.
 */

const TABS = { ready: 'أَسْتَعِدُّ', check: 'أَتَأَكَّدُ', practice: 'أَتَدَرَّبُ' };

/** وسم القسم كما في الكتاب: أزرق لـ«أستعد»، وأحمر لـ«أتأكد» و«أتدرب» */
export function BookTab({ kind, page, label }: { kind: keyof typeof TABS; page: string; label?: string }) {
  return (
    <div className="bkhead">
      <h2 className={'bktab ' + kind}>
        {kind !== 'ready' && (
          <svg viewBox="0 0 48 48" aria-hidden="true">
            {kind === 'check' ? (
              <>
                <circle cx={24} cy={24} r={22} fill="#fcc917" />
                <path d="M12 24 L21 35 L39 8" fill="none" stroke="#1d57a6" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : (
              <path d="M44 3 V45 L4 24 Z" fill="#fcc917" />
            )}
          </svg>
        )}
        <span>{label ?? TABS[kind]}</span>
      </h2>
      <span className="bkpage">{page}</span>
    </div>
  );
}

/** خط أعداد بعرض الصفحة، من اليسار إلى اليمين كما في الكتاب. hops: أقواس التقريب [من، إلى]، يظهر كل منها مع خطوته (jump-0، jump-1…) */
export function BookLine({ min, max, step = 1, color, hops = [] }: { min: number; max: number; step?: number; color: string; hops?: [number, number][] }) {
  const W = 1480;
  const pad = 70;
  const X = (v: number) => pad + ((v - min) / (max - min)) * (W - 2 * pad);
  const y = hops.length ? 78 : 26;
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);
  return (
    <svg className="bkline" viewBox={`0 0 ${W} ${y + 62}`} role="img" aria-label={`خط الأعداد من ${num(min)} إلى ${num(max)}`}>
      <line x1={26} x2={W - 26} y1={y} y2={y} stroke={color} strokeWidth={6} />
      <path d={`M4 ${y} l28 -13 v26 Z M${W - 4} ${y} l-28 -13 v26 Z`} fill={color} />
      {hops.map(([a, b], i) => (
        <g key={i} className={`bkhop h${i}`}>
          <rect x={X(b) - 32} y={y + 18} width={64} height={44} fill="#fff2a0" />
          <line x1={X(a)} x2={X(b)} y1={y} y2={y} stroke="#e4231f" strokeWidth={8} />
          <path d={`M${X(a)} ${y - 16} C${X(a)} ${y - 88} ${X(b)} ${y - 88} ${X(b)} ${y - 26}`} fill="none" stroke="#0a72b8" strokeWidth={5} strokeDasharray="10 7" />
          <path d={`M${X(b)} ${y - 8} l-11 -20 h22 Z`} fill="#0a72b8" />
        </g>
      ))}
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={y - 16} y2={y + 16} stroke={color} strokeWidth={5} />
          <text x={X(v)} y={y + 54} fontSize={40} fontWeight={700} textAnchor="middle" fill="var(--ink)">{num(v)}</text>
        </g>
      ))}
      {hops.map(([a, b], i) => (
        <g key={i} className={`bkhop h${i}`} fill="#e4231f">
          <circle cx={X(a)} cy={y} r={10} />
          <circle cx={X(b)} cy={y} r={10} />
        </g>
      ))}
    </svg>
  );
}

/** خانة فارغة بلا إطار؛ الإجابة تظهر خضراء مكانها */
export function BookFill({ children, className, hl }: { children: ReactNode; className?: string; /** ما يتحرك في الرسم مع هذه الخطوة */ hl?: HlKey[] }) {
  return <span className="bkfill"><Step className={'bv ' + (className ?? '')} hl={hl}>{children}</Step></span>;
}

/** سطور منقطة للكتابة، والحل يظهر عليها سطرًا سطرًا */
export function BookLines({ lines, blank = 0 }: { lines: ReactNode[]; blank?: number }) {
  return (
    <div className="bklines">
      {lines.map((l, i) => <div key={i} className="bkl">{isValidElement(l) && l.type === BookFill ? l : <BookFill>{l}</BookFill>}</div>)}
      {Array.from({ length: blank }, (_, i) => <div key={'b' + i} className="bkl" />)}
    </div>
  );
}

/** العددان رأسيًّا، وبجانبهما المسألة بعد التقريب. arrows: سهما «تُقرب إلى» كما في المثال */
export function BookRoundSum({ a, b, arrows }: { a: number; b: number; arrows?: boolean }) {
  const at = (r: number, c: number): CSSProperties => ({ gridRow: r, gridColumn: c });
  const [ra, rb] = [near(a), near(b)];
  return (
    <div className={'bkround' + (arrows ? ' arrows' : '')}>
      <span style={at(1, 2)}>{num(a)}</span>
      <span style={at(2, 1)}>−</span>
      <span style={at(2, 2)}>{num(b)}</span>
      <i style={{ gridRow: 3, gridColumn: '1 / 3' }} />
      {arrows && [1, 2].map((r) => (
        <span key={r} className="bkarrow" style={at(r, 3)}>
          <svg viewBox="0 0 230 84" aria-hidden="true"><path d="M226 14 H62 V3 L4 42 L62 81 V70 H226 Z" fill="#fde3a0" stroke="#1a1a1a" strokeWidth={3} /></svg>
          <b>تُقرب إلى</b>
        </span>
      ))}
      <span style={at(1, 5)}><BookFill>{num(ra)}</BookFill></span>
      <span style={at(2, 4)}>−</span>
      <span style={at(2, 5)}><BookFill>{num(rb)}</BookFill></span>
      <i style={{ gridRow: 3, gridColumn: '4 / 6' }} />
      <span style={at(4, 5)}><BookFill>{num(ra - rb)}</BookFill></span>
    </div>
  );
}

/** صف من مسائل الصفحة: رقم أزرق، وخط أصفر بين كل مسألتين */
export function BookRow({ items, time }: { items: { n: number; a: number; b: number }[]; time: number }) {
  return (
    <>
      <div className="bkrow">
        {items.map((q) => (
          <div key={q.n} className="bkitem" data-qnum={q.n}>
            <BookNum n={q.n} />
            <BookRoundSum a={q.a} b={q.b} />
          </div>
        ))}
      </div>
      <Ctrls>
        <NextButton />
        <TimerButton sec={time} />
      </Ctrls>
    </>
  );
}

/** سحابة «أتذكّر» */
export function BookCloud({ lines }: { lines: string[] }) {
  return (
    <aside className="bkcloud">
      <b>أَتَذَكَّرُ</b>
      {lines.map((l) => <span key={l}>{l}</span>)}
    </aside>
  );
}

/** سؤال بنص: الرقم الأزرق، ثم الوسم (فقاعة «أتحدث»)، ثم النص، والسطور تحته، والجدول يسارًا كما في الكتاب */
export function BookText({ n, talk, question, lines, blank, side, time }: { n: number; talk?: boolean; question: ReactNode; lines: ReactNode[]; blank?: number; side?: ReactNode; time: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className="bktext" data-qnum={q0(n)}>
        <div className="bkmain">
          <div className="bkask">
            <BookNum n={n} />
            {talk && <span className="bktalk">أَتَحَدَّثُ</span>}
            <p>{question}</p>
          </div>
          <BookLines lines={lines} blank={blank} />
        </div>
        {side}
      </div>
      <Ctrls>
        <NextButton />
        <TimerButton sec={time} />
      </Ctrls>
    </>
  );
}

/** جدول الكتاب: عنوان ملوّن فوق عمودين */
export function BookTable({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <table className="bktable">
      <thead><tr><th colSpan={2}>{title}</th></tr></thead>
      <tbody>{rows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{num(v)}</td></tr>)}</tbody>
    </table>
  );
}

/** إطار «أستعد» الأخضر: الشرح في الوسط، والفكرة والمفردات في العمود الجانبي */
export function BookReady({ idea, words, children }: { idea: string; words: string[]; children: ReactNode }) {
  return (
    <div className="bkready">
      <aside>
        <b className="r">فِكْرَةُ الدَّرْسِ</b>
        <span>{idea}</span>
        <b className="g">مُرَاجَعَةُ الْمُفْرَدَاتِ</b>
        {words.map((w) => <Fragment key={w}><mark>{w}</mark></Fragment>)}
      </aside>
      <div className="bkbody">{children}</div>
    </div>
  );
}

/** شريحة بيضاء يكتب عليها المعلم والطلاب بقلم السبورة */
export function WritePage() {
  return <h2 className="bkwrite">نَكْتُبُ عَلَى السَّبُّورَةِ</h2>;
}

const HX = (i: number) => 130 + i * 122;
const HBASE = 330;
/** ارتفاع التلة عند الموضع i: القمة بين ٤ و٥، فتنزل ٥ إلى جهة العشرة الأكبر */
const HY = (i: number) => HBASE - 230 * (i <= 4.5 ? Math.sin((Math.PI / 2) * (i / 4.5)) : Math.cos((Math.PI / 2) * ((i - 4.5) / 5.5)));

/**
 * قاعدة التقريب على تلة: من ١ إلى ٤ تنزل إلى العشرة الأدنى، ومن ٥ إلى ٩ إلى العشرة الأعلى.
 * from: العشرة الأدنى. low وhigh: مثالان، والثالث العدد الذي آحاده ٥.
 */
export function RoundHill({ from, low, high }: { from: number; low: number; high: number }) {
  const pts = Array.from({ length: 101 }, (_, k) => k / 10);
  const curve = pts.map((i) => `${HX(i).toFixed(1)} ${HY(i).toFixed(1)}`).join(' L');
  const ball = (v: number, to: number, cls: string, color: string, beside = 0) => {
    const i = v - from;
    const mid = (i + to - from) / 2; // نقطة في منتصف الطريق، فتتبع الكرة سطح التلة
    const dx = HX(to - from) - HX(i) + beside;
    const dy = HY(to - from) - HY(i);
    return (
      <g className={'bkball ' + cls} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--mx': `${HX(mid) - HX(i)}px`, '--my': `${HY(mid) - HY(i)}px` } as CSSProperties}>
        <circle cx={HX(i)} cy={HY(i) - 38} r={34} fill={color} stroke="#1a1a1a" strokeWidth={4} />
        <text x={HX(i)} y={HY(i) - 25} fontSize={36} fontWeight={700} textAnchor="middle" fill="#fff">{num(v)}</text>
      </g>
    );
  };
  const five = from + 5;
  const rule = (cls: string, digits: string, dir: string, v: number, to: number) => (
    <div className={'bkrule ' + cls}>
      <BookFill className={cls}><b>{digits}</b> {dir}</BookFill>
      <BookFill className={cls + 'x'}>{num(v)} أَقْرَبُ إِلَى {num(to)}</BookFill>
    </div>
  );
  return (
    <div className="bkhill">
      <p className="bkinst"><BookFill className="ones">نَنْظُرُ إِلَى رَقْمِ الْآحَادِ</BookFill></p>
      <svg viewBox="0 0 1480 420" role="img" aria-label={`تلة الأعداد من ${num(from)} إلى ${num(from + 10)}`}>
        <path d={`M${curve} L${HX(10)} 410 L${HX(0)} 410 Z`} fill="#e9f5dc" />
        <path className="lowside" d={`M${pts.filter((i) => i <= 4.5).map((i) => `${HX(i).toFixed(1)} ${HY(i).toFixed(1)}`).join(' L')} V410 H${HX(0)} Z`} fill="#ffdfc2" />
        <path className="highside" d={`M${pts.filter((i) => i >= 4.5).map((i) => `${HX(i).toFixed(1)} ${HY(i).toFixed(1)}`).join(' L')} V410 H${HX(4.5)} Z`} fill="#cfe3fb" />
        <path d={`M20 ${HBASE} H${HX(0)} L${curve} H1460`} fill="none" stroke="#4c9a2a" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
        {Array.from({ length: 11 }, (_, i) => {
          const end = i % 10 === 0;
          const v = from + i;
          const y = end ? HBASE + 66 : HY(i) + 52;
          return end ? (
            <g key={i}>
              <rect x={HX(i) - 52} y={y - 48} width={104} height={64} rx={12} fill="#fff" stroke="#1a1a1a" strokeWidth={4} />
              <text x={HX(i)} y={y} fontSize={50} fontWeight={700} textAnchor="middle" fill="#1a1a1a">{num(v)}</text>
            </g>
          ) : (
            <g key={i} fontSize={40} fontWeight={700} textAnchor="middle" fill="#1a1a1a">
              <text x={HX(i) - 11} y={y}>{num(Math.floor(v / 10))}</text>
              <text className="onesd" x={HX(i) + 13} y={y}>{num(v % 10)}</text>
            </g>
          );
        })}
        {ball(low, from, 'b1', '#d9660b')}
        {ball(high, from + 10, 'b2', '#1d57a6')}
        {ball(five, from + 10, 'b3', '#5a1f9e', 76)}
      </svg>
      <div className="bkrules">
        {rule('low', '١، ٢، ٣، ٤', 'تُقَرَّبُ إِلَى أَدْنَى', low, from)}
        {rule('high', '٥، ٦، ٧، ٨، ٩', 'تُقَرَّبُ إِلَى أَعْلَى', high, from + 10)}
      </div>
      <p className="bkinst five"><BookFill className="five">{num(five)} فِي الْوَسَطِ، وَنُقَرِّبُهَا دَائِمًا إِلَى أَعْلَى: {num(from + 10)}</BookFill></p>
    </div>
  );
}
