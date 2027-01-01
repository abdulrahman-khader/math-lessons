import { Emo, Face, RIMS, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): الساعة ٢:٣٠ والحافلة قادمة. تتوقف عند السؤال بلا جواب. */
const Clock = ({ t, a, h, m, x = 700, y = 350, r = 122, op = 1, shade }: { t: number; a: number; h: number; m: number; x?: number; y?: number; r?: number; op?: number; shade?: number }) => <g opacity={tw(t, a, a + 0.6) * op}><Face cx={x} cy={y} r={r} h={h} m={m} rim={RIMS[2]} shade={shade} /></g>;
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمِ السَّاعَةُ الْآنَ؟" boardAt={26} table={false} salem={[[5, 'think']]} khalid={[[21, 'idea']]} bubbles={[[21, 26, 'boy2', 'نِصْفُ دَوْرَةٍ!']]}>
      <Clock t={t} a={5} h={2} m={30} />
      <g opacity={tw(t, 0.5, 1.5)}><Emo x={990} y={360} size={130}>🚌</Emo></g>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ وَخَالِدٌ يَنْتَظِرَانِ **الْحَافِلَةَ**'],
      [5, 'boy', 'سَالِمٌ: الْقَصِيرُ بَيْنَ **٢** وَ**٣**!'],
      [11, 'boy2', 'خَالِدٌ: وَالطَّوِيلُ عِنْدَ **٦**'],
      [16, 'boy', 'سَالِمٌ: هَلْ هِيَ الثَّانِيَةُ أَمِ الثَّالِثَةُ؟'],
      [21, 'boy2', 'خَالِدٌ: دَارَ الطَّوِيلُ **نِصْفَ** دَوْرَةٍ'],
      [26, 'n', 'كَمِ السَّاعَةُ الْآنَ؟'],
    ]}
  />
);
