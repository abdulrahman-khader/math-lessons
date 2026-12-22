import { useEffect, useRef, useState, type ReactNode } from 'react';
import { num } from '../digits';
import { sAns, sBad } from '../sound';
import VOICE from '../voice/digits';
import { ease, hush, lerp, preloadVoices, rich, speak } from './Clip';
import { Character, Digit } from './DigitPeople';
import { tensText } from './Fingers';
import { useRemoteWidget } from './Primary';

/*
 * أداتان للطرح بإعادة التجميع، يغيّر المعلم أرقامهما من السبورة أو الجوال:
 * SubBlocks: المكعبات والمسألة المكتوبة معًا، فكّ العشرة ينقل مكعباتها إلى الآحاد ويغيّر الأرقام المكتوبة في اللحظة نفسها.
 * TalkingDigits: الأرقام نفسها تتكلم: المطروح يطلب، والآحاد تقول أكفي أو لا أكفي، والعشرات تعطي وتقول كم صارت.
 */

const TENS = '#8E44AD';
const ONES = '#E8793A';
const SUB = '#C62A1C';
const GOOD = '#1E8A4C';
const INK = '#1d1d1d';

const T = (n: number) => Math.floor(n / 10);
const O = (n: number) => n % 10;
const tensT = (n: number) => (n === 0 ? 'لَا عَشَرَاتِ' : tensText(n));
const onesT = (n: number) => (n === 0 ? 'لَا آحَادَ' : n === 1 ? 'وَاحِدٌ' : n === 2 ? 'اثْنَانِ' : `${num(n)} ${n > 10 ? 'آحَادًا' : 'آحَادٍ'}`);
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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

