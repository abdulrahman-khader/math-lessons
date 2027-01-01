import { useState, type ReactNode } from 'react';
import { num } from '../digits';
import { useSlide } from '../context';
import type { HlKey } from '../types';
import { BookFill } from './BookPage';
import { BookNum, useQnum } from './Homework';
import { useRemoteWidget } from './Primary';
import { sAns } from '../sound';
import { Btn } from './SubTools';
import { Ctrls, NextButton, TimerButton } from './Steps';

/* أيام الأسبوع وأوقات اليوم والاختبار الملوّن في كتاب الصف الثاني، الفصل السابع (٧-٤ و٧-٧ و٧-٩). */

export const DAYS = ['السَّبْتُ', 'الْأَحَدُ', 'الْإِثْنَيْنِ', 'الثُّلَاثَاءُ', 'الْأَرْبِعَاءُ', 'الْخَمِيسُ', 'الْجُمُعَةُ'];

/** «جَدْوَل النَّشاطاتِ»: لوحة فلّين فيها سبعة أيام وصورها */
export const WeekBoard = ({ pics }: { pics: ReactNode[] }) => (
  <div className="bkweek"><b>جَدْوَلُ النَّشَاطَاتِ</b><div>{DAYS.map((d, i) => <span key={d}><i>{d}</i><span>{pics[i]}</span></span>)}</div></div>
);

/** صور متجاورة وتحت كل صورة كلامها. step: الكلام يظهر بالضغط */
export const BookThree = ({ items, step }: { items: { pic: ReactNode; cap?: ReactNode; text: ReactNode }[]; step?: boolean }) => (
  <div className={'bkthree c' + items.length}>{items.map((x, i) => <div key={i}>{x.cap && <b>{x.cap}</b>}<span className="bkthing">{x.pic}</span><p>{step ? <BookFill>{x.text}</BookFill> : x.text}</p></div>)}</div>
);

/** نضغط على اليوم، ثم نكشف أمس وغدًا */
export function DayTool({ start }: { start: number }) {
  const [{ d, a, b }, set] = useState({ d: start, a: false, b: false });
  const pick = (i: number) => set({ d: i, a: false, b: false });
  const show = (k: 'a' | 'b') => (set({ d, a: a || k === 'a', b: b || k === 'b' }), sAns());
  const [y, m] = [(d + 6) % 7, (d + 1) % 7];
  useRemoteWidget(
    () => ({ title: 'أيام الأسبوع', info: `اليوم ${DAYS[d]}`, steppers: [], buttons: [{ key: 'p', label: 'اليوم السابق' }, { key: 'n', label: 'اليوم التالي' }, { key: 'a', label: 'أمس', disabled: a }, { key: 'b', label: 'غدًا', disabled: b }] }),
    (key) => (key === 'p' ? pick(y) : key === 'n' ? pick(m) : show(key as 'a' | 'b')),
    [d, a, b],
  );
  return (
    <div className="x5 subtool daytool">
      <div className="daylist">
        {DAYS.map((n, i) => (
          <button key={n} type="button" aria-pressed={i === d} className={i === d ? 'now' : a && i === y ? 'was' : b && i === m ? 'next' : ''} onClick={(e) => (e.currentTarget.blur(), pick(i))}>
            <b>{n}</b><span>{i === d ? 'الْيَوْمَ' : a && i === y ? 'أَمْسِ' : b && i === m ? 'غَدًا' : ''}</span>
          </button>
        ))}
      </div>
      <div className="hopx-ctrl">
        <Btn primary on={() => show('a')} off={a}>أَمْسِ كَانَ…</Btn>
        <Btn primary on={() => show('b')} off={b}>غَدًا يَكُونُ…</Btn>
      </div>
    </div>
  );
}

/** سبعة مربعات نلوّنها: كل لون مع خطوته */
export function WeekColors({ n, question, colors }: { n: number; question: ReactNode; colors: { day: number; color: string; name: string }[] }) {
  const q0 = useQnum();
  const { activeHl } = useSlide();
  return (
    <>
      <div className="bktext" data-qnum={q0(n)}>
        <div className="bkmain">
          <div className="bkask"><BookNum n={n} /><p>{question}</p></div>
          <div className="bkdays">
            {DAYS.map((d, i) => {
              const k = colors.findIndex((c) => c.day === i);
              const on = k >= 0 && activeHl.has(`n${k}` as HlKey);
              return <div key={d}><span>{d}</span><i style={on ? { background: colors[k].color } : undefined} /></div>;
            })}
          </div>
          <div className="bkdayans">{colors.map((c, k) => <p key={c.name}><BookFill hl={[`n${k}` as HlKey]}>{c.name}</BookFill></p>)}</div>
        </div>
      </div>
      <Ctrls><NextButton /><TimerButton sec={60} /></Ctrls>
    </>
  );
}

