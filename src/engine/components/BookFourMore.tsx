import type { ReactNode } from 'react';
import { num } from '../digits';
import { B4Ln, type B4Line } from './BookFour';
import { BookFill } from './BookPage';
import { BookNum, useQnum } from './Homework';
import { Ctrls, NextButton, Step, TimerButton } from './Steps';

/*
 * بقية صفحات كتاب الصف الرابع في الفصل السابع: شريط «التهيئة» والاختبارات، وجدول خطوات حل المسألة (افهم، خطط، حل، تحقق)،
 * وورقة التقدير بطريقتيها، والطرح الرأسي، والتقريب، والصح والخطأ. ورسوم الصفحات.
 */

/** شريط الصفحة: أخضر للخطة والاختبارات، بنفسجي للتهيئة، أزرق للاختبار التراكمي. ball: رقم الفصل في الكرة الصفراء */
export function B4Band({ title, sub, page, color = 'green', ball }: { title: string; sub?: string; page: string; color?: 'green' | 'blue' | 'purple'; ball?: string }) {
  return (
    <div className={'b4band ' + color}>
      {ball && <i>{ball}</i>}
      <h2>{title}</h2>
      {sub && <span>{sub}</span>}
      <b className="bkpage">{page}</b>
    </div>
  );
}

const PHASES = { u: 'اِفْهَمْ', p: 'خَطِّطْ', s: 'حُلَّ', c: 'تَحَقَّقْ' };
const PHASES2 = { u: 'أَفْهَمُ', p: 'أُخَطِّطُ', s: 'أَحُلُّ', c: 'أَتَحَقَّقُ' };
type PlanItem = B4Line | { h: ReactNode };
/** جدول خطوات حل المسألة؛ السطر يظهر بضغطة، والعنوان {h} ظاهر من البداية. kids: كلمات كتاب الثاني («أفهم…») */
export function B4Plan({ rows, kids }: { rows: { k: keyof typeof PHASES; items: PlanItem[] }[]; kids?: boolean }) {
  return (
    <div className="b4plan">
      {rows.map((r) => (
        <section key={r.k}>
          <h3>{(kids ? PHASES2 : PHASES)[r.k]}</h3>
          <div>{r.items.map((x, i) => (typeof x === 'object' && x !== null && 'h' in x ? <p key={i} className="hd">{x.h}</p> : <p key={i}><B4Ln l={x as B4Line} /></p>))}</div>
        </section>
      ))}
    </div>
  );
}

const E = ({ children }: { children: string }) => <span className="b4in">{children}</span>;
/** قدّر ثم تحقق: القسمة، وتحتها العددان المتناغمان، ثم التحقق بالضرب */
export const B4Est = ({ a, d, near }: { a: number; d: number; near: number }) => (
  <div className="b4est">
    <p><E>{`${num(a)} ÷ ${num(d)}`}</E></p>
    <p><BookFill><E>{`${num(near)} ÷ ${num(d)} = ${num(near / d)}`}</E></BookFill></p>
    <p><BookFill><E>{`${num(d)} × ${num(near / d)} = ${num(near)}`}</E> ✓</BookFill></p>
  </div>
);

/** ورقة التقدير كما في الكتاب: الطريقة ١ العددان المتناغمان، والطريقة ٢ الحقائق الأساسية */
export function B4EstNotes({ a, d, near }: { a: number; d: number; near: number }) {
  const zeros = String(near / d).length - 1;
  const q = near / d / 10 ** zeros;
  return (
    <div className="b4two">
      <section>
        <h3><b>الطَّريقةُ (١):</b> العددانِ المُتناغِمانِ.</h3>
        <p><E>{`${num(a)} ÷ ${num(d)}`}</E></p>
        <em><BookFill>العددُ {num(a)} قريبٌ مِن العددِ {num(near)}، والعددانِ {num(near)} و {num(d)} هما عددانِ مُتناغِمانِ تَسْهُلُ قِسمتُهُمَا ذِهْنيًّا.</BookFill></em>
        <p><BookFill><E>{`${num(near)} ÷ ${num(d)} = ${num(near / d)}`}</E></BookFill></p>
      </section>
      <section>
        <h3><b>الطَّريقةُ (٢):</b> الحقائقُ الأساسيَّةُ.</h3>
        <p><E>{`${num(a)} ÷ ${num(d)}`}</E></p>
        <em>ما حقيقةُ الضَّربِ الأساسيَّةُ التي تُفيدُ في المسألةِ؟</em>
        {Array.from({ length: zeros + 1 }, (_, z) => <p key={z}><BookFill><E>{`${num(d)} × ${num(q * 10 ** z)} = ${num(d * q * 10 ** z)}`}</E></BookFill></p>)}
        <p><BookFill>إِذَنْ <E>{`${num(near)} ÷ ${num(d)} = ${num(near / d)}`}</E></BookFill></p>
      </section>
    </div>
  );
}

