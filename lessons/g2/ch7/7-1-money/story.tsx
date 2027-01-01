import { ClipCash, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): فتح سالم حصّالته فوجد ٥٠ و١٠ و٢ و٢. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ رِيَالًا فِي الْحَصَّالَةِ؟" boardAt={26} salem={[[10, 'think'], [21, 'idea']]} khalid={[[16, 'idea']]} bubbles={[[16, 21, 'boy2', 'الْأَكْبَرُ أَوَّلًا!']]}>
      <g opacity={tw(t, 0.4, 1.2) - tw(t, 5, 5.6)}><rect x={605} y={270} width={190} height={165} rx={18} fill="#e8791f" stroke="#1a1a1a" strokeWidth={5} /><rect x={650} y={292} width={100} height={12} rx={6} fill="#1a1a1a" /><text x={700} y={385} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">حَصَّالَتِي</text></g>
      <ClipCash v={[10, 2, 50, 2]} x={1010} y={280} s={1.25} gap={34} t={t} seen={(i) => tw(t, 5.6 + i * 0.5, 6.2 + i * 0.5) - tw(t, 20.4, 21)} />
      <ClipCash v={[50, 10, 2, 2]} x={1010} y={280} s={1.25} gap={34} t={t} seen={() => tw(t, 21, 21.6)} />
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'عِنْدَ سَالِمٍ **حَصَّالَةٌ** يَجْمَعُ فِيهَا نُقُودَهُ'],
      [5, 'n', 'فَتَحَهَا فَوَجَدَ أَوْرَاقًا وَقِطَعًا'],
      [10, 'boy', 'سَالِمٌ: اخْتَلَطَتْ عَلَيَّ، مِنْ أَيْنَ أَبْدَأُ؟'],
      [16, 'boy2', 'خَالِدٌ: نُرَتِّبُهَا، **الْأَكْبَرُ أَوَّلًا**'],
      [21, 'boy', 'سَالِمٌ: الْآنَ الْعَدُّ أَسْهَلُ'],
      [26, 'n', 'كَمْ رِيَالًا فِي الْحَصَّالَةِ؟'],
    ]}
  />
);