/** ثلاث صور نرتّبها بكتابة ١ و٢ و٣ تحتها */
export function BookOrder3({ n, question, items }: { n: number; question: ReactNode; items: { pic: ReactNode; at: number }[] }) {
  const q0 = useQnum();
  return (
    <>
      <div className="bktext" data-qnum={q0(n)}>
        <div className="bkmain">
          <div className="bkask"><BookNum n={n} /><p>{question}</p></div>
          <div className="bkorder">{items.map((x) => <div key={x.at}><span className="bkthing">{x.pic}</span><b><BookFill>{num(x.at)}</BookFill></b></div>)}</div>
        </div>
      </div>
      <Ctrls><NextButton /><TimerButton sec={60} /></Ctrls>
    </>
  );
}

/** ثلاث بطاقات: وقت من اليوم، ومكان فارغ للرسم، ومثال يظهر */
export function BookDraw3({ items, time }: { items: { n: number; cap: string; pic: ReactNode; text: string }[]; time: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className="bkdraw3">{items.map((x) => <div key={x.n} data-qnum={q0(x.n)}><header><BookNum n={x.n} /><b>{x.cap}</b></header><div><BookFill><span className="bkthing">{x.pic}</span>{x.text}</BookFill></div></div>)}</div>
      <Ctrls><NextButton /><TimerButton sec={time} /></Ctrls>
    </>
  );
}

/** أسئلة الاختيار بالتظليل كما في الاختبار التراكمي: دائرة تحت كل اختيار */
export function BookBubble({ items, time }: { items: { n: number; q: ReactNode; pic?: ReactNode; options: ReactNode[]; answer: number }[]; time: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className={'bkbub c' + items.length}>
        {items.map((x) => (
          <div key={x.n} className="bkitem" data-qnum={q0(x.n)}>
            <BookNum n={x.n} />
            <div><p>{x.q}</p>{x.pic && <div className="bkthing">{x.pic}</div>}<ol>{x.options.map((o, i) => <li key={i}>{o}<i>{i === x.answer && <BookFill>●</BookFill>}</i></li>)}</ol></div>
          </div>
        ))}
      </div>
      <Ctrls><NextButton /><TimerButton sec={time} /></Ctrls>
    </>
  );
}

