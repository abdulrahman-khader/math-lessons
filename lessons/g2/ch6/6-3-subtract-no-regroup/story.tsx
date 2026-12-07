import { Crate, Item, STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): في دكان سالم ٦٨ تفاحة (٦ صناديق في كل صندوق ١٠، و٨ وحدها)، فيبيع ٢٥ تفاحة.
 * خالد: نطرح الآحاد من الآحاد، والعشرات من العشرات. تتوقف عند السؤال بلا جواب، وأرقامها غير أرقام الكتاب والمقطع.
 */

function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage
      t={t}
      s={s}
      board="كَمْ تُفَّاحَةً بَقِيَتْ؟"
      boardAt={26}
      salem={[[15, 'think'], [26, 'think']]}
      khalid={[[20, 'idea']]}
      bubbles={[
        [15, 20, 'boy', 'الْعَدَدَانِ كَبِيرَانِ!'],
        [20, 26, 'boy2', 'الْآحَادُ مَعَ الْآحَادِ!'],
      ]}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <Crate key={i} x={1050 - i * 118} y={368} n={10} kind="apple" color="#D63B2F" label="١٠" op={tw(t, 1 + i * 0.35, 1.8 + i * 0.35)} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} opacity={tw(t, 4 + i * 0.2, 4.6 + i * 0.2)}>
          <Item kind="apple" cx={375 - (i % 4) * 22} cy={i < 4 ? 352 : 378} r={10} color="#D63B2F" />
        </g>
      ))}
      <STag x={1030} y={262} w={130} h={58} size={34} color="#0E8A4F" op={tw(t, 6, 7)}>
        {'٦٨'}
      </STag>
      <STag x={660} y={262} w={200} h={58} size={32} color="#C62A1C" op={tw(t, 11, 12)}>
        {'بَاعَ ٢٥'}
      </STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'فِي دُكَّانِ سَالِمٍ صَنَادِيقُ تُفَّاحٍ'],
      [6, 'n', 'فِيهَا **٦٨** تُفَّاحَةً'],
      [11, 'n', 'بَاعَ سَالِمٌ **٢٥** تُفَّاحَةً'],
      [15, 'boy', 'سَالِمٌ: الْعَدَدَانِ كَبِيرَانِ، كَيْفَ أَطْرَحُ؟'],
      [20, 'boy2', 'خَالِدٌ: نَطْرَحُ الْآحَادَ مِنَ الْآحَادِ، وَالْعَشَرَاتِ مِنَ الْعَشَرَاتِ'],
      [26, 'n', 'كَمْ تُفَّاحَةً بَقِيَتْ فِي الدُّكَّانِ؟'],
    ]}
  />
);
