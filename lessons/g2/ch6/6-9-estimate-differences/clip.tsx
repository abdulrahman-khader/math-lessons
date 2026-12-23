import { BoardRow, Bubble, Character, Digit, Kid, Story, StoryBackdrop, SvgLine, fade, num, tw, type StoryTalk } from '@engine';
import voice from './voice';

/*
 * مقطع فكرة الدرس، كرتوني: ٦٨ − ٢٢ تقريبًا ٥٠ (مثال غير أمثلة الكتاب والقصة).
 * العدد شخصية تقف على خط الأعداد وتقفز إلى أقرب عشرة، ثم نطرح العشرتين.
 */

const LINE_Y = 430;
const X = (i: number) => 330 + i * 74; // موضع العدد i من بداية العشرة، من اليسار
const SIZE = 118;

/** عدد من رقمين بوجه ويدين */
function NumberKid({ x, y, v, color, talk, now, op = 1, up = 0 }: { x: number; y: number; v: number; color: string; talk?: boolean; now: number; op?: number; up?: number }) {
  return (
    <Character x={x} y={y} half={62} size={SIZE} lift={42} talk={talk} now={now} op={op} up={up} seed={v}>
      <Digit x={x} y={y} ch={num(v)} color={color} size={SIZE} />
    </Character>
  );
}

/** العدد v يقف على خط عشرته ويقفز إلى to قفزةً قفزة بين الثانيتين a وb */
function Hopper({ t, s, v, to, from, a, b, op, talk }: { t: number; s: StoryTalk; v: number; to: number; from: number; a: number; b: number; op: number; talk?: boolean }) {
  if (op <= 0.01) return null;
  const n = Math.abs(to - v);
  const dir = Math.sign(to - v);
  const p = Math.max(0, Math.min(n, ((t - a) / (b - a)) * n));
  const k = p - Math.floor(p);
  const x = X(v - from) + dir * p * 74;
  const done = p >= n;
  const near = tw(t, a - 4, a - 3.2);
  return (
    <g opacity={op}>
      <rect x={270} y={LINE_Y - 10} width={860} height={90} rx={18} fill="#fff" stroke="#C9A97F" strokeWidth={4} />
      <line x1={300} x2={1100} y1={LINE_Y + 16} y2={LINE_Y + 16} stroke="#1a1a1a" strokeWidth={5} />
      <rect x={X(to - from) - 32} y={LINE_Y + 32} width={64} height={42} rx={8} fill="#FFE45C" opacity={near} />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <line x1={X(i)} x2={X(i)} y1={LINE_Y + 4} y2={LINE_Y + 28} stroke="#1a1a1a" strokeWidth={4} />
          <text x={X(i)} y={LINE_Y + 66} fontSize={i % 10 ? 28 : 38} textAnchor="middle" fill={i % 10 ? '#4b5563' : '#1a1a1a'}>{num(from + i)}</text>
        </g>
      ))}
      <NumberKid x={x} y={LINE_Y - 6 - Math.sin(k * Math.PI) * 46} v={done ? to : v} color={done ? '#22A45D' : '#F28C28'} talk={talk && s.talking} now={s.now} />
    </g>
  );
}

function scene(t: number, s: StoryTalk) {
  const kin = tw(t, 0, 1.6);
  const minus = fade(t, 27, 34);
  return (
    <>
      <StoryBackdrop />
      <g opacity={fade(t, 0.8, 27)}>
        <BoardRow parts={['٦٨', '−', '٢٢']} y={112} size={62} />
        <SvgLine x={700} y={172} size={38} fill="#FFE45C">تَقْرِيبًا = ؟</SvgLine>
      </g>
      <BoardRow parts={t < 30.5 ? ['٧٠', '−', '٢٠'] : ['٧٠', '−', '٢٠', '=', '٥٠']} y={138} size={62} op={fade(t, 27, 34)} />
      <g opacity={tw(t, 34, 34.6)}>
        <BoardRow parts={['٦٨', '−', '٢٢']} y={104} size={50} />
        <SvgLine x={700} y={170} size={46} fill="#FFE45C">تَقْرِيبًا ٥٠</SvgLine>
      </g>

      <Kid x={1255 + (1 - kin) * 300} y={225} boy look={-1} mood={t >= 34 ? 'idea' : 'happy'} talk={s.talking && s.who === 'boy'} now={s.now} name="سَالِمٌ" />
      <Kid x={145 - (1 - kin) * 300} y={225} boy alt look={1} mood={t >= 34 ? 'idea' : 'happy'} talk={s.talking && s.who === 'boy2'} now={s.now} name="خَالِدٌ" />

      <Hopper t={t} s={s} v={68} to={70} from={60} a={16.5} b={18.7} op={fade(t, 5, 21)} talk={s.who === 'boy3'} />
      <Hopper t={t} s={s} v={22} to={20} from={20} a={24} b={26} op={fade(t, 21, 27)} />

      {minus > 0.01 && (
        <g opacity={minus}>
          <NumberKid x={860} y={400} v={70} color="#22A45D" now={s.now} />
          <text x={700} y={390} fontSize={100} fontWeight={800} textAnchor="middle" fill="#1a1a1a">−</text>
          <NumberKid x={540} y={400} v={20} color="#22A45D" now={s.now} />
        </g>
      )}
      <NumberKid x={700} y={400 - Math.abs(Math.sin(s.now * 4)) * 14} v={50} color="#1D6FD1" now={s.now} op={tw(t, 34, 34.6)} up={0.4} />

      <Bubble x={20} y={14} w={400} tailX={190} op={fade(t, 11, 16)} size={32}>السَّبْعُونَ أَقْرَبُ إِلَيْكَ!</Bubble>
      <Bubble x={975} y={14} w={410} tailX={1210} op={fade(t, 21, 27)} size={32}>أَقْرَبُ إِلَى الْعِشْرِينَ!</Bubble>
    </>
  );
}

export const IntroClip = () => (
  <Story
    voice={voice}
    duration={41}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ وَخَالِدٌ يُقَدِّرَانِ نَاتِجَ الطَّرْحِ'],
      [6, 'boy3', 'أَنَا **٦٨**، إِلَى أَيِّ عَشَرَةٍ أَذْهَبُ؟'],
      [11, 'boy2', 'خَالِدٌ: **٧٠** أَقْرَبُ إِلَيْكَ مِنْ ٦٠'],
      [16, 'boy3', 'أَقْفِزُ قَفْزَتَيْنِ إِلَى **٧٠**'],
      [21, 'boy', 'سَالِمٌ: **٢٢** أَقْرَبُ إِلَى ٢٠'],
      [27, 'n', 'نَطْرَحُ الْعَشَرَاتِ: ٧٠ − ٢٠ = **٥٠**'],
      [34, 'boy2', 'خَالِدٌ: النَّاتِجُ **٥٠** تَقْرِيبًا'],
    ]}
  />
);
