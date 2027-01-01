import { type ReactNode } from 'react';
import { useSlide } from '../context';
import { num } from '../digits';
import type { HlKey } from '../types';
import { BookFill } from './BookPage';
import { BookNum } from './Homework';

/* شرائح كتاب المهارات الحياتية والأسرية بشكل صفحته: لافتة الدرس، وعناوين خضراء، ونشاط برتقالي، وتطبيقات زرقاء.
   الصور مرسومة أو رموز؛ صور الكتاب لا تُنقل. */

const Page = ({ children }: { children: ReactNode }) => <span className="lspage">{children}</span>;

/** لافتة الدرس وبطاقة المفاهيم وتعريفها كأول صفحة في الكتاب */
export function LsOpen({ title, unit, words, cap, def, page, children }: { title: string; unit: string; words: string[]; cap: string; def: string; page: string; children: ReactNode }) {
  return (
    <div className="lsopen">
      <div className="lstitle"><b>{unit}</b><h2>{title}</h2><Page>{page}</Page></div>
      <div className="lsrow">
        <aside>
          <div><b>المفاهيمُ الرَّئيسةُ</b><ul>{words.map((w) => <li key={w}>{w}</li>)}</ul></div>
          <p><b>{cap}</b> {def}</p>
        </aside>
        <div className="lsmain">{children}</div>
      </div>
    </div>
  );
}

/** عنوان فقرة في الكتاب: مربع وشريط فاتح */
export const LsHead = ({ page, children }: { page: string; children: ReactNode }) => <div className="lshead"><h2>{children}</h2><Page>{page}</Page></div>;

/** «نشاط (١)» أو سؤال من «تطبيقات عامة» */
export function LsAct({ n, app, page, q, children }: { n: number; app?: boolean; page: string; q: ReactNode; children: ReactNode }) {
  return (
    <div className={'lsact' + (app ? ' app' : '')} data-qnum={n}>
      <div className="lstab">{app ? <h2>تطبيقاتٌ عامَّةٌ</h2> : <h2>نشاط ({num(n)})</h2>}<Page>{page}</Page></div>
      <div className="lsbox">
        <div className="lsq">{app && <BookNum n={n} />}<p>{q}</p></div>
        {children}
      </div>
    </div>
  );
}

/** مكان الكتابة: سطور منقّطة تظهر فيها إجابة مقترحة سطرًا سطرًا. words: كلمات تُلوّن حروفها في LsLetters */
export const LsWrite = ({ cap, lines = [], words, after }: { cap?: string; lines?: ReactNode[]; words?: string[]; after?: ReactNode }) => (
  <div className="lswrite">{cap && <b>{cap}</b>}{words && <LsWords words={words} />}{lines.map((l, i) => <p key={i}><BookFill>{l}</BookFill></p>)}{after}</div>
);

/** صور كبيرة وتحت كل منها مكان الإجابة */
export const LsShow = ({ items }: { items: { pic: ReactNode; t: string }[] }) => (
  <div className="lsshow">{items.map((x) => <div key={x.t}><span className="lspic big">{x.pic}</span><BookFill>{x.t}</BookFill></div>)}</div>
);

/** قائمة الكتاب: كل ضغطة تُظهر بندًا، ومعه صورته إن وُجدت */
export const LsList = ({ items, numbered }: { items: { t: ReactNode; pic?: ReactNode }[]; numbered?: boolean }) => (
  <ol className={'lslist' + (items.some((x) => x.pic) ? ' pics' : '')}>
    {items.map((x, i) => <li key={i}>{numbered ? <i>{num(i + 1)}</i> : <i className="dot" />}<BookFill className="ink"><span>{x.t}</span>{x.pic && <span className="lspic">{x.pic}</span>}</BookFill></li>)}
  </ol>
);

/** رسالة أو حوار في إطار ملوّن */
export const LsNote = ({ cap, tone = 'green', pic, children }: { cap?: string; tone?: 'green' | 'peach' | 'red' | 'lime'; pic?: ReactNode; children: ReactNode }) => (
  <div className={'lsnote ' + tone}>{cap && <b>{cap}</b>}<div>{children}</div>{pic && <span className="lspic">{pic}</span>}</div>
);

