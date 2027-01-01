import { useMemo, useState, type ReactNode } from 'react';
import { num } from '../digits';
import { sAns, sBad } from '../sound';
import VOICE from '../voice/digits';
import { Story, type Speaker, type StoryLine, type StoryTalk } from './Cartoon';
import { SvgEq, ease, lerp, rich, tw, type VoiceLine } from './Clip';
import { Character, Digit } from './DigitPeople';
import { tensText } from './Fingers';
import { useRemoteWidget } from './Primary';

/*
 * الطرح بإعادة التجميع:
 * SubBlocks: أداة يغيّر المعلم أرقامها من السبورة أو الجوال: المكعبات والمسألة المكتوبة معًا، فكّ العشرة ينقل مكعباتها إلى الآحاد ويغيّر الأرقام المكتوبة في اللحظة نفسها.
 * DigitsClip: مقطع من عدة مسائل، الأرقام نفسها تتكلم فيه: المطروح يطلب، والآحاد تقول أكفي أو لا أكفي، والعشرات تعطي وتقول كم صارت.
 */

const TENS = '#8E44AD';
const ONES = '#E8793A';
const SUB = '#C62A1C';
const GOOD = '#1E8A4C';
const INK = '#1d1d1d';

const T = (n: number) => Math.floor(n / 10);
const O = (n: number) => n % 10;
const tensT = (n: number) => (n === 0 ? 'لَا عَشَرَاتِ' : tensText(n));
export const onesT = (n: number) => (n === 0 ? 'لَا آحَادَ' : n === 1 ? 'وَاحِدٌ' : n === 2 ? 'اثْنَانِ' : `${num(n)} ${n > 10 ? 'آحَادًا' : 'آحَادٍ'}`);

/* ---------- العددان ---------- */

type Key = 'at' | 'ao' | 'bt' | 'bo';
const NAMES: Record<Key, string> = { at: 'عشرات العدد الأول', ao: 'آحاد العدد الأول', bt: 'عشرات المطروح', bo: 'آحاد المطروح' };

/** عددان من رقمين يتغير كل رقم منهما وحده، والمطروح لا يصير أكبر من المطروح منه ولا صفرًا */
function usePair(a0: number, b0: number, reset: () => void) {
  const [[a, b], setPair] = useState([a0, b0]);
  const range: Record<Key, [v: number, min: number, max: number]> = {
    at: [T(a), Math.max(1, Math.ceil((b - O(a)) / 10)), 9],
    ao: [O(a), Math.max(0, b - T(a) * 10), 9],
    bt: [T(b), O(b) === 0 ? 1 : 0, T(a - O(b))],
    bo: [O(b), T(b) === 0 ? 1 : 0, Math.min(9, a - T(b) * 10)],
  };
  const set = (k: Key, v: number) => {
    const [old, min, max] = range[k];
    const n = Math.max(min, Math.min(max, v));
    if (n === old) return;
    const d = (n - old) * (k === 'at' || k === 'bt' ? 10 : 1);
    setPair(k[0] === 'a' ? [a + d, b] : [a, b + d]);
    reset();
  };
  const steppers = (Object.keys(range) as Key[]).map((key) => ({ key, label: NAMES[key], value: range[key][0], min: range[key][1], max: range[key][2], color: key[1] === 't' ? TENS : ONES }));
  return { a, b, range, set, steppers };
}
type Pair = ReturnType<typeof usePair>;

/** زرّا + و− داخل الرسم، أحدهما فوق الآخر */
export function Pm({ x, y, label, value: v, min, max, color, set }: { x: number; y: number; label: string; value: number; min: number; max: number; color: string; set: (v: number) => void }) {
  const one = (d: 1 | -1) => {
    const off = d > 0 ? v >= max : v <= min;
    const cy = y - d * 34;
    const go = () => !off && set(v + d);
    return (
      <g
        className="stpm" role="button" tabIndex={off ? -1 : 0} aria-disabled={off} aria-label={`${d > 0 ? 'زيادة' : 'إنقاص'} ${label}`} opacity={off ? 0.25 : 1}
        onClick={(e) => (e.currentTarget.blur(), go())}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          go();
        }}
      >
        <circle cx={x} cy={cy} r={30} fill="#fff" stroke={color} strokeWidth={4} />
        <path d={`M${x - 13} ${cy} H${x + 13}${d > 0 ? ` M${x} ${cy - 13} V${cy + 13}` : ''}`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <>
      {one(1)}
      {one(-1)}
    </>
  );
}
const PlusMinus = ({ x, y, k, pair }: { x: number; y: number; k: Key; pair: Pair }) => {
  const [value, min, max] = pair.range[k];
  return <Pm x={x} y={y} label={NAMES[k]} value={value} min={min} max={max} color={k[1] === 't' ? TENS : ONES} set={(v) => pair.set(k, v)} />;
};

