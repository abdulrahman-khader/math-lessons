import { Emo, Face, RIMS, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): الساعة ٢:٠٠ وخالد وسالم ينتظران المباراة. تتوقف عند السؤال بلا جواب. */
const Clock = ({ t, a, h, m, x = 700, y = 350, r = 122, op = 1, shade }: { t: number; a: number; h: number; m: number; x?: number; y?: number; r?: number; op?: number; shade?: number }) => <g opacity={tw(t, a, a + 0.6) * op}><Face cx={x} cy={y} r={r} h={h} m={m} rim={RIMS[2]} shade={shade} /></g>;
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمِ السَّاعَةُ الْآنَ؟" boardAt={26} table={false} salem={[[5, 'think'], [22, 'idea']]} khalid={[[11, 'idea']]} bubbles={[[11, 17, 'boy2', 'الْقَصِيرُ لِلسَّاعَاتِ!']]}>
      <Clock t={t} a={1} h={2} m={0} />
      <g opacity={tw(t, 10, 10.6)}><Emo x={980} y={360} size={120}>⚽</Emo></g>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ وَخَالِدٌ يَنْتَظِرَانِ **مُبَارَاةَ** الْفَصْلِ'],
      [5, 'boy', 'سَالِمٌ: فِي السَّاعَةِ عَقْرَبَانِ!'],
      [11, 'boy2', 'خَالِدٌ: **الْقَصِيرُ** يُخْبِرُنَا بِالسَّاعَةِ'],
      [17, 'boy2', 'خَالِدٌ: وَ**الطَّوِيلُ** يَقِفُ عِنْدَ ١٢'],
      [22, 'boy', 'سَالِمٌ: الْآنَ أَعْرِفُ كَيْفَ أَقْرَؤُهَا'],
      [26.5, 'n', 'كَمِ السَّاعَةُ الْآنَ؟'],
    ]}
  />
);