/** صور نضع ✓ تحت المناسب منها ونكتب اسمه */
export const LsPick = ({ items }: { items: { pic: ReactNode; name: string; ok: boolean }[] }) => (
  <div className="lspick">
    {items.map((x) => <div key={x.name}><span className="lspic">{x.pic}</span><BookFill className={x.ok ? '' : 'no'}>{x.ok ? '✓' : '✗'} {x.name}</BookFill></div>)}
  </div>
);

/** دائرتا المقارنة وما بينهما */
export const LsVenn = ({ caps, sets }: { caps: [string, string, string]; sets: [string[], string[], string[]] }) => (
  <div className="lsvenn">{caps.map((c, k) => <div key={c}><b>{c}</b>{sets[k].map((t) => <p key={t}><BookFill>{t}</BookFill></p>)}</div>)}</div>
);

/** ✓ أو ✗ أمام العبارة، وتصحيح الخطأ تحتها */
export const LsTrue = ({ items }: { items: { t: string; ok: boolean; fix?: string }[] }) => (
  <ol className="lstrue">
    {items.map((x, i) => <li key={x.t}><i>{['أ', 'ب', 'ج', 'د', 'هـ'][i]}</i><div><p>{x.t}</p>{x.fix && <BookFill>{x.fix}</BookFill>}</div><span className="lsq1"><BookFill className={x.ok ? '' : 'no'}>{x.ok ? '✓' : '✗'}</BookFill></span></li>)}
  </ol>
);

/** رقم الخطوة أمام كل جملة */
export const LsOrder = ({ items }: { items: [string, number][] }) => (
  <ol className="lstrue">{items.map(([t, n]) => <li key={t}><i className="dot" /><div><p>{t}</p></div><span className="lsq1"><BookFill>{num(n)}</BookFill></span></li>)}</ol>
);

/** وصل العبارات: كل ضغطة ترسم خطًّا. to[i] موضع ما يناسب العبارة i */
export function LsMatch({ a, b, to }: { a: string[]; b: string[]; to: number[] }) {
  const { activeHl } = useSlide();
  const y = (i: number) => 55 + i * 126;
  return (
    <>
      <div className="lsmatch">
        <div>{a.map((t) => <span key={t}>{t}</span>)}</div>
        <svg viewBox="0 0 260 362" aria-hidden="true">{to.map((j, i) => activeHl.has(`m${i}`) && <path key={i} d={`M252 ${y(i)} L8 ${y(j)}`} />)}</svg>
        <div>{b.map((t) => <span key={t}>{t}</span>)}</div>
      </div>
      <div className="lskeys">{to.map((_, i) => <BookFill key={i} hl={[`m${i}` as HlKey]}>{a[i]} {b[to[i]]}</BookFill>)}</div>
    </>
  );
}

