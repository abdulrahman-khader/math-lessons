import { useState, type ReactNode } from 'react';
import { useSlide } from '../context';
import { num } from '../digits';
import { sAns } from '../sound';
import type { HlKey } from '../types';
import { BookFill } from './BookPage';
import { rich } from './Clip';
import { Step2 } from './DivZeros';
import { BookNum, useQnum } from './Homework';
import { useRemoteWidget } from './Primary';
import { Ctrls, NextButton, TimerButton } from './Steps';
import { Btn } from './SubTools';

/*
 * الساعة في كتاب الصف الثاني (الفصل السابع): ساعة العقارب بعقرب ساعات أحمر قصير وعقرب دقائق أزرق طويل، والساعة الرقمية،
 * وصفوف الأسئلة عليهما، وأداة يحرّك فيها المعلم العقربين.
 */

export const RED = '#d8232a';
export const BLUE = '#1d57a6';
const GREEN = '#0a7a36';
const INK = '#1a1a1a';
export const RIMS = ['#1e8a4c', '#e8791f', '#1d6fc4', '#8e3b9e', '#e0a80c', '#d8232a'];

const HOURS = ['الثَّانِيَةَ عَشْرَةَ', 'الْوَاحِدَةُ', 'الثَّانِيَةُ', 'الثَّالِثَةُ', 'الرَّابِعَةُ', 'الْخَامِسَةُ', 'السَّادِسَةُ', 'السَّابِعَةُ', 'الثَّامِنَةُ', 'التَّاسِعَةُ', 'الْعَاشِرَةُ', 'الْحَادِيَةَ عَشْرَةَ'];
const MIN: Record<number, string> = { 5: 'وَخَمْسُ دَقَائِقَ', 10: 'وَعَشْرُ دَقَائِقَ', 15: 'وَالرُّبْعُ', 20: 'وَعِشْرُونَ دَقِيقَةً', 25: 'وَخَمْسٌ وَعِشْرُونَ دَقِيقَةً', 30: 'وَالنِّصْفُ', 35: 'وَخَمْسٌ وَثَلَاثُونَ دَقِيقَةً', 40: 'وَأَرْبَعُونَ دَقِيقَةً', 50: 'وَخَمْسُونَ دَقِيقَةً', 55: 'وَخَمْسٌ وَخَمْسُونَ دَقِيقَةً' };
/** «الرابعةُ والنصفُ»، «الثانيةُ إلا الربعَ»، بلا كلمة «الساعة» */
export const timeWords = (h: number, m: number) => (m === 0 ? HOURS[h % 12] : m === 45 ? `${HOURS[(h + 1) % 12]} إِلَّا الرُّبْعَ` : `${HOURS[h % 12]} ${MIN[m]}`);
const two = (m: number) => `${m < 10 ? '٠' : ''}${num(m)}`;
/** ٩:٣٠ */
export const clockText = (h: number, m: number) => `${num(h)}:${two(m)}`;
/** الوقت داخل سطر: الساعة يسارًا والدقائق يمينًا كما في الكتاب */
export const T = ({ h, m }: { h: number; m: number }) => <bdi dir="ltr">{clockText(h, m)}</bdi>;

const at = (cx: number, cy: number, r: number, turn: number): [number, number] => [cx + r * Math.sin(turn * 2 * Math.PI), cy - r * Math.cos(turn * 2 * Math.PI)];