/** سطر «قَدِّرْ» في أمثلة القسمة */
export const B4Guess = ({ a, d, near, by = d, children }: { a: number; d: number; near: number; /** المقسوم عليه في التقدير إن اختلف */ by?: number; children?: ReactNode }) => (
  <p className="b4guess"><b>قَدِّرْ:</b> <E>{`${num(a)} ÷ ${num(d)}`}</E> ← <BookFill><E>{`${num(near)} ÷ ${num(by)} = ${num(near / by)}`}</E>{children}</BookFill></p>
);

/** طرح رأسي كما في صفحة التهيئة */
export const B4Sub = ({ a, b }: { a: number; b: number }) => (
  <div className="b4col"><span>{num(a)}</span><span>− {num(b)}</span><i /><span><BookFill>{num(a - b)}</BookFill></span></div>
);
/** جملة وجوابها بعد «=» */
export const B4Calc = ({ q, a }: { q: string; a: ReactNode }) => <div className="b4calc"><E>{q}</E> = <BookFill>{a}</BookFill></div>;
/** الكرسي والناتج فوقه فقط (حقائق أساسية وأنماط) */
export const B4Chair = ({ a, d }: { a: number; d: number }) => (
  <div className="b4chair" role="img" aria-label={`${num(a)} ÷ ${num(d)}`}>
    <span className="q"><BookFill>{num(a / d)}</BookFill></span>
    <span className="d">{num(d)}</span><span className="a">{num(a)}</span>
  </div>
);
/** عدد نقرّبه: الجواب تحته */
export const B4Round = ({ v, to }: { v: number; to: number }) => <div className="b4est"><p>{num(v)}</p><p><BookFill>{num(to)}</BookFill></p></div>;

/** ضع ✓ أو ✗، وتحت كل عبارة سببها */
export function B4True({ items, time }: { items: { n: number; text: ReactNode; ok: boolean; why: ReactNode }[]; time: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className="b4tf">
        {items.map((x) => (
          <div key={x.n} data-qnum={q0(x.n)}>
            <BookNum n={x.n} />
            <div><p>{x.text}</p><p><BookFill>{x.why}</BookFill></p></div>
            <span className={x.ok ? 'ok' : 'no'}>(<Step className="bv">{x.ok ? '✓' : '✗'}</Step>)</span>
          </div>
        ))}
      </div>
      <Ctrls><NextButton /><TimerButton sec={time} /></Ctrls>
    </>
  );
}

