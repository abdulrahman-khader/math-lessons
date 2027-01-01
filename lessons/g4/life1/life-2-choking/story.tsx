import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة التي تفتح الدرس (ولدان فقط): خالد يأكل بسرعة وهو يضحك. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="لِمَاذَا حَدَثَ هَذَا؟" boardAt={26} khalid={[[5, 'idea'], [14, 'sad']]} salem={[[16, 'sad'], [26, 'think']]}>
      <text x={560} y={384} textAnchor="middle" fontSize={92} opacity={tw(t, 0.5, 1.2)}>🍗</text>
      <text x={840} y={384} textAnchor="middle" fontSize={92} opacity={tw(t, 0.5, 1.2)}>🍚</text>
      <STag x={330} y={110} w={210} h={60} size={32} color="#C62A1C" op={tw(t, 15, 16)}>يَسْعُلُ!</STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ وَخَالِدٌ يَتَنَاوَلَانِ الْغَدَاءَ'],
      [5, 'boy2', 'خَالِدٌ: اسْمَعْ هَذِهِ النُّكْتَةَ يَا سَالِمُ!'],
      [11, 'n', 'كَانَ خَالِدٌ يَضْحَكُ وَفِي فَمِهِ لُقْمَةٌ كَبِيرَةٌ، ثُمَّ بَدَأَ يَسْعُلُ بِشِدَّةٍ'],
      [19, 'boy', 'سَالِمٌ: خَالِدُ! مَا بِكَ؟ سَأُنَادِي أَبِي'],
      [26, 'n', 'لِمَاذَا حَدَثَ هَذَا؟ وَكَيْفَ نُسَاعِدُهُ؟'],
    ]}
  />
);
