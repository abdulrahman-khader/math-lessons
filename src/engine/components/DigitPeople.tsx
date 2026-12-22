import type { ReactNode } from 'react';
import { lerp } from './Clip';

/* الأرقام المتكلمة: رقم له عينان ويدان وفم. يستعملها مقطع ٦-٦ وأداة TalkingDigits. */

const INK = '#1d1d1d';
const GLOVE = '#CFE8FF';
const BIG = 185;

/** رقم كبير بحدّ أسود، مركزه x وسطره y؛ s يكبّره أو يصغّره حول وسطه */
export function Digit({ x, y, ch, color, size = BIG, op = 1, s = 1 }: { x: number; y: number; ch: string; color: string; size?: number; op?: number; s?: number }) {
  if (op <= 0.01 || s <= 0.01) return null;
  const cy = y - size * 0.35;
  return (
    <text
      x={x} y={y} opacity={op} fontSize={size} textAnchor="middle" fontWeight={800} fill={color} direction="ltr"
      stroke={INK} strokeWidth={size * 0.045} strokeLinejoin="round" paintOrder="stroke"
      transform={`translate(${x} ${cy}) scale(${s}) translate(${-x} ${-cy})`}
    >
      {ch}
    </text>
  );
}

/** يد بقفاز: ذراع رفيعة بحدّ، وكفّ مدورة بأصابع */
function Arm({ from, to, op = 1 }: { from: [number, number]; to: [number, number]; op?: number }) {
  const d = `M${from[0]} ${from[1]} Q${(from[0] + to[0]) / 2} ${Math.max(from[1], to[1]) + 20} ${to[0]} ${to[1]}`;
  return (
    <g opacity={op}>
      <path d={d} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={d} stroke={GLOVE} strokeWidth={8} fill="none" strokeLinecap="round" />
      {[[-11, -12], [0, -16], [11, -12]].map(([dx, dy], i) => (
        <ellipse key={i} cx={to[0] + dx} cy={to[1] + dy} rx={6} ry={10} fill={GLOVE} stroke={INK} strokeWidth={3} />
      ))}
      <circle cx={to[0]} cy={to[1]} r={16} fill={GLOVE} stroke={INK} strokeWidth={3.5} />
    </g>
  );
}

/**
 * الشخصية حول رقم: عينان كبيرتان متلاصقتان فوقه، ويدان من جانبيه.
 * talk: يقفز ويلوّح ويفتح فمه. give: يمدّ يده نحو الآحاد. sad: جفنان نصف مغمضين.
 */
export function Character({ x, y, half, talk, now, sad, give = 0, look = 0, up = 0, op = 1, seed = 0, size = BIG, lift = 0, children }: { /** يرفع الوجه فوق الرقم فلا يغطيه */ lift?: number; children?: ReactNode; x: number; y: number; half: number; talk?: boolean; now: number; sad?: boolean; give?: number; look?: number; up?: number; op?: number; seed?: number; size?: number }) {
  if (op <= 0.01) return null;
  const k = size / BIG;
  const blink = (now + seed) % 3.9 < 0.13;
  const top = y - size * 0.8 - lift;
  const mid = y - size * 0.38;
  const wave = talk ? Math.sin(now * 7 + seed) * 22 : Math.sin(now * 2 + seed) * 4;
  // الفم: مفتوح يتحرك مع الكلام، وإلا ابتسامة (أو حزن)، أبيض بحدّ أسود فيظهر فوق أي رقم
  const open = talk ? 16 + Math.abs(Math.sin(now * 13)) * 26 : 0;
  const my = top + 58 * k;
  // اليد اليمنى (جهة الآحاد) تلوّح مع الكلام أو تمتد لتعطي، واليسرى ترتاح
  const rHand: [number, number] = give > 0 ? [lerp(x + half + 50, x + half + 120, give), lerp(mid + 30, mid - 40, give)] : talk ? [x + half + 60, mid - 70 + wave] : [x + half + 40, mid + 60 + wave];
  const lHand: [number, number] = [x - half - 40, mid + 60 - wave * 0.5];
  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={top} rx={22 * k} ry={30 * k} fill="#fff" stroke={INK} strokeWidth={4} />
      {blink ? (
        <path d={`M${cx - 18 * k} ${top} L${cx + 18 * k} ${top}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      ) : (
        <>
          <circle cx={cx + (6 + look * 6) * k} cy={top + (6 - up * 14) * k} r={9 * k} fill={INK} />
          {sad && <path d={`M${cx - 22 * k} ${top - 4 * k} Q${cx} ${top - 34 * k} ${cx + 22 * k} ${top - 4 * k}Z`} fill="#f0d9c4" stroke={INK} strokeWidth={4} />}
        </>
      )}
    </g>
  );
  return (
    <g opacity={op}>
      <Arm from={[x - half + 10, mid]} to={lHand} />
      <Arm from={[x + half - 10, mid]} to={rHand} />
      {/* الرقم بين اليدين والوجه، فيظهر الوجه فوقه */}
      {children}
      {eye(x - 20 * k)}
      {eye(x + 22 * k)}
      {talk ? (
        <g>
          <ellipse cx={x + 1} cy={my} rx={28 * k} ry={(open * k) / 2} fill="#6b1f1f" stroke={INK} strokeWidth={4} />
          <ellipse cx={x + 1} cy={my + (open * k) / 4} rx={15 * k} ry={(open * k) / 6} fill="#e26a6a" />
        </g>
      ) : sad ? (
        <path d={`M${x - 28 * k} ${my + 14 * k} Q${x} ${my - 18 * k} ${x + 28 * k} ${my + 14 * k} Q${x} ${my - 2 * k} ${x - 28 * k} ${my + 14 * k}Z`} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      ) : (
        <path d={`M${x - 32 * k} ${my - 10 * k} Q${x} ${my + 40 * k} ${x + 32 * k} ${my - 10 * k}Z`} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      )}
    </g>
  );
}
