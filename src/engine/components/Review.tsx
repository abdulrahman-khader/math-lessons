import type { ReactNode } from 'react';
import { digits, num } from '../digits';
import { useEngine, useSlide } from '../context';
import type { HlKey, SectionKey, SlideDef } from '../types';
import { Big } from './ReviewPics';
import { BookFill, BookTab } from './BookPage';
import { Eq } from './Layout';
import { Ctrls, NextButton, Step, TimerButton } from './Steps';

/**
 * مراجعة الدروس بشكل صفحة الكتاب: لكل درس شريحة شرح (مثال يُحل خطوة خطوة ومعه رسمه)،
 * ثم شريحة «أتأكد» بسؤالين، والإجابة تظهر خضراء على سطرها. الصف الرابع يأخذ ألوان كتابه من CSS.
 */

/** نص فيه جمل عددية بين { }: كل جملة معزولة الاتجاه */
const rich = (s: string) => s.split(/(\{[^}]*\})/).map((x, i) => (x.startsWith('{') ? <Eq key={i}>{x.slice(1, -1)}</Eq> : x));

/** سطر من الكتاب، تفصل المسافات أجزاءه: [١٢] خانة على سطر، و(+) خانة في دائرة */
export function BookFact({ t }: { t: string }) {
  return (
    <div className="rvfact">
      {(t.match(/\[[^\]]*\]|\([^)]\)|\S+/g) ?? []).map((x, i) =>
        x.startsWith('[') ? (
          <span key={i} className="rvblank"><BookFill>{x.slice(1, -1)}</BookFill></span>
        ) : /^\(.\)$/.test(x) ? (
          <span key={i} className="rvcircle"><BookFill>{x[1]}</BookFill></span>
        ) : (
          <span key={i}>{x}</span>
        ),
      )}
    </div>
  );
}

/** «أحوّط الإجابة»: الخيارات، والصحيح تحيط به حلقة خضراء مع الخطوة */
export function BookPick({ options, ans }: { options: string[]; ans: string }) {
  if (!options.includes(ans)) throw new Error(`«${ans}» ليست من الخيارات`);
  return (
    <div className="rvpick">
      {options.map((o) => (
        <span key={o}>{o}{o === ans && <Step className="bv rvring"><span aria-label="الإجابة" /></Step>}</span>
      ))}
    </div>
  );
}

/** جدول بصفين كما في «أنشئ جدولًا»: [٩] خانة تمتلئ */
export function BookGrid({ rows }: { rows: string[][] }) {
  return (
    <table className="bktable rvtable">
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j}>{c}</th> : <td key={j}>{c.startsWith('[') ? <BookFill>{c.slice(1, -1)}</BookFill> : c}</td>))}</tr>
        ))}
      </tbody>
    </table>
  );
}

export interface ReviewQ {
  /** نص السؤال إن كان له نص */
  text?: string;
  /** رسم أو عملية رأسية */
  body?: ReactNode;
  /** سطور الحل: انظر BookFact */
  facts?: string[];
  pick?: { options: string[]; ans: string };
}

export interface ReviewStep {
  /** سطر الشرح، والجمل العددية بين { } */
  t: string;
  /** الرسم الذي يظهر مع الخطوة؛ والنص يُكتب كبيرًا (انظر Big). بلا رسم يبقى رسم الخطوة السابقة */
  pic?: ReactNode;
  /** إبراز جزء من الرسم */
  hl?: HlKey[];
}

export interface ReviewLesson {
  code: string;
  title: string;
  /** «فكرة الدرس» في العمود الجانبي، كما في الكتاب */
  idea: string;
  /** المثال الذي يُشرح: عددنا نحن لا عدد الكتاب */
  ex: string;
  /** الرسم قبل أول خطوة */
  pic: ReactNode;
  steps: ReviewStep[];
  /** التعليمة بجانب «أتأكد» */
  ask: string;
  /** رسم تحتاجه الأسئلة */
  qpic?: ReactNode;
  qs: [ReviewQ] | [ReviewQ, ReviewQ];
  notes?: string;
}

const Head = ({ l }: { l: ReviewLesson }) => (
  <div className="rvhead">
    <span className="rvcode">{l.code}</span>
    <h2>{l.title}</h2>
  </div>
);

const show = (p: ReactNode) => (typeof p === 'string' ? <Big t={p} /> : p);

