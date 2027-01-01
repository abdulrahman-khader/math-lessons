import { ClipCash, Emo, STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): مع سالم ٥٠ وثلاث عشرات، ويريد ١٠٠ لهدية جده. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ وَرَقَةَ ١٠ يَحْتَاجُ سَالِمٌ؟" boardAt={26} salem={[[10, 'think'], [21, 'happy']]} khalid={[[16, 'idea']]} bubbles={[[16, 21, 'boy2', 'نُكْمِلُ حَتَّى ١٠٠!']]}>
      <Emo x={980} y={320} size={130} op={tw(t, 0.5, 1.5)}>🎁</Emo>
      <STag x={980} y={430} w={190} h={60} size={34} color="#C62A1C" op={tw(t, 5.5, 6.3)}>{'١٠٠ رِيَالٍ'}</STag>
      <ClipCash v={[50, 10]} x={820} y={245} s={1.1} gap={24} t={t} seen={(i) => tw(t, 10.5 + i * 0.5, 11 + i * 0.5)} />
      <ClipCash v={[10, 10]} x={820} y={340} s={1.1} gap={24} t={t} seen={(i) => tw(t, 11.5 + i * 0.5, 12 + i * 0.5)} />
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'يُرِيدُ سَالِمٌ أَنْ يَشْتَرِيَ **هَدِيَّةً** لِجَدِّهِ'],
      [5, 'n', 'سِعْرُهَا **١٠٠** رِيَالٍ'],
      [10, 'boy', 'سَالِمٌ: مَعِي ٥٠ وَثَلَاثُ عَشَرَاتٍ'],
      [16, 'boy2', 'خَالِدٌ: نَعُدُّ، ثُمَّ **نُكْمِلُ حَتَّى ١٠٠**'],
      [21, 'boy', 'سَالِمٌ: سَأُوَفِّرُ الْبَاقِيَ'],
      [26, 'n', 'كَمْ وَرَقَةً مِنْ فِئَةِ ١٠ يَحْتَاجُ سَالِمٌ؟'],
    ]}
  />
);