export const Btn = ({ children, on, off, primary }: { children: ReactNode; on: () => void; off?: boolean; primary?: boolean }) => (
  <button type="button" className={'btn' + (primary ? ' primary' : '')} disabled={off} onClick={(e) => (e.currentTarget.blur(), on())}>
    {children}
  </button>
);

export const Txt = ({ x, y, size, color = INK, children }: { x: number; y: number; size: number; color?: string; children: ReactNode }) => (
  <text x={x} y={y} fontSize={size} textAnchor="middle" fontWeight={800} fill={color} direction="rtl">
    {children}
  </text>
);

/* ---------- المكعبات ---------- */

const C = 26;

/** المكعبات والمسألة المكتوبة معًا: نفك عشرة، ثم نطرح الآحاد، ثم العشرات */
export function SubBlocks({ a: a0, b: b0 }: { a: number; b: number }) {
  const [broke, setBroke] = useState(false);
  const [onesDone, setOnesDone] = useState(false);
  const [tensDone, setTensDone] = useState(false);
  const [msg, setMsg] = useState<[text: string, bad?: boolean] | null>(null);
  const reset = () => {
    setBroke(false);
    setOnesDone(false);
    setTensDone(false);
    setMsg(null);
  };
  const pair = usePair(a0, b0, reset);
  const { a, b } = pair;
  const t = T(a) - (broke ? 1 : 0);
  const o = O(a) + (broke ? 10 : 0);
  const [bt, bo] = [T(b), O(b)];
  const need = O(a) < bo;
  const finished = onesDone && (tensDone || (t === 0 && bt === 0));

  const breakTen = () => {
    if (onesDone) return;
    if (broke) {
      setBroke(false);
      return setMsg([`رَجَعَتِ الْعَشَرَةُ: ${num(a)} = ${tensT(T(a))} وَ${onesT(O(a))}`]);
    }
    if (!need) return setMsg([`${onesT(O(a))}، وَنَطْرَحُ ${num(bo)}: **تَكْفِي!** لَا نَحْتَاجُ أَنْ نَفُكَّ عَشَرَةً`]);
    setBroke(true);
    setMsg([`مَا زَالَ مَعَنَا **${num(a)}**: ${tensT(T(a) - 1)} وَ${onesT(O(a) + 10)}`]);
  };
  const takeOnes = () => {
    if (onesDone) return;
    if (o < bo) {
      sBad();
      return setMsg([`${onesT(o)}، وَنَطْرَحُ ${num(bo)}: **لَا تَكْفِي!**`, true]);
    }
    setOnesDone(true);
    if (t === 0 && bt === 0) sAns();
    setMsg([`الْآحَادُ: ${num(o)} − ${num(bo)} = **${num(o - bo)}**`]);
  };
  const takeTens = () => {
    if (!onesDone || finished) return;
    setTensDone(true);
    sAns();
    setMsg([`الْعَشَرَاتُ: ${num(t)} − ${num(bt)} = **${num(t - bt)}**`]);
  };

  const labels = { br: broke ? 'نُعِيدُهَا عَشَرَةً' : 'نَفُكُّ عَشَرَةً', to: 'نَطْرَحُ الْآحَادَ', tt: 'نَطْرَحُ الْعَشَرَاتِ', re: 'مِنْ جَدِيدٍ' };
  useRemoteWidget(
    () => ({
      title: 'المكعبات',
      info: `${num(a)} − ${num(b)}`,
      steppers: pair.steppers,
      buttons: [
        { key: 'br', label: labels.br, on: broke, disabled: onesDone },
        { key: 'to', label: labels.to, on: onesDone, disabled: onesDone },
        { key: 'tt', label: labels.tt, on: tensDone, disabled: !onesDone || finished },
        { key: 're', label: labels.re },
      ],
    }),
    (k, v) => {
      if (v !== undefined && k in NAMES) pair.set(k as Key, v);
      else if (k === 'br') breakTen();
      else if (k === 'to') takeOnes();
      else if (k === 'tt') takeTens();
      else if (k === 're') reset();
    },
    [a, b, broke, onesDone, tensDone],
  );

  // كل مكعب يُرسم مرة واحدة ويتغير مكانه، فيُرى أن العشرة المفكوكة هي المكعبات نفسها
  const cube = (key: string, x: number, y: number, size: number, color: string, delay: number) => (
    <rect key={key} className="stcube" width={C} height={C} rx={3} fill={color} stroke="#fff" strokeWidth={2.5} style={{ transform: `translate(${x}px, ${y}px) scale(${size / C})`, transitionDelay: `${delay}ms` }} />
  );
  /** مكان مكعب الآحاد رقم j من o: ما نطرحه ينزل إلى «أخذنا» */
  const oneAt = (j: number): [number, number, number] => {
    const left = o - bo;
    if (onesDone && j >= left) return [560 + ((j - left) % 5) * 40, 392 + Math.floor((j - left) / 5) * 44, 32];
    // الآحاد الأولى في صفّيها، والعشرة المفكوكة تحتها في صفّين كاملين
    const k = j < O(a) ? j : j - O(a) + (O(a) > 5 ? 10 : O(a) ? 5 : 0);
    return [570 + (k % 5) * 54, 64 + Math.floor(k / 5) * 62, 42];
  };
  const cubes: ReactNode[] = [];
  for (let k = 0; k < T(a); k++)
    for (let i = 0; i < 10; i++) {
      if (k >= t) {
        const [x, y, s] = oneAt(O(a) + i);
        cubes.push(cube(`t${k}-${i}`, x, y, s, TENS, onesDone ? 0 : i * 45));
      } else {
        const gone = tensDone && k >= t - bt;
        const g = k - (t - bt);
        cubes.push(gone ? cube(`t${k}-${i}`, 90 + g * 40, 374 + i * 14.5, 14.5, TENS, 0) : cube(`t${k}-${i}`, 30 + k * 52, 58 + i * C, C, TENS, 0));
      }
    }
  for (let j = 0; j < O(a); j++) {
    const [x, y, s] = oneAt(j);
    cubes.push(cube(`o${j}`, x, y, s, ONES, 0));
  }

  const TX = 1090;
  const OX = 1210;
  const n = (x: number, y: number, v: number, color: string, size = 92) => <Txt x={x} y={y} size={size} color={color}>{num(v)}</Txt>;
  const tensLeft = t - bt;
  return (
    <div className="x5 subtool">
      <svg viewBox="0 0 1400 540" className="stsvg" role="img" aria-label={`${num(a)} − ${num(b)}: ${tensT(t)} و${onesT(o)}`}>
        <rect x={6} y={6} width={500} height={336} rx={20} fill={TENS} opacity={0.08} />
        <rect x={520} y={6} width={360} height={336} rx={20} fill={ONES} opacity={0.1} />
        <Txt x={256} y={42} size={30} color={TENS}>عَشَرَاتٌ</Txt>
        <Txt x={700} y={42} size={30} color={ONES}>آحَادٌ</Txt>
        <rect x={6} y={358} width={874} height={174} rx={20} fill="none" stroke={SUB} strokeWidth={3} strokeDasharray="12 9" opacity={0.6} />
        <Txt x={820} y={456} size={30} color={SUB}>أَخَذْنَا</Txt>
        {cubes}
        {/* لمس أي عمود يفك عشرة */}
        {!broke && !onesDone && <rect className="stpm" x={24} y={52} width={T(a) * 52} height={274} fill="transparent" onClick={breakTen} />}

        {/* المسألة المكتوبة */}
        <g fill="#fff" strokeWidth={4}>
          <rect x={TX - 46} y={22} width={92} height={86} rx={12} stroke={TENS} />
          <rect x={OX - 46} y={22} width={92} height={86} rx={12} stroke={ONES} />
        </g>
        {broke && (
          <g className="stpop">
            {n(TX, 88, T(a) - 1, TENS, 64)}
            {n(OX, 88, O(a) + 10, ONES, 64)}
          </g>
        )}
        {n(TX, 210, T(a), TENS)}
        {n(OX, 210, O(a), ONES)}
        {broke && [TX, OX].map((x) => <path key={x} d={`M${x - 36} 214 L${x + 36} 142`} stroke={SUB} strokeWidth={7} strokeLinecap="round" />)}
        {bt > 0 && n(TX, 346, bt, INK)}
        {n(OX, 346, bo, INK)}
        <path d="M1273 316 h34" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M1030 384 H1310" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {onesDone && <g className="stpop">{n(OX, 490, o - bo, GOOD)}</g>}
        {finished && <g className="stpop">{n(TX, 490, tensLeft, GOOD)}</g>}
        <PlusMinus x={960} y={180} k="at" pair={pair} />
        <PlusMinus x={1360} y={180} k="ao" pair={pair} />
        <PlusMinus x={960} y={316} k="bt" pair={pair} />
        <PlusMinus x={1360} y={316} k="bo" pair={pair} />
      </svg>
      <div className={'fcap' + (msg?.[1] ? ' bad' : '')} aria-live="polite">
        <span>{rich(msg ? msg[0] : `مَعَنَا **${num(a)}**، وَنُرِيدُ أَنْ نَطْرَحَ **${num(b)}**`)}</span>
      </div>
      <div className="hopx-ctrl">
        <Btn on={breakTen} off={onesDone}>{labels.br}</Btn>
        <Btn on={takeOnes} off={onesDone}>{labels.to}</Btn>
        <Btn on={takeTens} off={!onesDone || finished}>{labels.tt}</Btn>
        <Btn on={reset}>{labels.re}</Btn>
      </div>
    </div>
  );
}