/** شبكة حروف تتلوّن كلماتها واحدة بعد أخرى. open: الحروف ظاهرة من البداية (رسالة مخفية)، وإلا تُكتب مع كلمتها */
export function LsLetters({ cols, rows, words, open, shade = [], marks = [], pics = [], size = 58 }: { cols: number; rows: number; words: [string, [number, number][], string?][]; open?: boolean; shade?: [number, number][]; marks?: [number, number][]; pics?: [number, number, string][]; size?: number }) {
  const { activeHl } = useSlide();
  const cells = new Map<string, { ch: string; on: boolean }>();
  words.forEach(([w, at, letters], i) =>
    at.forEach(([c, r], k) => {
      const on = activeHl.has(`m${i}`);
      // خانة مشتركة بين كلمتين تأخذ حرف آخر كلمة ظهرت
      if (on || !cells.has(`${c},${r}`)) cells.set(`${c},${r}`, { ch: (letters ?? w)[k], on });
    }),
  );
  const dark = new Set(shade.map(String));
  return (
    <svg className="lsletters" viewBox={`0 0 ${cols * size} ${rows * size}`} style={{ inlineSize: cols * size }} role="img" aria-label="شبكة حروف">
      {[...cells].map(([k, { ch, on }]) => {
        const [c, r] = k.split(',').map(Number);
        return (
          <g key={k} transform={`translate(${c * size} ${r * size})`}>
            <rect x={2} y={2} width={size - 4} height={size - 4} rx={9} className={(dark.has(k) ? 'dark ' : '') + (on ? 'on' : '')} />
            {(open || on) && <text x={size / 2} y={size * 0.68} textAnchor="middle" fontSize={size * 0.58}>{ch}</text>}
          </g>
        );
      })}
      {marks.map(([c, r]) => <g key={`m${c},${r}`} transform={`translate(${c * size} ${r * size})`}><rect x={2} y={2} width={size - 4} height={size - 4} rx={9} className="mk" /><Crescent x={size / 2} y={size / 2} r={size * 0.24} /></g>)}
      {pics.map(([c, r, p]) => <text key={p} x={(c + 0.5) * size} y={(r + 0.74) * size} textAnchor="middle" fontSize={size * 0.72}>{p}</text>)}
    </svg>
  );
}
/** الكلمات التي تُظهر حروفها في الشبكة */
const LsWords = ({ words }: { words: string[] }) => <div className="lswords">{words.map((w, i) => <BookFill key={w + i} hl={[`m${i}` as HlKey]}>{w}</BookFill>)}</div>;

/** كلمات نختار منها لملء الفراغ */
export const LsBank = ({ words }: { words: string[] }) => <div className="lsbank">{words.map((w) => <span key={w}>{w}</span>)}</div>;
/** صناديق إسعاف فارغة تُكتب فيها الكلمات */
export const LsKits = ({ words }: { words: string[] }) => <div className="lskits">{words.map((w) => <div key={w}><span className="lspic"><AidKit /></span><div><BookFill>{w}</BookFill></div></div>)}</div>;
export const LsSay = ({ children }: { children: ReactNode }) => <p className="lssay">{children}</p>;
export const LsCols = ({ children }: { children: ReactNode }) => <div className="lscols">{children}</div>;
export const LsPic = ({ children }: { children: ReactNode }) => <span className="lspic big">{children}</span>;

/* ---------- الرسوم ---------- */

const Crescent = ({ x, y, r }: { x: number; y: number; r: number }) => <path transform={`translate(${x} ${y}) scale(${r / 20})`} d="M9 -17 A20 20 0 1 0 9 17 A15 15 0 1 1 9 -17Z" fill="#c8202f" />;
const Svg = ({ label, children, w = 200 }: { label: string; children: ReactNode; w?: number }) => <svg viewBox={`0 0 ${w} 160`} role="img" aria-label={label}>{children}</svg>;
const SKIN = '#f2c9a1';
const edge = { stroke: '#5b6573', strokeWidth: 4, strokeLinejoin: 'round' as const };