/** شريحة الشرح: مثال واحد يُحل خطوة خطوة، والرسم يتغير مع كل خطوة */
function ExplainPage({ l }: { l: ReviewLesson }) {
  const { shownCount } = useSlide();
  const pics = [l.pic, ...l.steps.map((s) => s.pic)];
  const now = pics.reduce<number>((k, p, i) => (p !== undefined && i <= shownCount ? i : k), 0);
  return (
    <>
      <Head l={l} />
      <div className="bkready rvex">
        <aside>
          <b className="r">فِكْرَةُ الدَّرْسِ</b>
          <span>{l.idea}</span>
        </aside>
        <div className="bkbody">
          <p className="rvextitle"><b>مِثَالٌ</b><span>{rich(l.ex)}</span></p>
          <div className="rvexmain">
            <ol>
              {l.steps.map((s, i) => (
                <li key={i}><Step className="bv" hl={s.hl}><b>{num(i + 1)}</b><span>{rich(s.t)}</span></Step></li>
              ))}
            </ol>
            <div className="rvframes">
              {pics.map((p, i) => p !== undefined && <div key={i} className={i === now ? 'on' : ''} aria-hidden={i !== now}>{show(p)}</div>)}
            </div>
          </div>
        </div>
      </div>
      <Ctrls><NextButton /></Ctrls>
    </>
  );
}

function AskPage({ l, tab }: { l: ReviewLesson; tab?: string }) {
  return (
    <>
      <Head l={l} />
      <div className="rvask">
        <BookTab kind="check" page="" label={tab} />
        <p className="bkinst">{l.ask}</p>
      </div>
      {l.qpic && <div className="rvqpic">{l.qpic}</div>}
      <div className={'rvqs n' + l.qs.length}>
        {l.qs.map((q, i) => (
          <div key={i} className="rvq">
            <span className="bknum">{num(i + 1)}</span>
            <div className="rvqb">
              {q.text && <p>{rich(q.text)}</p>}
              {q.body}
              {q.pick && <BookPick {...q.pick} />}
              {q.facts?.map((t) => <BookFact key={t} t={t} />)}
            </div>
          </div>
        ))}
      </div>
      <Ctrls>
        <NextButton />
        <TimerButton sec={90} />
      </Ctrls>
    </>
  );
}

const ORDINAL = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];

/** صفحة الفصل: رقمه في الدائرة الحمراء واسمه، ودروسه كما في فهرس الكتاب؛ الضغط على درس يفتح شريحته */
function ChapterPage({ n, name, lessons, at }: { n: number; name: string; lessons: ReviewLesson[]; at: number }) {
  const { goto } = useEngine();
  return (
    <div className="rvch">
      <header>
        <span className="rvchn"><small>الْفَصْلُ</small>{num(n)}</span>
        <h2>{name}</h2>
      </header>
      <ol>
        {lessons.map((l, i) => (
          <li key={l.code}>
            <button onClick={() => goto(at + 2 * i)}><b>{l.code}</b><span>{l.title}</span></button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** tab: اسم وسم الأسئلة إن اختلف في كتاب الصف. شرائح المراجعة كلها بالترتيب: صفحة لكل فصل، ثم شريحتان لكل درس فيه: الشرح والأسئلة */
export function reviewSlides(chapters: { sec: SectionKey; name: string; lessons: ReviewLesson[] }[], tab?: string): SlideDef[] {
  const out: SlideDef[] = [];
  chapters.forEach((c, k) => {
    // الشريحة ٠ هي الصفحة الرئيسية، فأول درس في الفصل بعد صفحته مباشرة
    const at = out.length + 2;
    out.push({
      sec: c.sec, min: 1,
      notes: `دروس الفصل ${ORDINAL[k]}. اسأل الطلاب: ماذا تتذكرون من كل درس؟ والضغط على اسم الدرس يفتح شريحته.`,
      content: <ChapterPage n={k + 1} name={c.name} lessons={c.lessons} at={at} />,
    });
    for (const l of c.lessons)
      out.push(
        { sec: c.sec, min: 2, notes: l.notes ?? 'اقرأ المثال، واسأل عن كل خطوة قبل أن تكشفها؛ الرسم يتغير معها.', content: <ExplainPage l={l} /> },
        { sec: c.sec, min: 3, notes: 'يحل الطلاب بالقلم على السبورة، ثم اكشف الإجابة.', content: <AskPage l={l} tab={tab} /> },
      );
  });
  return out;
}

/** ملخص الفصول كلها في صفحة واحدة */
export function ReviewSummary({ items }: { items: { name: string; lines: string[] }[] }) {
  return (
    <div className="rvsum">
      {items.map((c, i) => (
        <section key={c.name}>
          <h3><span>{digits(i + 1)}</span>{c.name}</h3>
          {c.lines.map((l) => <p key={l}>{rich(l)}</p>)}
        </section>
      ))}
    </div>
  );
}
