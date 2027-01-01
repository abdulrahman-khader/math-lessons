import type { ReactNode } from 'react';
import { num } from '../digits';
import type { HlKey } from '../types';
import { BookFill } from './BookPage';
import { Kid } from './Cartoon';
import { BookNum, useQnum } from './Homework';
import { Ctrls, NextButton, Step, TimerButton } from './Steps';

/*
 * صفحة كتاب الصف الرابع مكبّرة (meta.look: 'book'): اللافتة، وبطاقة الفكرة، والأشرطة، وورقة «الطريقة» المسطّرة، والأسئلة بأرقامها الحمراء على أبيض.
 * المكان الفارغ للكتابة بقلم السبورة، والإجابة تظهر خضراء في مكانها.
 */

const BARS = {
  ready: 'اسْتَعِدَّ',
  example: 'مِثَالٌ',
  life: 'مِثَالٌ مِنْ وَاقِعِ الحَيَاةِ',
  activity: 'نَشَاطٌ',
  think: 'فَكِّرْ:',
  check: 'تَأَكَّدْ',
  practice: 'تَدَرَّبْ وَحُلَّ المَسَائِلَ',
  real: 'مَسْأَلَةٌ مِنْ وَاقِعِ الحَيَاةِ',
  hot: 'مسائلُ مهاراتِ التفكيرِ العُليا',
  test: 'تدريبٌ على اختبارٍ',
  review: 'مراجعةٌ تراكميَّةٌ',
};
type Bar = keyof typeof BARS;

/** شريط القسم كما في الكتاب، وبعده عنوان المثال الأحمر ورقم الصفحة */
export function B4Bar({ kind, page, title }: { kind: Bar; page: string; title?: ReactNode }) {
  return (
    <div className={'b4bar ' + kind}>
      <h2><span>{BARS[kind]}</span></h2>
      {title && <b>{title}</b>}
      <span className="bkpage">{page}</span>
    </div>
  );
}

/** أول صفحة الدرس: اللافتة برقمه وعنوانه، وبطاقة «فكرة الدرس» المعلّقة ومفرداتها، و«استعد» وصورته. explore: صفحة الاستكشاف، بلافتة زرقاء وبلا «استعد» */
export function B4Open({ code, explore, plan, title, idea, words, page, pic, children, after }: { code: string; explore?: boolean; /** درس «خطة حل المسألة»: لافتة خضراء وبلا «استعد» */ plan?: boolean; title: ReactNode; idea: ReactNode; words?: string[]; page: string; pic: ReactNode; children: ReactNode; after?: ReactNode }) {
  return (
    <div className="b4open">
      <div className={'b4title' + (explore ? ' explore' : plan ? ' plan' : '')}>
        <b>{explore ? 'اسْتِكْشَافٌ' : code}</b>
        <h2>{explore && <small>نَشَاطٌ للدَّرسِ ({code})</small>}{title}</h2>
      </div>
      <div className="b4openrow">
        <aside>
          <b>فِكْرَةُ الدَّرْسِ</b><span>{idea}</span>
          {words && <><b className="g">الْمُفْرَدَاتُ</b>{words.map((w) => <mark key={w}>{w}</mark>)}</>}
        </aside>
        <div>
          {explore || plan ? <span className="bkpage">{page}</span> : <B4Bar kind="ready" page={page} />}
          <div className="b4ready"><p>{children}</p><div className="b4pic">{pic}</div></div>
          {after && <p className="b4after">{after}</p>}
        </div>
      </div>
    </div>
  );
}

/** شرح يمينًا ورسم يسارًا يتغير مع خطواته */
export const B4Split = ({ side, children }: { side: ReactNode; children: ReactNode }) => <div className="b4split"><div>{children}</div><div className="b4fig2">{side}</div></div>;

/** سطر في الحل: نص وحده، أو نص ومعه ما يتحرك في الرسم */
export type B4Line = ReactNode | { t: ReactNode; hl: HlKey[] };
const isHl = (l: B4Line): l is { t: ReactNode; hl: HlKey[] } => typeof l === 'object' && l !== null && 'hl' in l;
export const B4Ln = ({ l }: { l: B4Line }) => (isHl(l) ? <BookFill hl={l.hl}>{l.t}</BookFill> : <BookFill>{l}</BookFill>);