const Svg = ({ label, children, h = 160 }: { label: string; children: ReactNode; h?: number }) => <svg viewBox={`0 0 200 ${h}`} role="img" aria-label={label}>{children}</svg>;
export const Thobe = () => <Svg label="ثوب" h={230}><path d="M78 20 L40 40 L18 130 L42 136 L56 84 V214 H144 V84 L158 136 L182 130 L160 40 L122 20 Q100 34 78 20Z" fill="#e9e6e0" stroke="#8d8577" strokeWidth={4} strokeLinejoin="round" /><path d="M100 30 V100 M88 24 Q100 34 112 24" stroke="#8d8577" strokeWidth={3} fill="none" />{[48, 66, 84].map((y) => <circle key={y} cx={100} cy={y} r={3} fill="#8d8577" />)}</Svg>;
export const Whistle = () => <Svg label="صفّارة"><path d="M20 50 H110 A46 46 0 1 1 70 86 H20Z" fill="#b9c0c8" stroke="#5b6573" strokeWidth={5} strokeLinejoin="round" /><circle cx={116} cy={94} r={17} fill="#5b6573" /><path d="M66 50 V68 H92 V50" fill="#e9ecef" stroke="#5b6573" strokeWidth={4} /></Svg>;
export const HammerToy = () => <Svg label="لعبة المطرقة"><path d="M30 60 H150 L170 86 H14Z" fill="#f3d9a0" stroke="#9c7a3c" strokeWidth={4} /><path d="M24 88 H42 V136 H24Z M142 88 H160 V136 H142Z" fill="#d8232a" stroke="#8c1419" strokeWidth={3} />{[['#1e8a4c', 52], ['#f5b81c', 84], ['#1d6fc4', 116]].map(([c, x]) => <ellipse key={c as string} cx={x as number} cy={62} rx={13} ry={11} fill={c as string} />)}<path d="M150 30 L190 20" stroke="#9c7a3c" strokeWidth={8} /><rect x={132} y={18} width={24} height={34} rx={5} fill="#d8232a" transform="rotate(-14 144 35)" /></Svg>;
export const Trike = () => <Svg label="درّاجة خشبية"><path d="M30 60 L60 86 H140 L146 30" fill="none" stroke="#d09a4a" strokeWidth={14} strokeLinecap="round" /><path d="M120 30 H178" stroke="#d8232a" strokeWidth={10} strokeLinecap="round" /><path d="M36 74 H100 V90 H36Z" fill="#3aa655" /><circle cx={44} cy={120} r={24} fill="#d8232a" /><circle cx={148} cy={118} r={28} fill="#d8232a" /><circle cx={44} cy={120} r={8} fill="#f5d08a" /><circle cx={148} cy={118} r={9} fill="#f5d08a" /></Svg>;
/** شباك فيه أصيص: فارغ وولد يزرع، أو مزهر */
export const WindowBox = ({ bloom }: { bloom?: boolean }) => <Svg label={bloom ? 'أزهار نبتت في الأصيص' : 'ولد يزرع بذورًا في الأصيص'} h={190}><rect x={34} y={8} width={132} height={120} fill="#5b4a44" stroke="#c9ced6" strokeWidth={8} /><path d="M100 8 V128 M34 66 H166" stroke="#c9ced6" strokeWidth={bloom ? 6 : 0} />{!bloom && <><path d="M62 128 Q62 84 100 84 Q138 84 138 128Z" fill="#7d5bb5" /><circle cx={100} cy={60} r={25} fill="#f2c9a1" /><path d="M74 58 Q76 32 100 32 Q126 32 126 58 Q112 44 74 58Z" fill="#5a3418" /><circle cx={92} cy={62} r={3} /><circle cx={108} cy={62} r={3} /><path d="M93 72 Q100 78 107 72" stroke="#1a1a1a" strokeWidth={2.5} fill="none" /><rect x={40} y={92} width={22} height={28} fill="#f5c93a" stroke="#a8821a" strokeWidth={2} /></>}<path d="M18 132 H182 L172 178 H28Z" fill="#4fa53a" stroke="#2c6b1e" strokeWidth={4} /><path d="M24 128 H176 V138 H24Z" fill="#6b4422" />{bloom && [44, 72, 100, 128, 156].map((x, i) => <g key={x}><path d={`M${x} 132 V${96 - (i % 2) * 14}`} stroke="#2f7d32" strokeWidth={5} /><circle cx={x} cy={92 - (i % 2) * 14} r={13} fill="#ef7fa8" stroke="#c2456f" strokeWidth={3} /></g>)}</Svg>;
/** غرفة فيها تقويم وساعة حائط ومنبّه وأشياء أخرى؛ الحلقة حول الثلاثة التي تخبر عن الزمن */
export function TimeRoom() {
  const { activeHl } = useSlide();
  const ring = (k: number, x: number, y: number, r: number) => activeHl.has(`n${k}` as HlKey) && <circle cx={x} cy={y} r={r} fill="none" stroke="#0a7a36" strokeWidth={8} />;
  const face = (x: number, y: number, r: number) => <><circle cx={x} cy={y} r={r} fill="#fff" stroke="#2b2f36" strokeWidth={6} /><path d={`M${x} ${y} V${y - r * 0.7} M${x} ${y} L${x + r * 0.5} ${y}`} stroke="#2b2f36" strokeWidth={4} /></>;
  return (
    <svg className="bkroom" viewBox="0 0 1000 480" role="img" aria-label="غرفة نوم فيها تقويم وساعة حائط ومنبّه وسرير ومكتب وخزانة">
      <rect width={1000} height={390} rx={20} fill="#2c7fa3" /><path d="M0 390 H1000 V460 Q1000 480 980 480 H20 Q0 480 0 460Z" fill="#e6ded0" />
      <rect x={780} y={80} width={170} height={320} fill="#f4f6f8" stroke="#9aa3b2" strokeWidth={5} /><path d="M780 186 H950 M780 292 H950 M865 80 V400" stroke="#9aa3b2" strokeWidth={5} /><path d="M796 184 V120 H812 V184Z M816 184 V130 H832 V184Z" fill="#c8291e" /><rect x={880} y={200} width={56} height={80} fill="#1d6fc4" /><rect x={794} y={312} width={56} height={76} fill="#d09a4a" />
      <path d="M420 300 H740 V318 H420Z M436 318 V440 M724 318 V440" fill="#fff" stroke="#9aa3b2" strokeWidth={6} /><path d="M600 300 L610 246 H690 L700 300Z" fill="#3c434d" />
      <path d="M30 300 H360 V420 H30Z" fill="#f4f6f8" stroke="#9aa3b2" strokeWidth={5} /><path d="M30 300 Q190 260 360 300 V352 H30Z" fill="#4a9fd0" /><rect x={50} y={244} width={120} height={58} rx={16} fill="#1d57a6" />
      <rect x={510} y={80} width={130} height={140} fill="#fff" stroke="#c8291e" strokeWidth={5} /><path d="M510 80 H640 V110 H510Z" fill="#c8291e" />{Array.from({ length: 20 }, (_, i) => <rect key={i} x={520 + (i % 5) * 23} y={122 + Math.floor(i / 5) * 23} width={16} height={14} fill="#a9c8e0" />)}
      {face(240, 120, 42)}{face(470, 264, 28)}<path d="M450 236 L440 226 M490 236 L500 226" stroke="#2b2f36" strokeWidth={8} strokeLinecap="round" />
      {ring(0, 240, 120, 64)}{ring(1, 575, 150, 106)}{ring(2, 470, 262, 48)}
    </svg>
  );
}
/** رمز مصوّر داخل رسم القصة أو المقطع؛ (x, y) مركزه */
export const Emo = ({ x, y, size = 80, op = 1, flip, children }: { x: number; y: number; size?: number; op?: number; flip?: boolean; children: string }) => (op <= 0.01 ? null : <text x={x} y={y + size * 0.35} textAnchor="middle" fontSize={size} opacity={op} transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>{children}</text>);
