import type { ReactNode } from 'react';
import { Story, SvgEq, lerp, tw, type StoryTalk } from '@engine';
import voice from './digits-voice';

/*
 * مقطع الأرقام المتحركة: متى نعيد التجميع ومتى لا. أولًا ٧٨ − ٥ = ٧٣ (الآحاد تكفي فنطرح مباشرة)، ثم ٧٢ − ٥ = ٦٧ (مثال غير أمثلة الكتاب والقصة ومقطع الفكرة والأسئلة).
 * الأرقام نفسها شخصيات (رقم بحدّ أسود وعينين كبيرتين ويدين) تتكلم وتشرح إعادة التجميع خطوة خطوة:
 * ٢ لا يكفي فيطلب عشرة من جاره، و٧ يعطيه عشرة فينقسم إلى ٦ و١٠، وتطير ١٠ إلى الآحاد فتلتصق بالرقم ٢ ويصير ١٢،
 * ثم يأتي ٥ فيأخذ ٥ من ١٢ ويبقى ٧، فيقرأ الصف الأعلى الجواب ٦٧.
 */

const TENS = '#8E44AD';
const ONES = '#E8793A';
const SUB = '#C62A1C';
const GOOD = '#1E8A4C';
const INK = '#1d1d1d';
const GLOVE = '#CFE8FF';
const TX = 560;
const OX = 840;
const ROW = 235;
const BIG = 185;
/** الرقم المطروح ٥: تحت الآحاد كما في الطرح الرأسي */
const FIVE = 130;
const FY = 445;

