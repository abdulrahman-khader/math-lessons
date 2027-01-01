import { Emo, Face, RIMS, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): الساعة ٢:٣٥ وموعد الطائرة. تتوقف عند السؤال بلا جواب. */
const Clock = ({ t, a, h, m, x = 700, y = 350, r = 122, op = 1, shade }: { t: number; a: number; h: number; m: number; x?: number; y?: number; r?: number; op?: number; shade?: number }) => <g opacity={tw(t, a, a + 0.6) * op}><Face cx={x} cy={y} r={r} h={h} m={m} rim={RIMS[2]} shade={shade} /></g>;
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمِ السَّاعَةُ الْآنَ؟" boardAt={26} table={false} salem={[[5, 'think'], [22, 'happy']]} khalid={[[17, 'idea']]} bubbles={[[17, 22, 'boy2', 'خَمْسَةً خَمْسَةً!']]}>
      <Clock t={t} a={5} h={2} m={35} />
      <g opacity={tw(t, 0.5, 1.5)}><Emo x={990} y={360} size={120}>🧳</Emo></g>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ وَخَالِدٌ فِي **الْمَطَارِ**'],
      [5, 'boy', 'سَالِمٌ: الطَّوِيلُ عِنْدَ **٧**، أَهِيَ ٧ دَقَائِقَ؟'],
      [11, 'boy2', 'خَالِدٌ: لَا، بَيْنَ كُلِّ رَقْمَيْنِ **٥** دَقَائِقَ'],
      [17, 'boy2', 'خَالِدٌ: نَقْفِزُ **خَمْسَاتٍ** مِنْ ١٢'],
      [22, 'boy', 'سَالِمٌ: هَيَّا نَعُدُّ'],
      [26, 'n', 'كَمِ السَّاعَةُ الْآنَ؟'],
    ]}
  />
);