/** زرّا + و− بجانب رقم داخل الرسم */
function PlusMinus({ x, y, k, pair }: { x: number; y: number; k: Key; pair: Pair }) {
  const [v, min, max] = pair.range[k];
  const color = k[1] === 't' ? TENS : ONES;
  const one = (d: 1 | -1) => {
    const off = d > 0 ? v >= max : v <= min;
    const cy = y - d * 34;
    const go = () => !off && pair.set(k, v + d);
    return (
      <g
        className="stpm" role="button" tabIndex={off ? -1 : 0} aria-disabled={off} aria-label={`${d > 0 ? 'زيادة' : 'إنقاص'} ${NAMES[k]}`} opacity={off ? 0.25 : 1}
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

const Btn = ({ children, on, off, primary }: { children: ReactNode; on: () => void; off?: boolean; primary?: boolean }) => (
  <button type="button" className={'btn' + (primary ? ' primary' : '')} disabled={off} onClick={(e) => (e.currentTarget.blur(), on())}>
    {children}
  </button>
);

const Txt = ({ x, y, size, color = INK, children }: { x: number; y: number; size: number; color?: string; children: ReactNode }) => (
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
    setBroke(true);
    setMsg([`مَا زَالَ مَعَنَا **${num(a)}**: ${tensT(T(a) - 1)} وَ${onesT(O(a) + 10)}`]);
  };
  const takeOnes = () => {
    if (onesDone) return;
    if (o < bo) {
      sBad();
      return setMsg([`${onesT(o)}، وَنَطْرَحُ ${num(bo)}: **لَا تَكْفِي!**`, true]);
    }
    if (broke && !need) return setMsg(['كَانَتِ الْآحَادُ تَكْفِي، نُعِيدُ الْعَشَرَةَ أَوَّلًا', true]);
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
        {finished && tensLeft > 0 && <g className="stpop">{n(TX, 490, tensLeft, GOOD)}</g>}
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

/** جمل الصوت بترتيب scripts/voice.mjs --digits: [أول رقم، آخر رقم] لكل مجموعة */
const GROUPS = { ask: [0, 9], enough: [1, 9], short: [0, 8], give: [1, 9], got: [0, 8], take: [0, 9], askT: [1, 9], takeT: [0, 9], stay: [1, 9] } as const;
type Say = keyof typeof GROUPS;
function voiceOf(g: Say, n: number) {
  let at = 0;
  for (const k of Object.keys(GROUPS) as Say[]) {
    if (k === g) return VOICE[at + n - GROUPS[k][0]];
    at += GROUPS[k][1] - GROUPS[k][0] + 1;
  }
}

type Who = 'at' | 'ao' | 'bt' | 'bo';
interface Line {
  kind: Say | 'done';
  who?: Who;
  /** الرقم الذي تُختار به جملة الصوت */
  n: number;
  text: string;
}

/** ما تقوله الأرقام في a − b بالترتيب، كل جملة بضغطة */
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

const DUR = 1500;

/** أرقام المسألة شخصيات تتكلم؛ «التالي» تشغّل جملة، وأي رقم يتغير بزرّي + و− */
export function TalkingDigits({ a: a0, b: b0 }: { a: number; b: number }) {
  const root = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const [step, setStep] = useState(-1);
  const [talking, setTalking] = useState(false);
  const [now, setNow] = useState(0);
  const t0 = useRef(0);
  const stop = () => {
    run.current++;
    hush();
    setTalking(false);
  };
  const reset = () => {
    stop();
    setStep(-1);
  };
  const pair = usePair(a0, b0, reset);
  const { a, b } = pair;
  const lines = script(a, b);
  const cur = lines[step];

  useEffect(() => preloadVoices(VOICE), []);
  // يسكت إذا غادر المعلم الشريحة
  useEffect(() => {
    const sec = root.current?.closest('section.slide');
    if (!sec) return;
    const mo = new MutationObserver(() => !sec.classList.contains('active') && run.current && stop());
    mo.observe(sec, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  // الساعة تعمل ما دام رقم يتكلم أو يتحرك فقط
  useEffect(() => {
    if (step < 0 || still()) return;
    let raf = requestAnimationFrame(function frame(x) {
      setNow(x);
      if (talking || x - t0.current < DUR + 100) raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [step, talking]);

  const play = async (i: number) => {
    const line = lines[i];
    if (!line) return;
    const id = ++run.current;
    hush();
    t0.current = performance.now();
    setNow(t0.current);
    setStep(i);
    if (line.kind === 'done') {
      setTalking(false);
      return sAns();
    }
    const v = voiceOf(line.kind, line.n);
    if (!v) return;
    setTalking(true);
    await speak(v.src, v.d);
    if (id === run.current) setTalking(false);
  };
  const next = () => play(step + 1);
  const again = () => play(step);
  const last = step >= lines.length - 1;

  useRemoteWidget(
    () => ({
      title: 'الأرقام المتكلمة',
      info: `${num(a)} − ${num(b)}`,
      steppers: pair.steppers,
      buttons: [
        { key: 'next', label: 'التالي', disabled: last },
        { key: 'again', label: 'أعد الجملة', disabled: step < 0 },
        { key: 'reset', label: 'من البداية' },
      ],
    }),
    (k, v) => {
      if (v !== undefined && k in NAMES) pair.set(k as Key, v);
      else if (k === 'next') void next();
      else if (k === 'again') void again();
      else if (k === 'reset') reset();
    },
    [a, b, step],
  );

  const p = still() ? 1 : Math.max(0, Math.min(1, (now - t0.current) / DUR));
  /** تقدّم حركة الجملة kind: ٠ لم تأتِ، ١ انتهت؛ [من، إلى] جزء منها */
  const at = (kind: Line['kind'], from = 0, to = 1) => {
    const i = lines.findIndex((l) => l.kind === kind);
    if (i < 0 || step < i) return 0;
    return step > i ? 1 : ease(Math.max(0, Math.min(1, (p - from) / (to - from))));
  };
  const s = now / 1000;
  const says = (w: Who) => talking && cur?.who === w;
  const hop = (w: Who) => (says(w) && !still() ? -Math.abs(Math.sin(s * 6)) * 10 : 0);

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
  // العشرات صفرًا لا تُكتب في الجواب
  const hideT = done && tv === 0;
  return (
    <div className="x5 subtool" ref={root}>
      <svg viewBox="0 0 1400 540" className="stsvg" role="img" aria-label={`${num(a)} − ${num(b)}`}>
        <rect x={TX - 150} y={6} width={300} height={528} rx={24} fill={TENS} opacity={0.08} />
        <rect x={OX - 150} y={6} width={300} height={528} rx={24} fill={ONES} opacity={0.1} />
        <Txt x={TX} y={522} size={30} color={TENS}>عَشَرَاتٌ</Txt>
        <Txt x={OX} y={522} size={30} color={ONES}>آحَادٌ</Txt>
        {gave && !done && old(TX - 112, T(a), TENS)}
        {joined && !done && old(OX + 118, O(a), ONES)}
        {!hideT && (
          <Character x={TX} y={ty} half={50} size={S} lift={58} now={s} talk={says('at')} give={at('give', 0, 0.4) * (1 - at('got', 0, 0.4))} look={1} seed={1.3}>
            {digits(TX, ty, tv, done ? GOOD : TENS, S)}
          </Character>
        )}
        <Character x={OX} y={oy} half={wide ? 88 : 50} size={S} lift={58} now={s} talk={says('ao')} sad={sad} look={-1} seed={0.4}>
          {digits(OX, oy, ov, done ? GOOD : ONES, S)}
        </Character>
        {bt > 0 && under('bt', TX, bt, 'takeT')}
        {under('bo', OX, bo, bo ? 'take' : 'done')}
        {split > 0.01 && !joined && <g opacity={split}>{digits(pieceX, lerp(138, Y, fly), 10, TENS, pieceS)}</g>}
        {!done && <path d="M1032 440 h44" stroke={SUB} strokeWidth={10} strokeLinecap="round" />}
        <PlusMinus x={330} y={200} k="at" pair={pair} />
        <PlusMinus x={1130} y={200} k="ao" pair={pair} />
        <PlusMinus x={330} y={440} k="bt" pair={pair} />
        <PlusMinus x={1130} y={440} k="bo" pair={pair} />
      </svg>
      <div className="fcap" aria-live="polite">
        <span>{rich(cur ? cur.text : `**${num(a)}** − **${num(b)}**: مَاذَا سَتَقُولُ الْأَرْقَامُ؟`)}</span>
      </div>
      <div className="hopx-ctrl">
        <Btn primary on={() => void next()} off={last}>التَّالِي</Btn>
        <Btn on={() => void again()} off={step < 0}>نُعِيدُ الْجُمْلَةَ</Btn>
        <Btn on={reset}>مِنَ الْبِدَايَةِ</Btn>
      </div>
    </div>
  );
}
