import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة التي تفتح الدرس (ولدان فقط): سالم يلعب في الحر فينزل الدم من أنفه، وخالد يقترح أمرًا. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="هَلْ كَلَامُ خَالِدٍ صَحِيحٌ؟" boardAt={26} table={false} salem={[[7, 'sad'], [20, 'think']]} khalid={[[14, 'idea'], [26, 'think']]}>
      <text x={365} y={170} textAnchor="middle" fontSize={100} opacity={tw(t, 0.5, 1.5)}>☀️</text>
      <text x={700 + Math.sin(Math.min(t, 7) * 2) * 160} y={470} textAnchor="middle" fontSize={84}>⚽</text>
      <path d="M1217 238 q9 14 0 20 q-9 -6 0 -20Z" fill="#c8202f" opacity={tw(t, 7, 8)} />
      <STag x={800} y={300} w={330} h={60} size={30} color="#534AB7" op={tw(t, 20, 21)}>الرَّأْسُ إِلَى الْخَلْفِ؟</STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'لَعِبَ سَالِمٌ وَخَالِدٌ بِالْكُرَةِ وَقْتَ الظَّهِيرَةِ، وَالْحَرُّ شَدِيدٌ'],
      [8, 'boy', 'سَالِمٌ: خَالِدُ! يَنْزِلُ الدَّمُ مِنْ أَنْفِي'],
      [14, 'boy2', 'خَالِدٌ: لَا تَخَفْ! أَرْجِعْ رَأْسَكَ إِلَى الْخَلْفِ'],
      [20, 'n', 'تَرَدَّدَ سَالِمٌ: هَلْ يَفْعَلُ ذَلِكَ؟'],
      [26, 'n', 'هَلْ كَلَامُ خَالِدٍ صَحِيحٌ؟'],
    ]}
  />
);
