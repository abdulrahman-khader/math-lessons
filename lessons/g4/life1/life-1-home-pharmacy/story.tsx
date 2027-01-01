import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة التي تفتح الدرس (ولدان فقط): جرح صغير، وأدوات الإسعاف متفرقة في البيت. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="مَاذَا يَنْقُصُ الْبَيْتَ؟" boardAt={27} salem={[[3, 'sad']]} khalid={[[14, 'think'], [22, 'sad']]}>
      <text x={700} y={382} textAnchor="middle" fontSize={90} opacity={tw(t, 0.5, 1.2)}>🍎</text>
      <text x={1090} y={352} textAnchor="middle" fontSize={54} opacity={tw(t, 4, 5)}>🩹</text>
      {[['الْغُرْفَةُ', '🩹'], ['الْمَطْبَخُ', '☁️'], ['الْمُطَهِّرُ', '❓']].map(([name, pic], i) => (
        <g key={name} opacity={tw(t, 15 + i * 2, 16 + i * 2)}>
          <text x={440 + (2 - i) * 260} y={250} textAnchor="middle" fontSize={64}>{pic}</text>
          <STag x={440 + (2 - i) * 260} y={300} w={190} h={50} size={28} color="#534AB7">{name}</STag>
        </g>
      ))}
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={34}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ يُقَطِّعُ التُّفَّاحَ، فَجُرِحَ إِصْبَعُهُ جُرْحًا صَغِيرًا'],
      [7, 'boy', 'سَالِمٌ: خَالِدُ! أَحْتَاجُ إِلَى مُطَهِّرٍ وَلَاصِقٍ'],
      [14, 'boy2', 'خَالِدٌ: اللَّاصِقُ فِي الْغُرْفَةِ، وَالْقُطْنُ فِي الْمَطْبَخِ، وَالْمُطَهِّرُ لَا أَجِدُهُ!'],
      [22, 'n', 'ضَاعَ الْوَقْتُ فِي الْبَحْثِ'],
      [27, 'n', 'مَاذَا يَنْقُصُ هَذَا الْبَيْتَ؟'],
    ]}
  />
);