/** وجه الساعة في أي رسم. shade: دقائق ملوّنة من ١٢. fives: كم قفزة خمس دقائق تُكتب حول الساعة. hand: هل يظهر عقرب الدقائق */
export function Face({ cx, cy, r, h, m, rim = RIMS[0], shade = 0, hand = true, hour = true, handColor = BLUE, fives = 0, now }: { cx: number; cy: number; r: number; h: number; m: number; rim?: string; shade?: number; hand?: boolean; hour?: boolean; handColor?: string; fives?: number; /** رقم مضاء */ now?: number }) {
  const sector = (min: number) => {
    const [x, y] = at(cx, cy, r * 0.93, min / 60);
    return min >= 60 ? <circle cx={cx} cy={cy} r={r * 0.93} fill="#fff3a8" /> : <path d={`M${cx} ${cy} V${cy - r * 0.93} A${r * 0.93} ${r * 0.93} 0 ${min > 30 ? 1 : 0} 1 ${x} ${y}Z`} fill="#fff3a8" />;
  };
  const arrow = (turn: number, len: number, w: number, color: string) => {
    const a = (turn * 360) % 360;
    return <g transform={`rotate(${a} ${cx} ${cy})`}><path d={`M${cx} ${cy} V${cy - r * (len - 0.1)}`} stroke={color} strokeWidth={r * w} strokeLinecap="round" /><path d={`M${cx - r * 0.07} ${cy - r * (len - 0.15)} L${cx} ${cy - r * len} L${cx + r * 0.07} ${cy - r * (len - 0.15)}Z`} fill={color} /></g>;
  };
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={rim} strokeWidth={r * 0.1} />
      {shade > 0 && sector(shade)}
      {Array.from({ length: 60 }, (_, i) => {
        const [x1, y1] = at(cx, cy, r * 0.92, i / 60);
        const [x2, y2] = at(cx, cy, r * (i % 5 ? 0.88 : 0.83), i / 60);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={r * (i % 5 ? 0.012 : 0.024)} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = at(cx, cy, r * 0.71, (i + 1) / 12);
        return <g key={i}>{now === i + 1 && <circle cx={x} cy={y} r={r * 0.14} fill="#ffd54a" />}<text x={x} y={y + r * 0.075} textAnchor="middle" fontSize={r * 0.21} fontWeight={700} fill={INK}>{num(i + 1)}</text></g>;
      })}
      {Array.from({ length: fives }, (_, i) => {
        const [x1, y1] = at(cx, cy, r * 1.07, i / 12);
        const [x2, y2] = at(cx, cy, r * 1.07, (i + 1) / 12);
        const [qx, qy] = at(cx, cy, r * 1.3, (i + 0.5) / 12);
        const [tx, ty] = at(cx, cy, r * 1.27, (i + 1) / 12);
        return <g key={i}><path d={`M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`} fill="none" stroke={INK} strokeWidth={r * 0.016} /><text x={tx} y={ty + r * 0.06} textAnchor="middle" fontSize={r * 0.18} fontWeight={700} fill={BLUE}>{num((i + 1) * 5)}</text></g>;
      })}
      {hour && arrow((h % 12) / 12 + m / 720, 0.4, 0.045, RED)}
      {hand && arrow(m / 60, 0.6, 0.035, handColor)}
      <circle cx={cx} cy={cy} r={r * 0.05} fill={INK} />
    </g>
  );
}

const label = (h: number, m: number) => `ساعة عقارب: ${clockText(h, m)}`;
/** ساعة وحدها. draw: عقرب الدقائق يظهر أخضر مع الخطوة التي مفتاحها n{draw} */
export function ClockPic({ h, m, rim, shade, draw, both, fives }: { h: number; m: number; rim?: string; shade?: boolean; draw?: number; /** العقربان يظهران معًا */ both?: boolean; fives?: number }) {
  const { activeHl } = useSlide();
  const on = draw === undefined || activeHl.has(`n${draw}` as HlKey);
  const pad = fives ? 60 : 8;
  return (
    <svg className="bkclock" viewBox={`${-pad} ${-pad} ${200 + pad * 2} ${200 + pad * 2}`} role="img" aria-label={draw === undefined ? label(h, m) : 'ساعة ينقصها عقرب الدقائق'}>
      <Face cx={100} cy={100} r={94} h={h} m={m} rim={rim} shade={shade ? m : 0} hand={on} hour={on || !both} handColor={draw === undefined ? BLUE : GREEN} fives={fives} />
    </svg>
  );
}