/* ---------- الأرقام المتكلمة ---------- */

/** جمل الصوت بترتيب scripts/voice.mjs --digits (وبعدها جملتا الراوي): [أول رقم، آخر رقم] لكل مجموعة */
const GROUPS = { ask: [0, 9], enough: [1, 9], short: [0, 8], give: [1, 9], got: [0, 8], take: [0, 9], askT: [1, 9], takeT: [0, 9], stay: [1, 9] } as const;
type Say = keyof typeof GROUPS;
function voiceOf(g: Say, n: number): VoiceLine | null {
  let at = 0;
  for (const k of Object.keys(GROUPS) as Say[]) {
    if (k === g) return VOICE[at + n - GROUPS[k][0]];
    at += GROUPS[k][1] - GROUPS[k][0] + 1;
  }
  return null;
}

type Who = 'at' | 'ao' | 'bt' | 'bo';
interface Line {
  kind: Say | 'done';
  who?: Who;
  /** الرقم الذي تُختار به جملة الصوت */
  n: number;
  text: string;
}

/** ما تقوله الأرقام في a − b بالترتيب، جملة جملة */
function script(a: number, b: number): Line[] {
  const [at, ao, bt, bo] = [T(a), O(a), T(b), O(b)];
  const need = ao < bo;
  const t = at - (need ? 1 : 0);
  const o = ao + (need ? 10 : 0);
  const as = (v: number) => `الرَّقْمُ ${num(v)}: `;
  const L: Line[] = [{ kind: 'ask', who: 'bo', n: bo, text: bo ? `${as(bo)}أُرِيدُ أَنْ آخُذَ **${num(bo)}** مِنَ الرَّقْمِ الَّذِي فَوْقِي` : `${as(0)}لَا آخُذُ شَيْئًا` }];
  if (need) {
    L.push({ kind: 'short', who: 'ao', n: ao, text: `${as(ao)}**لَا أَكْفِي!** أَحْتَاجُ عَشَرَةً مِنْ جَارِي` });
    L.push({ kind: 'give', who: 'at', n: at, text: `${as(at)}أُعْطِيكَ **عَشَرَةً**، فَأَصِيرُ **${num(t)}**` });
    L.push({ kind: 'got', who: 'ao', n: ao, text: `${as(ao)}جَاءَتْنِي ١٠، فَصِرْتُ **${num(o)}**. الْآنَ أَكْفِي!` });
  } else if (bo) L.push({ kind: 'enough', who: 'ao', n: ao, text: `${as(ao)}**أَكْفِي!** لَا أَحْتَاجُ عَشَرَةً` });
  if (bo) L.push({ kind: 'take', who: 'ao', n: o - bo, text: `${num(o)} − ${num(bo)} = **${num(o - bo)}**` });
  if (bt) {
    L.push({ kind: 'askT', who: 'bt', n: bt, text: `${as(bt)}أُرِيدُ أَنْ آخُذَ **${tensText(bt)}**`.replace('عَشَرَةٌ وَاحِدَةٌ', 'عَشَرَةً وَاحِدَةً').replace('عَشَرَتَانِ', 'عَشَرَتَيْنِ') });
    L.push({ kind: 'takeT', who: 'at', n: t - bt, text: `${num(t)} − ${num(bt)} = **${num(t - bt)}**` });
  } else if (t) L.push({ kind: 'stay', who: 'at', n: t, text: `${as(t)}لَا يُطْرَحُ مِنِّي شَيْءٌ، فَأَبْقَى **${num(t)}**` });
  L.push({ kind: 'done', n: 0, text: `${num(a)} − ${num(b)} = **${num(a - b)}**` });
  return L;
}

