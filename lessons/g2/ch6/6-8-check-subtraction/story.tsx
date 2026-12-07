import { BoardRow, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): سالم يحلّ على السبورة ٤٧ − ١٥ = ٣٢، وخالد يسأل: كيف نتأكد أن الناتج صحيح؟
 * تتوقف عند السؤال بلا جواب (التحقق بالجمع في الدرس)، وأرقامها غير أرقام الكتاب والمقطع.
 */

function scene(t: number, s: StoryTalk) {
  const ask = tw(t, 26, 27);
  return (
    <StoryStage
      t={t}
      s={s}
      table={false}
      board={
        <>
          <BoardRow parts={['٤٧', '−', '١٥', '=']} x={760} y={110} size={56} op={tw(t, 6, 7)} />
          <BoardRow parts={['٣٢']} x={560} y={110} size={56} color="#FFD84D" op={tw(t, 11, 12)} />
          <text x={700} y={176} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fff" direction="rtl" opacity={ask}>
            كَيْفَ نَتَحَقَّقُ مِنَ النَّاتِجِ؟
          </text>
        </>
      }
      boardAt={0}
      salem={[[11, 'happy'], [20, 'think']]}
      khalid={[[15, 'think'], [26, 'idea']]}
      bubbles={[
        [15, 20, 'boy2', 'هَلِ النَّاتِجُ صَحِيحٌ؟'],
        [20, 26, 'boy', 'لَا أَدْرِي، كَيْفَ نَعْرِفُ؟'],
      ]}
    />
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'طَلَبَ الْمُعَلِّمُ مِنْ سَالِمٍ أَنْ يَحُلَّ عَلَى السَّبُّورَةِ'],
      [6, 'n', 'كَتَبَ سَالِمٌ: **٤٧** − **١٥**'],
      [11, 'n', 'وَكَتَبَ النَّاتِجَ: **٣٢**'],
      [15, 'boy2', 'خَالِدٌ: هَلْ نَاتِجُكَ صَحِيحٌ يَا سَالِمُ؟'],
      [20, 'boy', 'سَالِمٌ: أَظُنُّهُ صَحِيحًا… كَيْفَ نَتَأَكَّدُ؟'],
      [26, 'n', 'كَيْفَ نَتَحَقَّقُ مِنْ صِحَّةِ نَاتِجِ الطَّرْحِ؟'],
    ]}
  />
);