/** ورقة الخطط الخضراء */
export const B4Menu = ({ items }: { items: string[] }) => <ul className="b4menu">{items.map((x) => <li key={x}>{x}</li>)}</ul>;
/** جدول صغير بعمودين */
export const B4Table = ({ head, rows }: { head: [string, string]; rows: [string, string][] }) => (
  <table className="b4table">
    <thead><tr><th>{head[0]}</th><th>{head[1]}</th></tr></thead>
    <tbody>{rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
  </table>
);

/* ---------- صور الصفحات ---------- */

const Pic = ({ label, w = 640, h = 380, children }: { label: string; w?: number; h?: number; children: ReactNode }) => <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>{children}</svg>;
const Gift = ({ x, y, w, h, c, r }: { x: number; y: number; w: number; h: number; c: string; r: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect y={-h} width={w} height={h} rx={6} fill={c} />
    <rect x={-6} y={-h} width={w + 12} height={26} rx={5} fill={c} stroke="#0003" strokeWidth={3} />
    <path d={`M${w / 2 - 10} ${-h} h20 v${h} h-20Z`} fill={r} />
    <path d={`M${w / 2} ${-h} C${w / 2 - 70} ${-h - 60} ${w / 2 - 50} ${-h + 6} ${w / 2} ${-h} C${w / 2 + 70} ${-h - 60} ${w / 2 + 50} ${-h + 6} ${w / 2} ${-h}Z`} fill={r} stroke="#0003" strokeWidth={3} />
  </g>
);
/** ثلاث هدايا: اثنتان متماثلتان وواحدة أكبر */
export const B4Gifts = () => (
  <Pic label="ثلاث هدايا: اثنتان متماثلتان وثالثة أكبر" h={330}>
    <path d="M10 306 H630" stroke="#c9ced6" strokeWidth={8} strokeLinecap="round" />
    <Gift x={60} y={302} w={130} h={210} c="#1e8a4c" r="#e0382d" />
    <Gift x={260} y={302} w={140} h={130} c="#c02d86" r="#f5b21a" />
    <Gift x={450} y={302} w={140} h={130} c="#c02d86" r="#f5b21a" />
  </Pic>
);
const Wheel = ({ x, y, r = 34 }: { x: number; y: number; r?: number }) => <g><circle cx={x} cy={y} r={r} fill="#2b2f36" /><circle cx={x} cy={y} r={r * 0.45} fill="#c9ced6" /></g>;
export const B4Truck = () => (
  <Pic label="شاحنة على الطريق">
    <rect width={640} height={300} rx={22} fill="#bfe0f5" /><path d="M0 250 Q160 200 330 244 T640 226 V300 H0Z" fill="#d9c08a" /><path d="M0 290 H640 V358 Q640 380 618 380 H22 Q0 380 0 358Z" fill="#6b7178" /><path d="M30 342 H610" stroke="#fff" strokeWidth={7} strokeDasharray="46 30" />
    <rect x={210} y={120} width={380} height={140} rx={8} fill="#b9793a" stroke="#7c4c1d" strokeWidth={5} /><path d="M210 166 H590 M210 212 H590" stroke="#7c4c1d" strokeWidth={4} />{[0, 1, 2, 3].map((i) => <rect key={i} x={226 + i * 90} y={82} width={78} height={42} rx={10} fill="#f0e2c0" stroke="#bfa873" strokeWidth={3} />)}
    <path d="M80 300 V188 Q82 148 122 148 H200 V300Z" fill="#f4f6f8" stroke="#8d99a8" strokeWidth={5} /><path d="M96 208 V190 Q98 168 120 168 H182 V208Z" fill="#8fc9f0" stroke="#5d6876" strokeWidth={4} /><path d="M76 268 H210" stroke="#c8291e" strokeWidth={10} />
    <Wheel x={140} y={308} /><Wheel x={330} y={308} /><Wheel x={410} y={308} /><Wheel x={530} y={308} />
  </Pic>
);
export const B4Stroller = () => (
  <Pic label="عربة أطفال" w={420} h={400}>
    <path d="M330 90 L300 250 M90 330 L300 200 M330 90 L372 70" fill="none" stroke="#3c434d" strokeWidth={13} strokeLinecap="round" /><path d="M110 120 Q150 30 270 60 L262 220 Q190 262 118 226Z" fill="#6c6686" stroke="#3b3653" strokeWidth={6} /><path d="M110 120 Q150 30 270 60 L250 118 Q170 92 110 120Z" fill="#4c4668" stroke="#3b3653" strokeWidth={6} /><path d="M150 150 Q190 130 232 148 L226 212 Q188 232 150 210Z" fill="#f6e6c8" /><path d="M172 150 V206 M212 150 V206" stroke="#f0a02c" strokeWidth={10} /><path d="M118 226 L92 322 M262 220 L310 322" stroke="#3c434d" strokeWidth={13} strokeLinecap="round" />
    <Wheel x={92} y={338} r={32} /><Wheel x={310} y={338} r={38} />
  </Pic>
);
export const B4Hills = () => (
  <Pic label="مدرجات جبلية خضراء وبيوت في الطائف" h={420}>
    <rect width={640} height={420} rx={22} fill="#a9d4f2" /><path d="M0 220 Q170 60 340 130 Q480 20 640 150 V420 H0Z" fill="#6f8f4e" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${236 + i * 48} Q180 ${196 + i * 50} 340 ${236 + i * 48} T640 ${220 + i * 50} V420 H0Z`} fill={['#7fae4f', '#5f9a3e', '#8abb57', '#4f8734'][i]} stroke="#8a6a3c" strokeWidth={5} />)}
    {[[110, 200], [260, 184], [500, 176]].map(([x, y]) => <g key={x}><rect x={x} y={y} width={80} height={46} fill="#f6f1e4" stroke="#8a7a58" strokeWidth={4} /><path d={`M${x + 14} ${y + 14} h16 v14 h-16Z M${x + 48} ${y + 14} h16 v14 h-16Z`} fill="#5d7d9c" /></g>)}
    {[[60, 330], [190, 360], [420, 340], [570, 360]].map(([x, y]) => <g key={x}><path d={`M${x} ${y} v26`} stroke="#6b4a22" strokeWidth={8} /><circle cx={x} cy={y - 12} r={26} fill="#2f6b2a" /></g>)}
  </Pic>
);
/** حافلة على الطريق */
export const B4Coach = () => (
  <Pic label="حافلة" h={330}>
    <rect width={640} height={330} rx={22} fill="#dbeaf6" /><path d="M0 262 H640 V308 Q640 330 618 330 H22 Q0 330 0 308Z" fill="#8a9097" /><rect x={50} y={62} width={540} height={196} rx={30} fill="#fdfdfd" stroke="#8d99a8" strokeWidth={6} /><path d="M50 190 H590 V228 Q590 258 560 258 H80 Q50 258 50 228Z" fill="#1d8a5a" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={166 + i * 82} y={88} width={70} height={74} rx={10} fill="#8fc9f0" stroke="#5d6876" strokeWidth={4} />)}<rect x={74} y={88} width={74} height={150} rx={10} fill="#bfe0f5" stroke="#5d6876" strokeWidth={4} /><Wheel x={200} y={262} /><Wheel x={470} y={262} />
  </Pic>
);
export const B4Balls = () => (
  <Pic label="كرات تنس ومضرب" w={420} h={300}>
    <ellipse cx={240} cy={200} rx={170} ry={86} fill="#eef3ea" stroke="#2e7d46" strokeWidth={14} />{[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M${240 + i * 42} ${200 - Math.sqrt(1 - (i * 42 / 165) ** 2) * 80} V${200 + Math.sqrt(1 - (i * 42 / 165) ** 2) * 80} M${240 - Math.sqrt(1 - (i * 24 / 82) ** 2) * 160} ${200 + i * 24} H${240 + Math.sqrt(1 - (i * 24 / 82) ** 2) * 160}`} stroke="#7d8a92" strokeWidth={3} />)}{[[110, 110], [200, 84], [290, 112]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={50} fill="#cfe23a" stroke="#93a51e" strokeWidth={4} /><path d={`M${x - 42} ${y - 24} Q${x} ${y} ${x - 34} ${y + 34} M${x + 42} ${y - 24} Q${x} ${y} ${x + 34} ${y + 34}`} fill="none" stroke="#fff" strokeWidth={6} /></g>)}
  </Pic>
);
export const B4Cans = () => (
  <Pic label="صندوق إعادة تدوير فيه علب" w={420} h={320}>
    {[[120, 96, '#c9a227'], [190, 76, '#c8291e'], [260, 92, '#8d99a8'], [320, 108, '#c9a227'], [80, 120, '#1e8a4c']].map(([x, y, c]) => <g key={x as number}><rect x={(x as number) - 30} y={(y as number) - 50} width={60} height={110} rx={12} fill={c as string} stroke="#3c434d" strokeWidth={4} /><ellipse cx={x as number} cy={(y as number) - 48} rx={30} ry={10} fill="#e4e8ec" stroke="#3c434d" strokeWidth={4} /></g>)}
    <path d="M30 140 H390 L362 306 H58Z" fill="#2f6fd0" stroke="#173f86" strokeWidth={6} /><path d="M22 126 H398 V156 H22Z" fill="#4a86e0" stroke="#173f86" strokeWidth={6} /><path d="M210 186 L244 244 H176Z" fill="none" stroke="#fff" strokeWidth={11} strokeLinejoin="round" />
  </Pic>
);
export const B4Cups = () => (
  <Pic label="أربعة أكواب قياس" h={190}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${14 + i * 156} 30)`}><path d="M0 14 H104 L94 120 Q92 138 74 138 H30 Q12 138 10 120Z" fill="#8fb8e6" stroke="#3f6fa8" strokeWidth={5} /><path d="M104 18 H146 V34 H102" fill="#8fb8e6" stroke="#3f6fa8" strokeWidth={5} /><path d="M20 54 H56 M22 84 H50" stroke="#fff" strokeWidth={6} /></g>)}</Pic>
);
export const B4Coaster = () => (
  <Pic label="قطار سريع في مدينة الألعاب" h={360}>
    <rect width={640} height={360} rx={22} fill="#a9dcf5" /><path d="M0 320 H640 V338 Q640 360 618 360 H22 Q0 360 0 338Z" fill="#7cb35a" />{[70, 160, 250, 340, 430, 520, 590].map((x, i) => <path key={x} d={`M${x} 322 V${[230, 130, 96, 190, 262, 180, 90][i]}`} stroke="#3c78b8" strokeWidth={8} />)}<path d="M20 290 C80 260 130 90 230 90 C330 90 330 270 430 268 C520 266 540 60 620 74" fill="none" stroke="#1d57a6" strokeWidth={16} /><path d="M20 290 C80 260 130 90 230 90 C330 90 330 270 430 268 C520 266 540 60 620 74" fill="none" stroke="#f4f6f8" strokeWidth={5} />
    {[['#e0382d', 110, 148, -52], ['#f5b21a', 146, 110, -36], ['#1e8a4c', 192, 84, -14]].map(([c, x, y, a]) => <g key={c as string} transform={`translate(${x} ${y}) rotate(${a})`}><rect x={-26} y={-34} width={52} height={30} rx={9} fill={c as string} stroke="#3c434d" strokeWidth={4} /><circle cx={-9} cy={-42} r={9} fill="#f2c9a1" /><circle cx={11} cy={-42} r={9} fill="#f2c9a1" /></g>)}
  </Pic>
);
/** طريق إلى المدينة المنورة: لوحة وسيارة ونخل */
export const B4Road = () => (
  <Pic label="سيارة على الطريق إلى المدينة المنورة" h={360}>
    <rect width={640} height={360} rx={22} fill="#bfe0f5" /><path d="M0 220 Q180 170 340 214 T640 200 V360 H0Z" fill="#e2cb95" /><path d="M0 268 H640 V330 H0Z" fill="#6b7178" /><path d="M20 300 H620" stroke="#fff" strokeWidth={6} strokeDasharray="42 28" /><rect x={336} y={50} width={250} height={92} rx={10} fill="#0a6b3c" stroke="#fff" strokeWidth={6} /><path d="M380 142 V262 M542 142 V262" stroke="#7d8a92" strokeWidth={10} /><text x={461} y={108} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fff" direction="rtl">المدينةُ المنوَّرةُ</text><path d="M90 282 V252 L128 246 L158 214 H250 L286 248 L322 256 V282Z" fill="#c8291e" stroke="#7a1712" strokeWidth={5} /><path d="M166 222 H202 V246 H144Z M212 222 H246 L268 246 H212Z" fill="#cfe8f8" /><Wheel x={142} y={284} r={24} /><Wheel x={272} y={284} r={24} /><path d="M46 250 V150" stroke="#8a5a2b" strokeWidth={12} />{[-70, -35, 0, 35, 70].map((a) => <path key={a} d="M46 150 q-10 -40 0 -62 q10 22 0 62Z" fill="#2f7d32" transform={`rotate(${a} 46 150)`} />)}
  </Pic>
);
export const B4Dates = () => (
  <Pic label="مهرجان التمور: صناديق تمر تحت نخلة" h={360}>
    <rect width={640} height={360} rx={22} fill="#fbeecb" /><path d="M0 290 H640 V338 Q640 360 618 360 H22 Q0 360 0 338Z" fill="#d9b377" /><path d="M100 300 V110" stroke="#8a5a2b" strokeWidth={22} />{[-100, -62, -28, 28, 62, 100].map((a) => <path key={a} d="M100 112 q-20 -60 0 -104 q20 44 0 104Z" fill="#2f7d32" transform={`rotate(${a} 100 112)`} />)}<circle cx={76} cy={128} r={15} fill="#8b3a12" /><circle cx={124} cy={130} r={15} fill="#8b3a12" />
    {[220, 420].map((x) => <g key={x}><path d={`M${x} 232 h170 l-12 84 h-146Z`} fill="#b9793a" stroke="#7c4c1d" strokeWidth={5} />{Array.from({ length: 15 }, (_, i) => <ellipse key={i} cx={x + 24 + (i % 5) * 31} cy={226 - Math.floor(i / 5) * 20} rx={17} ry={11} fill={i % 2 ? '#7a2e0e' : '#9a4316'} stroke="#4f1c06" strokeWidth={2} />)}</g>)}
  </Pic>
);
export const B4Water = () => (
  <Pic label="قطرة ماء بين يدين" w={360} h={330}><path d="M180 20 Q270 140 270 196 A90 90 0 0 1 90 196 Q90 140 180 20Z" fill="#5aa9e6" stroke="#1d57a6" strokeWidth={6} /><path d="M128 190 Q130 236 166 248" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" /><path d="M30 262 Q60 236 96 262 L176 306 L262 262 Q300 236 330 262 Q300 318 180 324 Q60 318 30 262Z" fill="#f2c9a1" stroke="#b98a5e" strokeWidth={5} /></Pic>
);
const Price = ({ x, y, v }: { x: number; y: number; v: number }) => <g transform={`translate(${x} ${y})`}><rect x={-50} y={-26} width={100} height={52} rx={14} fill="#fff3c9" stroke="#b9912f" strokeWidth={4} /><text y={14} textAnchor="middle" fontSize={32} fontWeight={800} fill="#1a1a1a">{num(v)}</text></g>;
/** محل الهدايا: قبعة وقميص وميدالية وكوب */
export const B4GiftShop = () => (
  <Pic label="قبعة ١٢ ريالًا، قميص ١٦ ريالًا، ميدالية ٢ ريالان، كوب ٤ ريالات" h={440}>
    <path d="M60 130 Q70 50 150 50 Q230 50 236 130Z" fill="#f08a1c" stroke="#a85a08" strokeWidth={5} /><path d="M50 128 Q150 104 290 140 Q250 166 150 146 Q90 140 50 128Z" fill="#d9740c" stroke="#a85a08" strokeWidth={5} /><Price x={160} y={190} v={12} />
    <path d="M400 50 L350 84 L376 130 L402 116 V232 H540 V116 L566 130 L592 84 L542 50 Q470 84 400 50Z" fill="#f7a51b" stroke="#a86a08" strokeWidth={5} /><Price x={470} y={266} v={16} />
    <circle cx={90} cy={290} r={26} fill="none" stroke="#9aa3b2" strokeWidth={8} /><rect x={114} y={270} width={110} height={42} rx={12} fill="#d8567a" stroke="#8c2946" strokeWidth={5} /><Price x={150} y={360} v={2} />
    <path d="M360 300 H460 V396 Q460 410 446 410 H374 Q360 410 360 396Z" fill="#eef1f5" stroke="#8d99a8" strokeWidth={5} /><path d="M460 320 Q510 322 504 360 Q498 388 460 384" fill="none" stroke="#8d99a8" strokeWidth={12} /><Price x={580} y={370} v={4} />
  </Pic>
);
/** أدوات مدرسية وأسعارها */
export const B4Supplies = () => (
  <Pic label="أدوات مدرسية أسعارها ٨ و٤ و٦ و٧ و٣ ريالات" h={400}>
    {['#1e8a4c', '#c8291e', '#1d57a6'].map((c, i) => <rect key={c} x={46 + i * 34} y={40} width={26} height={110} rx={8} fill={c} />)}<Price x={96} y={186} v={8} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${240 + i * 30} 150 V60 l10 -22 l10 22 V150Z`} fill={['#3f6fd0', '#d8567a', '#3f6fd0', '#d8567a'][i]} stroke="#333" strokeWidth={3} />)}<Price x={300} y={186} v={4} />
    <rect x={440} y={40} width={150} height={104} rx={8} fill="#2f9e4f" stroke="#17602c" strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={452 + i * 26} y={28} width={18} height={60} rx={4} fill="#57c478" />)}<Price x={516} y={186} v={6} />
    <rect x={60} y={232} width={190} height={120} rx={8} fill="#2f8fc4" stroke="#175577" strokeWidth={5} /><Price x={156} y={300} v={7} />
    <path d="M320 320 L600 270 L608 310 L328 360Z" fill="#f2c02e" stroke="#9c7406" strokeWidth={5} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${352 + i * 34} ${314 - i * 6} l3 16`} stroke="#9c7406" strokeWidth={4} />)}<Price x={470} y={240} v={3} />
  </Pic>
);