export const Emoji = ({ children, label }: { children: string; label: string }) => <Svg label={label}><text x={100} y={122} textAnchor="middle" fontSize={118}>{children}</text></Svg>;
export const AidKit = () => <Svg label="صندوق الإسعافات الأولية"><path d="M78 34 V18 H122 V34" fill="none" stroke="#5b6573" strokeWidth={9} /><rect x={16} y={34} width={168} height={114} rx={16} fill="#f4f6f8" {...edge} /><path d="M16 66 H184" stroke="#c3cad3" strokeWidth={4} /><Crescent x={100} y={104} r={27} /></Svg>;
export const Wipes = () => <Svg label="مسحات معقمة">{[[30, 30, -12], [74, 40, 8]].map(([x, y, a]) => <g key={x} transform={`rotate(${a} 100 80) translate(${x} ${y})`}><rect width={92} height={80} rx={5} fill="#dcecfb" {...edge} /><path d="M12 22 H80 M12 38 H66" stroke="#3f7fc4" strokeWidth={6} /><rect x={12} y={52} width={34} height={14} fill="#3f7fc4" /></g>)}</Svg>;
export const Cotton = () => <Svg label="قطن"><path d="M44 52 Q40 20 74 26 Q100 4 126 26 Q160 20 156 54 Q182 78 156 104 Q158 138 124 132 Q100 154 76 132 Q42 138 44 104 Q18 78 44 52Z" fill="#fff" {...edge} /><path d="M70 62 Q84 48 98 62 M108 90 Q122 76 136 90 M66 104 Q78 92 90 104" stroke="#c3cad3" strokeWidth={5} fill="none" /></Svg>;
export const Gauze = () => <Svg label="مقص وشاش"><rect x={96} y={34} width={76} height={92} rx={10} fill="#fff" {...edge} /><ellipse cx={134} cy={36} rx={38} ry={15} fill="#eef1f5" {...edge} /><path d="M96 60 L172 76 M96 84 L172 100 M96 106 L160 122" stroke="#c3cad3" strokeWidth={4} /><path d="M30 24 L66 106 M70 24 L36 106" stroke="#8d98a6" strokeWidth={10} strokeLinecap="round" /><circle cx={30} cy={122} r={17} fill="none" stroke="#2c6fd0" strokeWidth={9} /><circle cx={72} cy={122} r={17} fill="none" stroke="#2c6fd0" strokeWidth={9} /></Svg>;
export const Stapler = () => <Svg label="دبّاسة"><path d="M20 118 H180 V134 H20Z" fill="#4a3030" {...edge} /><path d="M24 110 L30 66 Q100 30 176 62 L180 86 L60 96 V110Z" fill="#8e2f2f" {...edge} /><path d="M60 98 L176 90" stroke="#c3cad3" strokeWidth={7} /></Svg>;
export const Sling = () => <Svg label="رباط مثلث"><path d="M14 34 L186 34 L100 146Z" fill="#fff" {...edge} /><path d="M50 52 L96 122 M150 52 L104 122 M100 44 V120" stroke="#d5dbe2" strokeWidth={4} /></Svg>;

