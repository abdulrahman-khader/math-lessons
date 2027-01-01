import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): ٩٤٨ ملصقًا على ٤ فصول. تتوقف عند السؤال. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ مُلْصَقًا لِكُلِّ فَصْلٍ؟" boardAt={26} salem={[[14, 'think']]} khalid={[[20, 'idea'], [26, 'think']]} bubbles={[[14, 20, 'boy', 'عَدَدٌ كَبِيرٌ! مِنْ أَيْنَ نَبْدَأُ؟'], [20, 26, 'boy2', 'نَبْدَأُ بِالْمِئَاتِ']]}>
      <g opacity={tw(t, 0.5, 1.5)}><path d="M820 300 H1060 V388 H820Z" fill="#c98f4a" stroke="#7c4c1d" strokeWidth={6} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={836 + i * 44} y={258 - (i % 2) * 12} width={38} height={60} rx={5} fill={['#C62A1C', '#0E8A4F', '#1F62B0', '#F5B81C', '#8E3B9E'][i]} stroke="#fff" strokeWidth={3} />)}<path d="M820 316 H1060 V388 H820Z" fill="#c98f4a" stroke="#7c4c1d" strokeWidth={6} /></g>
      <STag x={940} y={450} w={240} h={60} size={32} color="#C62A1C" op={tw(t, 2, 3)}>{'٩٤٨ مُلْصَقًا'}</STag>
      {Array.from({ length: 4 }, (_, i) => <g key={i} opacity={tw(t, 7.5 + i * 0.5, 8.1 + i * 0.5)} transform={`translate(${674 - i * 112} 262)`}><rect width={88} height={126} rx={6} fill="#8a5a34" stroke="#5d3a1c" strokeWidth={5} /><rect x={12} y={12} width={64} height={38} rx={4} fill="#cfe8f8" /><circle cx={18} cy={80} r={6} fill="#f5d08a" /></g>)}
      <STag x={550} y={450} w={200} h={60} size={32} color="#5d3a1c" op={tw(t, 10, 11)}>{'٤ فُصُولٍ'}</STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'وَصَلَ إِلَى الْمَدْرَسَةِ **٩٤٨** مُلْصَقًا'],
      [7, 'n', 'تُوَزَّعُ بِالتَّسَاوِي عَلَى **٤** فُصُولٍ'],
      [14, 'boy', 'سَالِمٌ: عَدَدٌ كَبِيرٌ! مِنْ أَيْنَ نَبْدَأُ؟'],
      [20, 'boy2', 'خَالِدٌ: نَبْدَأُ بِالْمِئَاتِ، ثُمَّ الْعَشَرَاتِ، ثُمَّ الْآحَادِ'],
      [26, 'n', 'كَمْ مُلْصَقًا لِكُلِّ فَصْلٍ؟'],
    ]}
  />
);
