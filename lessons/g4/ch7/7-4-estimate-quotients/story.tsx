import { Emo, STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): كتاب من ٢٣٨ صفحة يُقرأ في ٦ أيام تقريبًا. تتوقف عند السؤال. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ صَفْحَةً كُلَّ يَوْمٍ تَقْرِيبًا؟" boardAt={26} salem={[[13, 'think']]} khalid={[[19, 'idea'], [26, 'think']]} bubbles={[[13, 19, 'boy', 'قِسْمَةُ ٢٣٨ صَعْبَةٌ!'], [19, 26, 'boy2', 'نَبْحَثُ عَنْ عَدَدٍ قَرِيبٍ']]}>
      <g opacity={tw(t, 0.5, 1.5)}><path d="M800 300 Q880 262 930 300 V376 Q880 342 800 376Z M930 300 Q980 262 1060 300 V376 Q980 342 930 376Z" fill="#fff" stroke="#1F62B0" strokeWidth={6} /><path d="M820 312 Q870 292 912 312 M820 334 Q870 314 912 334 M948 312 Q990 292 1040 312 M948 334 Q990 314 1040 334" stroke="#9fb8d6" strokeWidth={4} fill="none" /></g>
      <STag x={930} y={450} w={240} h={60} size={32} color="#1F62B0" op={tw(t, 3, 4)}>{'٢٣٨ صَفْحَةً'}</STag>
      {Array.from({ length: 6 }, (_, i) => <Emo key={i} x={720 - i * 72} y={335} size={58} op={tw(t, 7 + i * 0.3, 7.6 + i * 0.3)}>☀️</Emo>)}
      <STag x={540} y={450} w={200} h={60} size={32} color="#C62A1C" op={tw(t, 9, 10)}>{'٦ أَيَّامٍ'}</STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'اسْتَعَارَ سَالِمٌ كِتَابًا فِيهِ **٢٣٨** صَفْحَةً'],
      [7, 'n', 'يُرِيدُ أَنْ يَقْرَأَهُ فِي **٦** أَيَّامٍ'],
      [13, 'boy', 'سَالِمٌ: قِسْمَةُ ٢٣٨ عَلَى ٦ صَعْبَةٌ!'],
      [19, 'boy2', 'خَالِدٌ: نَبْحَثُ عَنْ عَدَدٍ قَرِيبٍ تَسْهُلُ قِسْمَتُهُ'],
      [26, 'n', 'كَمْ صَفْحَةً يَقْرَأُ كُلَّ يَوْمٍ تَقْرِيبًا؟'],
    ]}
  />
);
