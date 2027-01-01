import { Emo, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): خالد يقول: أشرب الماء وأعود في ثانية. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ يَسْتَغْرِقُ تَقْرِيبًا؟" boardAt={27} salem={[[16, 'idea']]} khalid={[[22, 'think']]} bubbles={[[10, 16, 'boy2', 'ثَانِيَةٌ وَاحِدَةٌ!']]}>
      <Emo x={920} y={350} size={130} op={tw(t, 0.5, 1.5)}>📖</Emo>
      <Emo x={700} y={350} size={130} op={tw(t, 5.5, 6.3)}>💧</Emo>
      <Emo x={480} y={350} size={130} op={tw(t, 16, 16.8)}>⏱️</Emo>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={34}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ وَخَالِدٌ يَقْرَآنِ قِصَّةً مَعًا'],
      [5, 'boy2', 'خَالِدٌ: سَأَشْرَبُ كَأْسَ مَاءٍ'],
      [10, 'boy2', 'خَالِدٌ: وَأَعُودُ فِي **ثَانِيَةٍ وَاحِدَةٍ**!'],
      [16, 'boy', 'سَالِمٌ: الثَّانِيَةُ **قَصِيرَةٌ جِدًّا**'],
      [22, 'boy2', 'خَالِدٌ: إِذَنْ كَمْ أَحْتَاجُ؟'],
      [27, 'n', 'كَمْ يَسْتَغْرِقُ تَقْرِيبًا: ثَانِيَةً أَمْ دَقِيقَةً أَمْ سَاعَةً؟'],
    ]}
  />
);