/** ساعة رقمية. blank: خانتان تُكتبان بالخطوات */
export const Digital = ({ h, m, rim = RIMS[4], blank }: { h: number; m: number; rim?: string; blank?: boolean }) => (
  <span className="bkdigi" dir="ltr" style={{ borderColor: rim }}>{blank ? <><BookFill>{num(h)}</BookFill><i>:</i><BookFill>{two(m)}</BookFill></> : clockText(h, m)}</span>
);
/** «السَّاعَةُ: ……» ثم الوقت بالكلمات أو بالرقم */
export const ClockIcon = () => <svg className="bkico" viewBox="0 0 60 60" role="img" aria-label="ساعة التعلّم"><circle cx={30} cy={30} r={27} fill="#f7c51e" stroke="#c8900a" strokeWidth={4} /><path d="M30 30 L12 24" stroke={RED} strokeWidth={5} strokeLinecap="round" /><path d="M30 30 L50 34" stroke={BLUE} strokeWidth={4} strokeLinecap="round" /></svg>;

interface ClockQ { n: number; h: number; m: number; rim?: number }
/**
 * صف ساعات كما في الصفحة.
 * hour: «الساعة ٩» · words: «الساعة: التاسعة والنصف» · time: ١٢ : ٢٠ · digital: يُكتب الوقت في الساعة الرقمية · draw: الوقت معطى ونرسم عقرب الدقائق
 */
export function BookClocks({ items, kind, shade, time }: { items: ClockQ[]; kind: 'hour' | 'words' | 'time' | 'digital' | 'draw'; shade?: boolean; time?: number }) {
  const q0 = useQnum();
  return (
    <>
      <div className={`bkclocks ${kind} c${items.length}`}>
        {items.map((q, i) => {
          const rim = RIMS[q.rim ?? i % RIMS.length];
          return (
            <div key={q.n} className="bkitem" data-qnum={q0(q.n)}>
              <BookNum n={q.n} />
              <div>
                <ClockPic h={q.h} m={q.m} rim={rim} shade={shade} draw={kind === 'draw' ? q.n : undefined} />
                {kind === 'hour' && <p>السَّاعَةُ <u><BookFill>{num(q.h)}</BookFill></u></p>}
                {kind === 'words' && <p className="w">السَّاعَةُ: <u><BookFill>{timeWords(q.h, q.m)}</BookFill></u></p>}
                {kind === 'time' && <p dir="ltr"><u><BookFill>{num(q.h)}</BookFill></u> : <u><BookFill>{two(q.m)}</BookFill></u></p>}
                {kind === 'digital' && <Digital h={q.h} m={q.m} rim={rim} blank />}
                {kind === 'draw' && <><Digital h={q.h} m={q.m} rim={rim} /><p className="say"><BookFill hl={[`n${q.n}` as HlKey]}>إِلَى {num(q.m / 5 || 12)}</BookFill></p></>}
              </div>
            </div>
          );
        })}
      </div>
      <Ctrls><NextButton />{time && <TimerButton sec={time} />}</Ctrls>
    </>
  );
}

/* ---------- الأداة ---------- */