/** خطوات المثال كما في الكتاب: «الخُطوةُ ١:» وعنوانها، ثم ملاحظاتها الزرقاء واحدة واحدة */
export function B4Steps({ steps }: { steps: { title: B4Line; notes?: B4Line[] }[] }) {
  return (
    <ol className="b4steps">
      {steps.map((s, i) => (
        <li key={i}>
          <b>الخُطوةُ {num(i + 1)}:</b>
          <div>
            <p><B4Ln l={s.title} /></p>
            {s.notes && <div>{s.notes.map((n, j) => <B4Ln key={j} l={n} />)}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** عدد تتلوّن أصفاره المضافة كما في أمثلة الكتاب */
const Z = ({ v, z }: { v: number; z: number }) => <span>{num(v)}{z > 0 && <i>{'٠'.repeat(z)}</i>}</span>;
/** جملة ضرب (d × q) أو قسمة (d·q ÷ d) بعد إضافة z أصفار */
export function B4Eq({ d, q, z, times }: { d: number; q: number; z: number; times?: boolean }) {
  return (
    <span className={'b4eq' + (times ? ' times' : '')}>
      {times ? <><Z v={d} z={0} /><span>×</span><Z v={q} z={z} /></> : <><Z v={d * q} z={z} /><span>÷</span><Z v={d} z={0} /></>}
      <span>=</span>
      <Z v={times ? d * q : q} z={z} />
    </span>
  );
}

/** ورقة «الطريقة» المسطّرة */
export function B4Note({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="b4note">
      <h3><b>الطَّريقةُ ({num(n)}):</b> {title}</h3>
      {children}
    </section>
  );
}

/** الطريقة ١: كل جملة ضرب، ثم سهم، ثم جملة القسمة منها */
export function B4ByTimes({ d, q, upto }: { d: number; q: number; upto: number }) {
  return (
    <B4Note n={1} title="استعمِلْ نمطَ الضَّربِ">
      {Array.from({ length: upto + 1 }, (_, z) => (
        <div key={z} className="b4pair">
          <BookFill><B4Eq d={d} q={q} z={z} times /></BookFill>
          <svg viewBox="0 0 130 30" aria-hidden="true"><path d="M128 15 H20" stroke="#1d57a6" strokeWidth={4} /><path d="M2 15 L26 4 V26 Z" fill="#1d57a6" /></svg>
          <BookFill><B4Eq d={d} q={q} z={z} /></BookFill>
        </div>
      ))}
    </B4Note>
  );
}

/** الطريقة ٢: الحقيقة الأساسية، ثم صفر في كل سطر */
export function B4ByFact({ d, q, upto }: { d: number; q: number; upto: number }) {
  return (
    <B4Note n={2} title="استعمِلْ حقائقَ القسمةِ الأساسيَّةَ">
      <p>الحقيقةُ الأساسيَّةُ لـ <span className="b4in">{num(d * q * 10 ** upto)} ÷ {num(d)}</span> هي <span className="b4in">{num(d * q)} ÷ {num(d)}</span></p>
      {Array.from({ length: upto + 1 }, (_, z) => (
        <div key={z} className="b4pair one">
          <BookFill><B4Eq d={d} q={q} z={z} /></BookFill>
          {z === 0 && <em>حقيقةُ قسمةٍ أساسيَّةٌ</em>}
        </div>
      ))}
    </B4Note>
  );
}

/** خاتمة المثال: سطر «إذن» ثم «تحقق» بالأحمر */
export function B4Check({ so, check }: { so: ReactNode; check?: ReactNode }) {
  return (
    <div className="b4so">
      <p><BookFill>{so}</BookFill></p>
      {check && <p><b>تَحَقَّقْ:</b> <BookFill>{check}</BookFill></p>}
    </div>
  );
}

/** المثال: خط أصفر على جانبه كما في الكتاب، وقد تكون بجانبه ورقة «تذكّر» */
export const B4Example = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => {
  const body = <div className="b4ex">{children}</div>;
  return aside ? <div className="b4side">{body}{aside}</div> : body;
};

/** ورقة «تذكّر» الصفراء */
export const B4Remember = ({ children }: { children: ReactNode }) => <aside className="b4rem"><b>تَذَكَّرْ</b><span>{children}</span></aside>;

/** التحقق بالضرب ثم جمع الباقي، عموديًّا كما في ورقة «تذكّر» */
export const B4Sum = ({ q, d, r }: { q: number; d: number; r: number }) => (
  <div className="b4sum"><span>{num(q)}</span><span>× {num(d)}</span><i /><span>{num(q * d)}</span><span>+ {num(r)}</span><i /><span>{num(q * d + r)}</span></div>
);

/** رسم بجانب السؤال، بعرض ثابت */
export const B4Side = ({ children }: { children: ReactNode }) => <div className="b4fig2">{children}</div>;

/** رسم وتحته مكان الإجابة */
export const B4Under = ({ pic, children }: { pic: ReactNode; children: ReactNode }) => <div>{pic}<div className="b4under"><BookFill>{children}</BookFill></div></div>;

/** تعليمة الأسئلة، ومعها «واجب» إن كانت للبيت */
export const B4Inst = ({ home, children }: { home?: boolean; children: ReactNode }) => <p className="bkinst b4inst">{children}{home && <mark>واجب: نحلُّها في البيت</mark>}</p>;

/** أسئلة الصفحة في أعمدة بلا بطاقات: رقم أحمر وتحته مكان الحل */
export function B4Row({ items, time }: { items: { n: number; body: ReactNode }[]; time?: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className={'b4row n' + items.length}>
        {items.map((q) => <div key={q.n} className="b4item" data-qnum={q0(q.n)}><BookNum n={q.n} /><div>{q.body}</div></div>)}
      </div>
      <Ctrls><NextButton />{time && <TimerButton sec={time} />}</Ctrls>
    </>
  );
}

/** سطر قسمة ناتجه في المربع الرمادي كما في الكتاب؛ بلا box يُكتب الناتج بعد «=» */
export const B4Div = ({ a, d, box }: { a: number; d: number; box?: boolean }) => (
  <div className="b4eq"><span>{num(a)}</span><span>÷</span><span>{num(d)}</span><span>=</span><span className={box ? 'b4box' : 'b4blank'}><BookFill>{num(a / d)}</BookFill></span></div>
);
/** نمط من أربعة أسطر: الحقيقة ثم صفر في كل سطر */
export const B4Pattern = ({ a, d }: { a: number; d: number }) => <div className="b4pattern">{[1, 10, 100, 1000].map((x) => <B4Div key={x} a={a * x} d={d} box />)}</div>;

/** سؤال بنص: الرقم الأحمر ثم وسمه ثم النص، وتحته بياض للحل تظهر فيه الأسطر، والصورة يسارًا */
export function B4Text({ n, tag, intro, question, lines, side, below, time }: { /** رسم تحت السؤال وقبل الحل */ below?: ReactNode; n: number; tag?: 'talk' | 'write'; intro?: ReactNode; question: ReactNode; lines: B4Line[]; side?: ReactNode; time?: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className="bktext b4text">
        <div className="bkmain">
          {intro && <p className="b4intro">{intro}</p>}
          <div className="bkask" data-qnum={q0(n)}>
            <BookNum n={n} />
            {tag === 'talk' && <span className="bktalk">تَحَدَّثْ</span>}
            {tag === 'write' && <span className="b4write">اُكْتُبْ</span>}
            <p>{question}</p>
          </div>
          {below}
          <div className="b4lines">{lines.map((l, i) => <div key={i}><B4Ln l={l} /></div>)}</div>
        </div>
        {side}
      </div>
      <Ctrls><NextButton />{time && <TimerButton sec={time} />}</Ctrls>
    </>
  );
}

/** أسئلة الاختيار: سؤالان بينهما خط، والحل حلقة حول الاختيار */
export function B4Test({ items, time }: { items: { n: number; q: ReactNode; options: [ReactNode, ReactNode, ReactNode, ReactNode]; answer: number }[]; time: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className="b4test">
        {items.map((it) => (
          <div key={it.n} className="b4item" data-qnum={q0(it.n)}>
            <BookNum n={it.n} />
            <div>
              <p>{it.q}</p>
              <ol>{it.options.map((o, i) => <li key={i}><b>{['أ', 'ب', 'جـ', 'د'][i]})</b> {o}{i === it.answer && <Step className="bv b4ring"><span className="sr">{o}</span></Step>}</li>)}</ol>
            </div>
          </div>
        ))}
      </div>
      <Ctrls><NextButton /><TimerButton sec={time} /></Ctrls>
    </>
  );
}

/* ---------- صور الصفحات ---------- */

/** بوابة حديقة الألعاب: خمسة مداخل */
export function B4Gate() {
  const gate = (x: number, w: number, h: number) => (
    <g key={x}>
      <rect x={x - w / 2} y={300 - h} width={w} height={h} fill="#f0a02c" stroke="#b96a12" strokeWidth={3} />
      <path d={`M${x - w * 0.24} 300 V${300 - h * 0.45} a${w * 0.24} ${w * 0.24} 0 0 1 ${w * 0.48} 0 V300Z`} fill="#8a4b14" />
      <path d={`M${x - w * 0.62} ${300 - h} L${x} ${300 - h - w * 0.62} L${x + w * 0.62} ${300 - h}Z`} fill="#fff3d6" stroke="#c8291e" strokeWidth={3} />
      {[-0.4, 0, 0.4].map((k) => <path key={k} d={`M${x} ${300 - h - w * 0.62} L${x + (k - 0.1) * w} ${300 - h} H${x + (k + 0.1) * w}Z`} fill="#d8352a" />)}
    </g>
  );
  return (
    <svg viewBox="0 0 640 350" role="img" aria-label="بوابة حديقة ألعاب لها خمسة مداخل">
      <rect width={640} height={300} fill="#8fc9f0" />
      <path d="M0 300 H640 V350 H0Z" fill="#cfd4da" />
      <circle cx={470} cy={120} r={84} fill="none" stroke="#3c78b8" strokeWidth={7} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M470 120 V36" stroke="#3c78b8" strokeWidth={4} transform={`rotate(${i * 45} 470 120)`} />)}
      <path d="M40 300 C90 20 210 20 260 300" fill="none" stroke="#d8352a" strokeWidth={9} />
      <rect x={60} y={236} width={520} height={64} fill="#e58f1f" />
      {gate(80, 92, 130)}{gate(200, 84, 100)}{gate(320, 116, 120)}{gate(440, 84, 100)}{gate(560, 92, 130)}
    </svg>
  );
}

type Rows = [string, string][];
/** خيمة «تكلفة نزهة برية» وعليها الأسعار */
export function B4Tent({ title, rows }: { title: string; rows: Rows }) {
  return (
    <figure className="b4fig tent">
      <figcaption>{title}</figcaption>
      <svg viewBox="0 0 620 330" aria-hidden="true">
        <path d="M84 76 L190 14 H430 L536 76 L606 322 H14Z" fill="#8a5418" stroke="#5d3609" strokeWidth={5} strokeLinejoin="round" />
        <path d="M84 76 H536 L546 104 H74Z" fill="#a86a24" />
        <path d="M88 104 V322 M532 104 V322" stroke="#c98a3c" strokeWidth={8} />
      </svg>
      <ul>{rows.map(([a, b]) => <li key={a}><span>{a}</span><i /><b>{b}</b></li>)}</ul>
    </figure>
  );
}
/** لوحة «هجرة الحيوانات» */
export function B4Poster({ title, head, rows }: { title: string; head: [string, string]; rows: Rows }) {
  return (
    <figure className="b4fig poster">
      <figcaption>{title}</figcaption>
      <svg viewBox="0 0 620 380" aria-hidden="true">
        <rect width={620} height={380} fill="#a9d8f5" />
        <path d="M0 110 L90 40 L170 96 L270 24 L380 100 L470 36 L620 110 V150 H0Z" fill="#f3f8fc" />
        <path d="M0 104 Q150 70 310 108 T620 96 V380 H0Z" fill="#6f4a23" />
        <path d="M0 138 Q200 118 620 142 V380 H0Z" fill="#3f6b2c" />
      </svg>
      <ul><li className="hd"><span>{head[0]}</span><i /><b>{head[1]}</b></li>{rows.map(([a, b]) => <li key={a}><span>{a}</span><i /><b>{b}</b></li>)}</ul>
    </figure>
  );
}

/** مقاعد الحافلة: كل مقعد لشخصين */
export function B4Bus() {
  const seat = (x: number, y: number, k: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${k})`}>
      {[0, 74].map((dx) => (
        <g key={dx} transform={`translate(${dx} 0)`}>
          <rect width={68} height={92} rx={18} fill="#8d99a8" stroke="#5d6876" strokeWidth={4} />
          <rect x={10} y={12} width={48} height={52} rx={10} fill="#3f5f8f" />
          <rect x={-2} y={84} width={72} height={26} rx={10} fill="#3f5f8f" stroke="#2c456b" strokeWidth={4} />
        </g>
      ))}
      <path d="M20 112 V150 M122 112 V150" stroke="#5d6876" strokeWidth={9} />
    </g>
  );
  return (
    <svg viewBox="0 0 640 350" role="img" aria-label="مقاعد حافلة، كل مقعد لشخصين">
      <rect width={640} height={350} rx={26} fill="#e9eef3" />
      <path d="M0 270 H640 V324 Q640 350 614 350 H26 Q0 350 0 324Z" fill="#b9c2cc" />
      {[26, 234, 442].map((x) => <rect key={x} x={x} y={24} width={172} height={104} rx={14} fill="#a9d8f5" stroke="#8d99a8" strokeWidth={5} />)}
      <path d="M0 146 H640 M216 0 V270 M424 0 V270" stroke="#f5b81c" strokeWidth={9} />
      {seat(38, 166, 1)}{seat(246, 166, 1)}{seat(454, 166, 1)}
    </svg>
  );
}

/** حشرة السؤال */
export function B4Bug() {
  return (
    <svg className="b4bug" viewBox="0 0 520 300" role="img" aria-label="جرادة">
      <path d="M130 150 L96 60 M142 146 L150 50" stroke="#5b4317" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M250 190 L330 56 L400 246 L432 246 M180 200 L150 262 L124 266 M220 206 L214 268 L190 274" stroke="#7a5a1e" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M170 170 Q320 130 480 186 Q330 232 176 208Z" fill="#a98332" stroke="#5b4317" strokeWidth={4} />
      <path d="M190 158 Q330 112 500 168 Q350 186 200 186Z" fill="#8a7a4a" stroke="#5b4317" strokeWidth={4} />
      <ellipse cx={188} cy={178} rx={50} ry={36} fill="#c79a3c" stroke="#5b4317" strokeWidth={4} />
      <ellipse cx={134} cy={176} rx={34} ry={38} fill="#d3a848" stroke="#5b4317" strokeWidth={4} />
      <circle cx={124} cy={164} r={10} fill="#1a1a1a" />
    </svg>
  );
}

/** ولدان يقول كل منهما ناتجه في فقاعة، كما في «اكتشف الخطأ» */
export function B4Says({ a, d, q, says }: { a: number; d: number; q: number; says: [{ name: string; rest?: number }, { name: string; rest?: number }] }) {
  const T = ({ x, y, size = 40, fill = '#0b1226', children }: { x: number; y: number; size?: number; fill?: string; children: ReactNode }) => <text x={x} y={y} fontSize={size} fontWeight={700} textAnchor="middle" direction="rtl" fill={fill}>{children}</text>;
  const bubble = (cx: number, who: { name: string; rest?: number }, tail: string) => (
    <g>
      <path d={tail} fill="#fff" stroke="#1e8a4c" strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={cx} cy={118} rx={200} ry={108} fill="#fff" stroke="#1e8a4c" strokeWidth={5} />
      <T x={cx} y={56}>{who.name}</T>
      <g transform={`translate(${cx + (who.rest ? 70 : 20)} 0)`}>
        <T x={28} y={110} size={44}>{num(q)}</T>
        <path d="M-72 190 H-18 V122 H72" fill="none" stroke="#0b1226" strokeWidth={4} />
        <T x={28} y={172} size={44}>{num(a)}</T>
        <T x={-46} y={172} size={44}>{num(d)}</T>
      </g>
      {who.rest && <T x={cx - 90} y={172} size={34}>{`والباقي ${num(who.rest)}`}</T>}
    </g>
  );
  return (
    <svg className="b4says" viewBox="0 0 1180 360" role="img" aria-label={`${says[0].name} وناتجه ${num(q)}، و${says[1].name} وناتجه ${num(q)}${says[1].rest ? ` والباقي ${num(says[1].rest)}` : ''}`}>
      {bubble(800, says[0], 'M940 180 L1030 226 L976 140Z')}
      {bubble(380, says[1], 'M240 180 L150 226 L204 140Z')}
      <Kid x={1098} y={150} boy look={-1} s={0.86} />
      <Kid x={82} y={150} boy alt look={1} s={0.86} />
    </svg>
  );
}
