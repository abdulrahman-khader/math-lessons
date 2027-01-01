import { Emo, Face, RIMS, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): القطة تأكل كل ٤ ساعات: ٦ ثم ١٠. تتوقف عند السؤال بلا جواب. */
const Clock = ({ t, a, h, m, x = 700, y = 350, r = 122, op = 1, shade }: { t: number; a: number; h: number; m: number; x?: number; y?: number; r?: number; op?: number; shade?: number }) => <g opacity={tw(t, a, a + 0.6) * op}><Face cx={x} cy={y} r={r} h={h} m={m} rim={RIMS[2]} shade={shade} /></g>;
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="مَتَى تَأْكُلُ الْوَجْبَةَ الثَّالِثَةَ؟" boardAt={26} table={false} salem={[[5, 'happy'], [26, 'think']]} khalid={[[15, 'idea']]} bubbles={[[15, 21, 'boy2', 'أَرَى نَمَطًا!']]}>
      <Emo x={700} y={430} size={100} op={tw(t, 0.5, 1.5)}>🐈</Emo>
      <Clock t={t} a={5.5} h={6} m={0} x={930} y={320} r={92} />
      <Clock t={t} a={10.5} h={10} m={0} x={700} y={290} r={92} />
      <g opacity={tw(t, 21, 21.6)}><circle cx={470} cy={320} r={92} fill="#fff" stroke="#1d6fc4" strokeWidth={9} /><text x={470} y={350} textAnchor="middle" fontSize={90} fontWeight={800} fill="#1a1a1a">؟</text></g>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ يُطْعِمُ **قِطَّتَهُ** فِي مَوَاعِيدَ ثَابِتَةٍ'],
      [5, 'boy', 'سَالِمٌ: الْوَجْبَةُ الْأُولَى السَّاعَةَ **السَّادِسَةَ**'],
      [10, 'boy', 'سَالِمٌ: وَالثَّانِيَةُ السَّاعَةَ **الْعَاشِرَةَ**'],
      [15, 'boy2', 'خَالِدٌ: أَرَى **نَمَطًا**! كَمْ سَاعَةً بَيْنَهُمَا؟'],
      [21, 'boy', 'سَالِمٌ: نُكْمِلُ النَّمَطَ فَنَعْرِفُ'],
      [26, 'n', 'مَتَى تَأْكُلُ الْوَجْبَةَ الثَّالِثَةَ؟'],
    ]}
  />
);
