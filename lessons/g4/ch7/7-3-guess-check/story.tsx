import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): ٣٤ بطاقة مع سالم وخالد، وخالد يزيد ٦. تتوقف عند السؤال، وأعدادها غير أعداد الكتاب والمقطع. */
const Card = ({ x, y, c, op }: { x: number; y: number; c: string; op: number }) => <g opacity={op} transform={`translate(${x} ${y})`}><rect width={38} height={52} rx={6} fill={c} stroke="#fff" strokeWidth={3} /><path d="M19 12 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1Z" fill="#fff" /></g>;

function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ بِطَاقَةً مَعَ كُلِّ وَاحِدٍ؟" boardAt={26} salem={[[14, 'think'], [26, 'think']]} khalid={[[20, 'idea']]} bubbles={[[14, 20, 'boy', 'لَا أَعْرِفُ كَمْ مَعِي!'], [20, 26, 'boy2', 'نُجَرِّبُ عَدَدًا وَنَحْسُبُ']]}>
      {Array.from({ length: 34 }, (_, i) => <Card key={i} x={344 + (i % 17) * 42} y={i < 17 ? 272 : 332} c={['#1F62B0', '#C62A1C', '#0E8A4F', '#8E3B9E'][i % 4]} op={tw(t, 0.5 + i * 0.08, 1 + i * 0.08)} />)}
      <STag x={860} y={450} w={260} h={60} size={32} color="#534AB7" op={tw(t, 4, 5)}>{'٣٤ بِطَاقَةً'}</STag>
      <STag x={540} y={450} w={330} h={60} size={30} color="#C62A1C" op={tw(t, 8, 9)}>{'خَالِدٌ يَزِيدُ ٦'}</STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'مَعَ سَالِمٍ وَخَالِدٍ **٣٤** بِطَاقَةً'],
      [7, 'n', 'بِطَاقَاتُ خَالِدٍ تَزِيدُ عَلَى بِطَاقَاتِ سَالِمٍ **٦**'],
      [14, 'boy', 'سَالِمٌ: لَا أَعْرِفُ كَمْ بِطَاقَةً مَعِي!'],
      [20, 'boy2', 'خَالِدٌ: نُجَرِّبُ عَدَدًا، ثُمَّ نَحْسُبُ'],
      [26, 'n', 'كَمْ بِطَاقَةً مَعَ كُلِّ وَاحِدٍ؟'],
    ]}
  />
);
