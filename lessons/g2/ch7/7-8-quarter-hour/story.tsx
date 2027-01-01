import { Emo, Face, RIMS, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): الساعة ٨:١٥ وموعد طبيب الأسنان. تتوقف عند السؤال بلا جواب. */
const Clock = ({ t, a, h, m, x = 700, y = 350, r = 122, op = 1, shade }: { t: number; a: number; h: number; m: number; x?: number; y?: number; r?: number; op?: number; shade?: number }) => <g opacity={tw(t, a, a + 0.6) * op}><Face cx={x} cy={y} r={r} h={h} m={m} rim={RIMS[2]} shade={shade} /></g>;
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمِ السَّاعَةُ الْآنَ؟" boardAt={26} table={false} salem={[[16, 'think'], [21, 'idea']]} khalid={[[11, 'think']]} bubbles={[[21, 26, 'boy', 'نَعُدُّ خَمْسَاتٍ!']]}>
      <Clock t={t} a={5} h={8} m={15} />
      <g opacity={tw(t, 0.5, 1.5)}><Emo x={990} y={360} size={120}>🦷</Emo></g>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'عِنْدَ خَالِدٍ مَوْعِدٌ مَعَ **طَبِيبِ الْأَسْنَانِ**'],
      [5, 'boy2', 'خَالِدٌ: الْقَصِيرُ تَجَاوَزَ **٨** قَلِيلًا'],
      [11, 'boy2', 'خَالِدٌ: وَالطَّوِيلُ عِنْدَ **٣**'],
      [16, 'boy', 'سَالِمٌ: لَيْسَتْ كَامِلَةً وَلَا نِصْفًا'],
      [21, 'boy', 'سَالِمٌ: نَعُدُّ خَمْسَاتٍ مِنْ ١٢'],
      [26, 'n', 'كَمِ السَّاعَةُ الْآنَ؟'],
    ]}
  />
);