/** حركة كل جملة بالثواني */
const DUR = 1.5;

/** مسألة واحدة: الأرقام شخصيات. step الجملة الحالية، p تقدّم حركتها، s الساعة */
function DigitScene({ a, b, lines, step, p, s, talking }: { a: number; b: number; lines: Line[]; step: number; p: number; s: number; talking: boolean }) {
  const cur = lines[step];
  /** تقدّم حركة الجملة kind: ٠ لم تأتِ، ١ انتهت؛ [من، إلى] جزء منها */
  const at = (kind: Line['kind'], from = 0, to = 1) => {
    const i = lines.findIndex((l) => l.kind === kind);
    if (i < 0 || step < i) return 0;
    return step > i ? 1 : ease(Math.max(0, Math.min(1, (p - from) / (to - from))));
  };
  const says = (w: Who) => talking && cur?.who === w;
  const hop = (w: Who) => (says(w) ? -Math.abs(Math.sin(s * 6)) * 10 : 0);

  const TX = 540;
  const OX = 860;
  const Y = 255;
  const S = 150;
  const YB = 478;
  const SB = 112;
  const [bt, bo] = [T(b), O(b)];
  const need = O(a) < bo;
  const t = T(a) - (need ? 1 : 0);
  const o = O(a) + (need ? 10 : 0);
  // العشرة تخرج من رقم العشرات، ثم تطير إلى الآحاد فتلتصق بها
  const split = at('give', 0.35, 0.9);
  const gave = at('give', 0.35, 0.55) > 0.5;
  const fly = at('got', 0, 0.6);
  const joined = at('got', 0.55, 0.8) > 0.5;
  const took = at('take', 0.35, 0.6) > 0.5;
  const tookT = at('takeT', 0.35, 0.6) > 0.5;
  const done = at('done') > 0.3;
  const tv = tookT ? t - bt : gave ? T(a) - 1 : T(a);
  const ov = took ? o - bo : joined ? O(a) + 10 : O(a);
  const wide = ov > 9;
  const sad = need && !joined && step >= lines.findIndex((l) => l.kind === 'short');
  const pieceX = lerp(lerp(TX, 700, split), OX - 20, fly);
  const pieceS = lerp(60, 92, split);
  const digits = (x: number, y: number, v: number, color: string, size: number) =>
    v > 9 ? (
      <>
        <Digit x={x - size * 0.3} y={y} ch={num(T(v))} color={color} size={size} />
        <Digit x={x + size * 0.3} y={y} ch={num(O(v))} color={color} size={size} />
      </>
    ) : (
      <Digit x={x} y={y} ch={num(v)} color={color} size={size} />
    );
  /** الرقم القديم مشطوبًا بعد أن تغيّر، كما نكتبه في الدفتر */
  const old = (x: number, v: number, color: string) => (
    <g className="stpop">
      <Txt x={x} y={64} size={54} color={color}>{num(v)}</Txt>
      <path d={`M${x - 24} 68 L${x + 24} 22`} stroke={SUB} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  /** رقم مطروح: يصعد إلى الذي فوقه ثم يذهب بما أخذ */
  const under = (w: 'bt' | 'bo', x: number, v: number, kind: 'take' | 'takeT' | 'done') => {
    const op = 1 - at(kind, 0.6, 1);
    if (op <= 0.01) return null;
    const y = YB + hop(w) - at(kind, 0, 0.4) * 40;
    return (
      <Character x={x} y={y} half={42} size={SB} lift={42} now={s} talk={says(w)} up={1} op={op} seed={w === 'bt' ? 1.7 : 2.6}>
        <Digit x={x} y={y} ch={num(v)} size={SB} color={SUB} />
      </Character>
    );
  };
  const ty = Y + hop('at');
  const oy = Y + hop('ao');
  return (
    <>
      <rect x={TX - 150} y={6} width={300} height={528} rx={24} fill={TENS} opacity={0.08} />
      <rect x={OX - 150} y={6} width={300} height={528} rx={24} fill={ONES} opacity={0.1} />
      <Txt x={TX} y={522} size={30} color={TENS}>عَشَرَاتٌ</Txt>
      <Txt x={OX} y={522} size={30} color={ONES}>آحَادٌ</Txt>
      {gave && !done && old(TX - 112, T(a), TENS)}
      {joined && !done && old(OX + 118, O(a), ONES)}
      <Character x={TX} y={ty} half={50} size={S} lift={58} now={s} talk={says('at')} give={at('give', 0, 0.4) * (1 - at('got', 0, 0.4))} look={1} seed={1.3}>
        {digits(TX, ty, tv, done ? GOOD : TENS, S)}
      </Character>
      <Character x={OX} y={oy} half={wide ? 88 : 50} size={S} lift={58} now={s} talk={says('ao')} sad={sad} look={-1} seed={0.4}>
        {digits(OX, oy, ov, done ? GOOD : ONES, S)}
      </Character>
      {bt > 0 && under('bt', TX, bt, 'takeT')}
      {under('bo', OX, bo, bo ? 'take' : 'done')}
      {split > 0.01 && !joined && <g opacity={split}>{digits(pieceX, lerp(138, Y, fly), 10, TENS, pieceS)}</g>}
      {!done && <path d="M1032 440 h44" stroke={SUB} strokeWidth={10} strokeLinecap="round" />}
    </>
  );
}

/** البطاقة الأخيرة: متى نعيد التجميع ومتى لا، بمثال من كل نوع */
function Rule({ op, easy, hard }: { op: number; easy?: [number, number]; hard?: [number, number] }) {
  if (op <= 0.01) return null;
  const card = (y: number, color: string, title: string, text: string, ex?: [number, number]) => (
    <g>
      <rect x={120} y={y} width={1160} height={170} rx={26} fill="#fff" stroke={color} strokeWidth={5} />
      <Txt x={880} y={y + 70} size={46} color={color}>{title}</Txt>
      <Txt x={880} y={y + 135} size={40}>{text}</Txt>
      {ex && <SvgEq x={360} y={y + 110} size={54} parts={[ex[0], '−', ex[1], '=', ex[0] - ex[1]]} />}
    </g>
  );
  return (
    <g opacity={op}>
      <rect x={-300} y={0} width={2000} height={520} fill="#FFF8EC" />
      {card(60, GOOD, 'الْآحَادُ تَكْفِي', 'نَطْرَحُ مُبَاشَرَةً', easy)}
      {card(280, SUB, 'الْآحَادُ لَا تَكْفِي', 'نَأْخُذُ عَشَرَةً مِنَ الْعَشَرَاتِ', hard)}
    </g>
  );
}

/** جملتا الراوي بعد جمل الأرقام في ملف الأصوات */
const VOICE_ASK = VOICE[84];
const VOICE_RULE = VOICE[85];
/** سكتة بين الجمل بالثواني */
const GAP = 0.4;

/**
 * مقطع الأرقام المتكلمة: كل مسألة [المطروح منه، المطروح] تشرحها أرقامها، ثم بطاقة القاعدة.
 * الجمل والأوقات والأصوات تُحسب من المسائل نفسها، فيكفي تغيير الأعداد في examples.
 */
export function DigitsClip({ examples }: { examples: [number, number][] }) {
  const clip = useMemo(() => {
    const lines: StoryLine[] = [];
    const voice: (VoiceLine | null)[] = [];
    /** لكل جملة: رقم مسألتها، ورقمها فيها (−١ سؤال الراوي) */
    const where: [ex: number, step: number][] = [];
    let t = 0;
    const add = (who: Speaker, text: string, v: VoiceLine | null, ex: number, step: number) => {
      lines.push([t, who, text]);
      voice.push(v);
      where.push([ex, step]);
      t += (v?.d ?? 2.2) + GAP;
    };
    const scripts = examples.map(([a, b]) => script(a, b));
    scripts.forEach((ls, ex) => {
      const [a, b] = examples[ex];
      add('n', `**${num(a)}** − **${num(b)}**: هَلْ تَكْفِي الْآحَادُ؟`, VOICE_ASK, ex, -1);
      ls.forEach((l, i) => add(l.kind === 'done' ? 'n' : l.who === 'ao' ? 'boy' : l.who === 'at' ? 'boy2' : 'boy3', l.text, l.kind === 'done' ? null : voiceOf(l.kind, l.n), ex, i));
    });
    const rule = t;
    add('n', 'تَكْفِي الْآحَادُ: نَطْرَحُ مُبَاشَرَةً، لَا تَكْفِي: نَأْخُذُ عَشَرَةً', VOICE_RULE, -1, 0);
    return { lines, voice, where, scripts, rule, duration: Math.ceil(t + 0.5) };
  }, [examples]);
  const needs = ([a, b]: [number, number]) => O(a) < O(b);
  const scene = (t: number, k: StoryTalk) => {
    const [ex, step] = clip.where[k.line];
    const from = clip.lines[k.line][0];
    const e = examples[ex];
    const isDone = !!e && clip.scripts[ex][step]?.kind === 'done';
    return (
      <>
        <rect x={-300} y={0} width={2000} height={520} fill="#FFF8EC" />
        {e && (
          <>
            <g transform="translate(26 0) scale(.963)" opacity={step < 0 ? tw(t, from, from + 0.6) : 1}>
              <DigitScene a={e[0]} b={e[1]} lines={clip.scripts[ex]} step={step} p={Math.max(0, Math.min(1, (t - from) / DUR))} s={k.now} talking={k.talking && k.who !== 'n'} />
            </g>
            <Txt x={190} y={90} size={40}>{`الْمِثَالُ ${num(ex + 1)}`}</Txt>
            <g>
              {examples.map((_, i) => (
                <circle key={i} cx={190 + ((examples.length - 1) / 2 - i) * 40} cy={130} r={11} fill={i <= ex ? ONES : '#E3D8C6'} />
              ))}
            </g>
            {isDone && (
              <g opacity={tw(t, from, from + 0.6)}>
                <SvgEq x={1215} y={230} size={50} parts={[e[0], '−', e[1], '=', { v: e[0] - e[1], color: GOOD }]} />
                <Txt x={1215} y={310} size={38} color={needs(e) ? SUB : GOOD}>{needs(e) ? 'أَعَدْنَا التَّجْمِيعَ' : 'بِلَا إِعَادَةِ تَجْمِيعٍ'}</Txt>
              </g>
            )}
          </>
        )}
        <Rule op={tw(t, clip.rule, clip.rule + 1)} easy={examples.find((x) => !needs(x))} hard={examples.find(needs)} />
      </>
    );
  };
  return <Story voice={clip.voice} duration={clip.duration} lines={clip.lines} scene={scene} />;
}