/** رقم كبير بحدّ أسود، مركزه x وسطره y؛ s يكبّره أو يصغّره حول وسطه */
function Digit({ x, y, ch, color, size = BIG, op = 1, s = 1 }: { x: number; y: number; ch: string; color: string; size?: number; op?: number; s?: number }) {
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
function Character({ x, y, half, talk, now, sad, give = 0, look = 0, up = 0, op = 1, seed = 0, size = BIG, children }: { children?: ReactNode; x: number; y: number; half: number; talk?: boolean; now: number; sad?: boolean; give?: number; look?: number; up?: number; op?: number; seed?: number; size?: number }) {
  if (op <= 0.01) return null;
  const k = size / BIG;
  const blink = (now + seed) % 3.9 < 0.13;
  const top = y - size * 0.8;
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

function sceneB(t: number, s: StoryTalk) {
  const now = s.now;
  const talkOnes = s.talking && s.who === 'boy';
  const talkTens = s.talking && s.who === 'boy2';
  const hop = (on: boolean) => (on ? -Math.abs(Math.sin(now * 6)) * 12 : 0);
  // ٧ يمدّ يده: «أعطيك عشرة»
  const give = tw(t, 19.5, 20.5) * (1 - tw(t, 26, 27));
  // ٧ يهتز ثم ينقسم: تخرج منه عشرة ويبقى ٦
  const tremble = t > 23 && t < 23.6 ? Math.sin(now * 45) * 6 : 0;
  const split = tw(t, 23.4, 24.2);
  const sevenOut = tw(t, 23.4, 23.7);
  const sixIn = tw(t, 23.6, 23.9);
  // العشرة تطير إلى الآحاد، والرقم ٢ يتنحّى لها، ثم يأخذ مكان الصفر فيصير ١٢
  const fly = tw(t, 27.2, 28.8);
  const shove = tw(t, 27.6, 28.6);
  const merge = tw(t, 29, 30);
  // ٥ يصعد، ويأخذ ٥ من ١٢ فيبقى ٧، ثم يذهبان
  const rise = tw(t, 33, 34);
  const twelveOut = tw(t, 34.3, 34.6);
  const sevenIn = tw(t, 34.5, 34.8);
  const away = tw(t, 35.6, 36.8);
  const glow = tw(t, 42, 43);
  const shake = t > 11.3 && t < 12.6 ? Math.sin(now * 40) * 5 : 0;

  const tensCol = glow > 0.5 ? GOOD : TENS;
  const onesCol = glow > 0.5 ? GOOD : ONES;
  const ty = ROW + hop(talkTens);
  const oy = ROW + hop(talkOnes);
  // قطعة العشرة: «١» و«٠» منفصلان حتى يأخذ ٢ مكان الصفر
  const pSize = lerp(lerp(BIG, 120, split), BIG, fly);
  const pX = lerp(TX, OX, fly);
  const pY = lerp(lerp(ROW, 400, split), ROW, fly) - Math.sin(fly * Math.PI) * 60;
  const gap = pSize * 0.3;
  const twoX = lerp(lerp(OX, OX + 150, shove), OX + gap, merge) + shake;
  const onesX = lerp(lerp(OX, OX + 150, shove), OX, merge) + shake;
  // عرض الآحاد: رقم واحد، ثم ١٢ (رقمان)، ثم ٧
  const onesHalf = lerp(lerp(60, 105, merge), 60, sevenIn);

  return (
    <>

      {/* العشرات: ٧ ثم ٦ */}
      <Character x={TX + tremble} y={ty} half={60} now={now} talk={talkTens} give={give} look={1} op={tw(t, 0.3, 1.3)} seed={1.3}>
        <Digit x={TX + tremble} y={ty} ch="٧" color={tensCol} op={1 - sevenOut} />
        <Digit x={TX} y={ty} ch="٦" color={tensCol} op={sixIn} />
      </Character>

      {/* قطعة العشرة الطائرة */}
      {split > 0.01 && (
        <g opacity={split}>
          <Digit x={pX - gap} y={pY} ch="١" size={pSize} color={merge > 0.5 ? onesCol : TENS} op={1 - twelveOut} />
          <Digit x={pX + gap} y={pY} ch="٠" size={pSize} color={TENS} op={1 - merge} s={1 - merge * 0.6} />
        </g>
      )}

      {/* الآحاد: ٢ ثم ١٢ ثم ٧ */}
      <Character x={onesX} y={oy} half={onesHalf} now={now} talk={talkOnes} sad={t > 11 && t < 27} look={-1} op={tw(t, 0.6, 1.6)}>
        {twelveOut < 1 && <Digit x={twoX} y={oy} ch="٢" color={onesCol} op={1 - twelveOut} />}
        <Digit x={OX} y={oy} ch="٧" color={onesCol} op={sevenIn} />
      </Character>
      {/* − ٥ تحت الآحاد: يصعد فيأخذ ٥ من ١٢ ويذهب */}
      <Five t={t} s={s} inAt={1.8} rise={rise} away={away} />

      {/* الجواب */}
      <g opacity={glow}>
        <SvgEq x={1190} y={300} size={58} parts={[72, '−', 5, '=', { v: 67, color: GOOD }]} />
      </g>
    </>
  );
}

/**
 * الرقم ٥ المطروح، تحت الآحاد بإشارة − عن يمينه، ينظر إلى الرقم فوقه ويتكلم.
 * rise: يصعد إلى الرقم فوقه ليأخذ منه، away: يذهب بما أخذ.
 */
function Five({ t, s, inAt, rise, away }: { t: number; s: StoryTalk; inAt: number; rise: number; away: number }) {
  const fiveIn = tw(t, inAt, inAt + 1);
  const op = fiveIn * (1 - away);
  if (op <= 0.01) return null;
  const talk = s.talking && s.who === 'boy3';
  const hop = talk ? -Math.abs(Math.sin(s.now * 6)) * 10 : 0;
  const x = OX + away * 420;
  const y = FY + hop + (1 - fiveIn) * 80 - rise * 45;
  return (
    <g opacity={op}>
      <text x={OX + 112} y={FY - 30} fontSize={90} textAnchor="middle" fontWeight={800} fill={SUB} opacity={1 - rise}>−</text>
      <Character x={x} y={y} half={42} size={FIVE} now={s.now} talk={talk} up={1} op={1} seed={2.6}>
        <Digit x={x} y={y} ch="٥" size={FIVE} color={SUB} />
      </Character>
    </g>
  );
}

/** المنزلتان: عشرات وآحاد */
const Places = ({ op }: { op: number }) => (
  <g opacity={op}>
    <rect x={TX - 140} y={14} width={280} height={490} rx={24} fill={TENS} opacity={0.08} />
    <rect x={OX - 140} y={14} width={280} height={490} rx={24} fill={ONES} opacity={0.1} />
    <text x={TX} y={496} fontSize={32} textAnchor="middle" fontWeight={800} fill={TENS} direction="rtl">عَشَرَاتٌ</text>
    <text x={OX} y={496} fontSize={32} textAnchor="middle" fontWeight={800} fill={ONES} direction="rtl">آحَادٌ</text>
  </g>
);

/** الجزء الأول: ٧٨ − ٥، الرقم ٨ يكفي فلا نحتاج عشرة */
function sceneA(t: number, s: StoryTalk) {
  const now = s.now;
  const talkOnes = s.talking && s.who === 'boy';
  const talkTens = s.talking && s.who === 'boy2';
  const hop = (on: boolean) => (on ? -Math.abs(Math.sin(now * 6)) * 12 : 0);
  const rise = tw(t, 15.2, 16);
  const eightOut = tw(t, 16.2, 16.5);
  const threeIn = tw(t, 16.4, 16.7);
  const away = tw(t, 17.5, 18.6);
  const glow = tw(t, 20, 21);
  const tensCol = glow > 0.5 ? GOOD : TENS;
  const onesCol = glow > 0.5 ? GOOD : ONES;
  const ty = ROW + hop(talkTens);
  const oy = ROW + hop(talkOnes);
  return (
    <>
      <Character x={TX} y={ty} half={60} now={now} talk={talkTens} look={1} op={tw(t, 0.3, 1.3)} seed={1.3}>
        <Digit x={TX} y={ty} ch="٧" color={tensCol} />
      </Character>
      <Character x={OX} y={oy} half={60} now={now} talk={talkOnes} look={-1} op={tw(t, 0.6, 1.6)}>
        <Digit x={OX} y={oy} ch="٨" color={onesCol} op={1 - eightOut} />
        <Digit x={OX} y={oy} ch="٣" color={onesCol} op={threeIn} />
      </Character>
      <Five t={t} s={s} inAt={1.5} rise={rise} away={away} />
      <g opacity={glow}>
        <SvgEq x={1190} y={300} size={58} parts={[78, '−', 5, '=', { v: 73, color: GOOD }]} />
      </g>
    </>
  );
}

/** البطاقة الأخيرة: متى نعيد التجميع ومتى لا */
function Rule({ op }: { op: number }) {
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      <rect x={-300} y={0} width={2000} height={520} fill="#FFF8EC" />
      <rect x={120} y={60} width={1160} height={170} rx={26} fill="#fff" stroke={GOOD} strokeWidth={5} />
      <text x={850} y={130} fontSize={46} textAnchor="middle" fontWeight={800} fill={GOOD} direction="rtl">الْآحَادُ تَكْفِي</text>
      <text x={850} y={195} fontSize={40} textAnchor="middle" fontWeight={700} fill={INK} direction="rtl">نَطْرَحُ مُبَاشَرَةً</text>
      <SvgEq x={360} y={170} size={58} parts={[78, '−', 5, '=', 73]} />
      <rect x={120} y={280} width={1160} height={170} rx={26} fill="#fff" stroke={SUB} strokeWidth={5} />
      <text x={850} y={350} fontSize={46} textAnchor="middle" fontWeight={800} fill={SUB} direction="rtl">الْآحَادُ لَا تَكْفِي</text>
      <text x={850} y={415} fontSize={40} textAnchor="middle" fontWeight={700} fill={INK} direction="rtl">نَأْخُذُ عَشَرَةً مِنَ الْعَشَرَاتِ</text>
      <SvgEq x={360} y={390} size={58} parts={[72, '−', 5, '=', 67]} />
    </g>
  );
}

/** بداية الجزء الثاني (٧٢ − ٥) وبطاقة القاعدة، بثواني المقطع */
const B = 24;
const RULE = B + 47;

function scene(t: number, s: StoryTalk) {
  const outA = tw(t, B - 0.8, B);
  return (
    <>
      <rect x={-300} y={0} width={2000} height={520} fill="#FFF8EC" />
      <Places op={tw(t, 0, 1)} />
      {t < B && <g opacity={1 - outA}>{sceneA(t, s)}</g>}
      {t >= B && sceneB(t - B, s)}
      <Rule op={tw(t, RULE, RULE + 1)} />
    </>
  );
}

export const DigitsClip = () => (
  <Story
    voice={voice}
    duration={78}
    scene={scene}
    lines={[
      [0, 'n', '**٧٨** − ٥: هَلْ تَكْفِي الْآحَادُ؟'],
      [5, 'boy3', 'الرَّقْمُ ٥: أُرِيدُ أَنْ آخُذَ **٥** مِنَ الرَّقْمِ ٨ الَّذِي فَوْقِي'],
      [10, 'boy', 'الرَّقْمُ ٨: أَنَا أَكْبَرُ مِنْ ٥، فَأَكْفِي! لَا أَحْتَاجُ عَشَرَةً'],
      [15, 'boy', 'الرَّقْمُ ٨: ٨ − ٥ = **٣**'],
      [19, 'boy2', 'الرَّقْمُ ٧: وَأَبْقَى **٧**، فَالْجَوَابُ **٧٣**'],
      [24, 'n', '**٧٢**: الرَّقْمُ ٧ فِي الْعَشَرَاتِ، وَالرَّقْمُ ٢ فِي الْآحَادِ'],
      [31, 'boy3', 'الرَّقْمُ ٥: أُرِيدُ أَنْ آخُذَ **٥** مِنَ الرَّقْمِ ٢ الَّذِي فَوْقِي'],
      [35, 'boy', 'الرَّقْمُ ٢: أَنَا **٢** فَقَطْ! لَا أَكْفِي لِنَطْرَحَ ٥'],
      [39, 'boy', 'الرَّقْمُ ٢: أَحْتَاجُ **عَشَرَةً** مِنْ جَارِي فِي الْعَشَرَاتِ'],
      [43, 'boy2', 'الرَّقْمُ ٧: أَنَا ٧ عَشَرَاتٍ، أُعْطِيكَ **عَشَرَةً** وَاحِدَةً'],
      [47, 'boy2', 'الرَّقْمُ ٧: أَنْقُصُ عَشَرَةً، فَأَصِيرُ **٦**'],
      [51, 'boy', 'الرَّقْمُ ٢: جَاءَتْنِي **١٠**، وَ١٠ + ٢ = **١٢**'],
      [56, 'boy', 'الرَّقْمُ ١٢: الْآنَ أَكْفِي! ١٢ − ٥ = **٧**'],
      [62, 'boy2', 'الرَّقْمُ ٦: لَا يُطْرَحُ مِنِّي شَيْءٌ، فَأَبْقَى **٦**'],
      [66, 'n', '٧٢ − ٥ = **٦٧**'],
      [71, 'n', 'تَكْفِي الْآحَادُ: نَطْرَحُ مُبَاشَرَةً، لَا تَكْفِي: نَأْخُذُ عَشَرَةً'],
    ]}
  />
);