const KIND: Record<number, [string, (h: number, m: number) => string]> = {
  60: ['الْوَقْتُ بِالسَّاعَاتِ', (h) => `عَقْرَبُ السَّاعَاتِ عِنْدَ **${num(h)}**، وَعَقْرَبُ الدَّقَائِقِ عِنْدَ **١٢**`],
  30: ['الْوَقْتُ بِنِصْفِ السَّاعَةِ', (h, m) => (m ? `عَقْرَبُ الدَّقَائِقِ عِنْدَ **٦**، وَعَقْرَبُ السَّاعَاتِ بَيْنَ **${num(h)}** وَ**${num((h % 12) + 1)}**` : `عَقْرَبُ الدَّقَائِقِ عِنْدَ **١٢**`)],
  15: ['الْوَقْتُ بِرُبْعِ السَّاعَةِ', (_, m) => (m ? `عَقْرَبُ الدَّقَائِقِ عِنْدَ **${num(m / 5)}**: مَرَّتْ **${num(m)}** دَقِيقَةً` : `عَقْرَبُ الدَّقَائِقِ عِنْدَ **١٢**: سَاعَةٌ كَامِلَةٌ`)],
  5: ['نَعُدُّ خَمْسَاتٍ', (_, m) => (m ? `نَعُدُّ خَمْسَاتٍ مِنْ ١٢ إِلَى ${num(m / 5)}: **${num(m)}** ${m <= 10 ? 'دَقَائِقَ' : 'دَقِيقَةً'}` : 'عَقْرَبُ الدَّقَائِقِ عِنْدَ **١٢**')],
};
/** المعلم يحرّك العقربين (أو يضغط على رقم في الساعة)، ثم يكشف القراءة. step: كم دقيقة يتحرك عقرب الدقائق */
export function ClockTool({ h: h0, m: m0, step }: { h: number; m: number; step: 60 | 30 | 15 | 5 }) {
  const [{ h, m, k }, set] = useState({ h: h0, m: m0, k: 0 });
  const go = (total: number) => {
    const t = ((total % 720) + 720) % 720;
    set({ h: Math.floor(t / 60) || 12, m: t % 60, k: 0 });
  };
  const now = (h % 12) * 60 + m;
  const reveal = () => (set({ h, m, k: 1 }), sAns());
  useRemoteWidget(
    () => ({
      title: 'الساعة', info: k ? clockText(h, m) : 'كم الساعة؟',
      steppers: [{ key: 'h', label: 'عقرب الساعات', value: h, min: 1, max: 12 }, ...(step < 60 ? [{ key: 'm', label: 'عقرب الدقائق', value: m, min: 0, max: 60 - step, step }] : [])],
      buttons: [{ key: 'k', label: 'نقرأ الوقت', disabled: k === 1 }, { key: 'n', label: 'وقت جديد' }],
    }),
    (key, v) => {
      if (key === 'h' && v !== undefined) set({ h: Math.max(1, Math.min(12, v)), m, k: 0 });
      else if (key === 'm' && v !== undefined) go((h % 12) * 60 + (v > m ? m + step : v < m ? m - step : m));
      else if (key === 'k') reveal();
      else if (key === 'n') rand();
    },
    [h, m, k],
  );
  const rand = () => set({ h: 1 + Math.floor(Math.random() * 12), m: step === 60 ? 0 : step * Math.floor(Math.random() * (60 / step)), k: 0 });
  const tap = (i: number) => (step === 60 ? set({ h: i, m: 0, k: 0 }) : (i * 5) % step === 0 && set({ h, m: (i * 5) % 60, k: 0 }));
  return (
    <div className="x5 subtool clktool">
      <div>
        <svg viewBox="0 0 560 560" role="group" aria-label="ساعة العقارب">
          <Face cx={280} cy={280} r={step === 5 ? 196 : 244} h={h} m={m} rim={RIMS[2]} shade={step < 60 && k ? m : 0} fives={step === 5 && k ? m / 5 : 0} />
          {Array.from({ length: 12 }, (_, i) => {
            const [x, y] = at(280, 280, (step === 5 ? 196 : 244) * 0.68, (i + 1) / 12);
            return <circle key={i} cx={x} cy={y} r={34} fill="#fff" fillOpacity={0} className="stpm" onClick={() => tap(i + 1)} />;
          })}
        </svg>
        <div className="clkside">
          <Step2 label="عَقْرَبُ السَّاعَاتِ" value={num(h)} off={[false, false]} on={(by) => set({ h: ((h - 1 + by + 12) % 12) + 1, m, k: 0 })} />
          {step < 60 && <Step2 label="عَقْرَبُ الدَّقَائِقِ" value={num(m / 5 || 12)} off={[false, false]} on={(by) => go(now + by * step)} />}
          <div className={'clkread' + (k ? '' : ' off')} aria-live="polite">
            <Digital h={h} m={m} rim={RIMS[2]} />
            <b>السَّاعَةُ {timeWords(h, m)}</b>
            <span>{rich(KIND[step][1](h, m))}</span>
          </div>
          <div className="hopx-ctrl">
            <Btn primary on={reveal} off={k === 1}>نَقْرَأُ الْوَقْتَ</Btn>
            <Btn on={rand}>وَقْتٌ جَدِيدٌ</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

/** صفحة «أستعد» للصف الثاني فيها ساعة ونص بجانبها */
export const BookSide = ({ pic, children }: { pic: ReactNode; children: ReactNode }) => <div className="bkside"><div>{children}</div><div>{pic}</div></div>;