/** رأس ولد من الجانب: مائل للأمام أو للخلف، ومعه يد تضغط أو كمادة أو قطن، أو شمس */
export function Nose({ tilt = 0, press, cold, plug, sun, drop, label }: { tilt?: number; press?: boolean; cold?: boolean; plug?: boolean; sun?: boolean; drop?: boolean; label: string }) {
  return (
    <Svg label={label}>
      {sun && <g><circle cx={34} cy={34} r={18} fill="#f7b500" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} transform={`rotate(${a} 34 34)`} d="M34 10 V2" stroke="#f7b500" strokeWidth={5} />)}</g>}
      <path d="M58 160 Q62 120 106 118 Q150 120 156 160Z" fill="#fff" {...edge} />
      <g transform={`rotate(${tilt} 108 112)`}>
        <rect x={96} y={96} width={26} height={30} fill="#e0b088" />
        <path d="M74 60 Q78 24 112 24 Q150 28 148 68 Q146 108 112 108 Q84 108 78 92 L74 82 L62 76Z" fill={SKIN} {...edge} />
        <path d="M78 46 Q84 14 118 16 Q158 22 150 76 Q138 72 136 56 Q108 54 98 40 Q90 46 78 46Z" fill="#2b211c" />
        <circle cx={92} cy={60} r={5} fill="#1a1a1a" />
        <path d="M82 96 L94 94" stroke="#8c3b2e" strokeWidth={4} />
        <ellipse cx={126} cy={72} rx={7} ry={11} fill="#e8b88f" stroke="#5b6573" strokeWidth={3} />
        {drop && <path d="M70 84 q7 11 0 15 q-7 -4 0 -15Z" fill="#c8202f" />}
        {plug && <ellipse cx={69} cy={85} rx={8} ry={6} fill="#fff" stroke="#8d98a6" strokeWidth={3} />}
        {cold && <rect x={46} y={56} width={32} height={26} rx={7} fill="#8fd0f5" stroke="#2c7fb8" strokeWidth={4} />}
        {press && <g><path d="M10 104 L54 82" stroke="#fff" strokeWidth={24} /><path d="M10 104 L54 82" stroke={SKIN} strokeWidth={16} strokeLinecap="round" /><path d="M52 74 L72 72 M52 88 L72 82" stroke={SKIN} strokeWidth={10} strokeLinecap="round" /></g>}
      </g>
    </Svg>
  );
}
/** شخص منحنٍ للأمام: وحده، أو معه ضرب على أعلى الظهر، أو ضغط على البطن */
export function Bend({ hit, press, label }: { hit?: boolean; press?: boolean; label: string }) {
  return (
    <Svg label={label}>
      <path d="M134 74 L130 150 M150 74 L154 150" stroke="#7a8698" strokeWidth={17} strokeLinecap="round" />
      <path d="M146 72 Q110 48 72 78" stroke="#4f8fd6" strokeWidth={36} strokeLinecap="round" fill="none" />
      <path d="M82 84 L76 130" stroke="#4f8fd6" strokeWidth={12} strokeLinecap="round" />
      <circle cx={46} cy={98} r={22} fill={SKIN} {...edge} /><path d="M30 84 Q46 66 66 86 Q56 90 46 84Z" fill="#2b211c" />
      {hit && <g><path d="M120 8 L98 40" stroke={SKIN} strokeWidth={17} strokeLinecap="round" /><path d="M76 42 L64 30 M88 34 L82 18 M116 52 L128 42" stroke="#e8701a" strokeWidth={6} strokeLinecap="round" /></g>}
      {press && <g><path d="M190 96 L118 98" stroke={SKIN} strokeWidth={17} strokeLinecap="round" /><path d="M112 124 V108 M102 116 L112 104 L122 116" stroke="#e8701a" strokeWidth={6} fill="none" strokeLinecap="round" /></g>}
    </Svg>
  );
}
/** يد فيها جرح صغير */
export const Cut = () => <Svg label="جرح في الإصبع"><path d="M0 70 H70 Q86 40 104 46 L176 50 Q190 58 176 68 H122 Q182 70 182 82 Q182 94 124 92 Q170 96 168 108 Q164 118 118 114 Q150 120 146 130 Q140 138 84 134 Q56 132 46 120 H0Z" fill={SKIN} {...edge} /><path d="M140 52 L150 66" stroke="#c8202f" strokeWidth={7} strokeLinecap="round" /><path d="M152 72 q7 11 0 15 q-7 -4 0 -15Z" fill="#c8202f" /></Svg>;
/** طفل يمد يده إلى أدوية في خزانة منخفضة، والأب يرفعه */
export const Shelf = () => <Svg label="أب يبعد طفلًا عن خزانة أدوية مفتوحة" w={300}><rect x={10} y={70} width={120} height={80} rx={6} fill="#e6c58f" {...edge} /><path d="M10 110 H130 M70 70 V150" stroke="#5b6573" strokeWidth={4} /><text x={40} y={66} textAnchor="middle" fontSize={34}>💊</text><text x={92} y={66} textAnchor="middle" fontSize={34}>🧴</text><path d="M236 84 Q214 110 210 156 H272 Q270 110 250 84Z" fill="#fff" {...edge} /><circle cx={242} cy={60} r={24} fill={SKIN} {...edge} /><path d="M218 54 Q242 22 267 54Q242 46 218 54Z" fill="#fff" {...edge} /><path d="M228 98 L186 74" stroke="#fff" strokeWidth={18} strokeLinecap="round" /><path d="M172 62 L164 104 H196 L190 62Z" fill="#8fc3f0" {...edge} /><circle cx={180} cy={42} r={19} fill={SKIN} {...edge} /><path d="M162 38 Q180 14 199 38Q180 32 162 38Z" fill="#2b211c" /><path d="M170 70 L142 62" stroke={SKIN} strokeWidth={9} strokeLinecap="round" /></Svg>;
