import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): ربح سالم ٥ كرات زجاجية، وأعطى خالدًا ٣، فصار معه ١٧. تتوقف عند السؤال. */
const COLORS = ['#1F62B0', '#C62A1C', '#0E8A4F', '#8E3B9E', '#E8793A'];
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ كُرَةً كَانَتْ مَعَهُ فِي الْبِدَايَةِ؟" boardAt={27} salem={[[21, 'think']]} khalid={[[10, 'happy'], [21, 'idea']]} bubbles={[[21, 27, 'boy2', 'نَبْدَأُ مِنَ النِّهَايَةِ!']]}>
      <g opacity={tw(t, 0.5, 1.5) - tw(t, 15, 15.6)}><path d="M640 268 Q700 240 760 268 L796 360 Q700 400 604 360Z" fill="#b9793a" stroke="#7c4c1d" strokeWidth={6} /><path d="M640 268 H760" stroke="#f5d08a" strokeWidth={10} /><text x={700} y={348} textAnchor="middle" fontSize={62} fontWeight={800} fill="#fff">؟</text></g>
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={1080 - i * 52} cy={350} r={22} fill={COLORS[i]} opacity={tw(t, 5.5 + i * 0.2, 6 + i * 0.2) - tw(t, 15, 15.6)} />)}
      <STag x={980} y={290} w={170} h={56} size={30} color="#0E8A4F" op={tw(t, 6, 7) - tw(t, 15, 15.6)}>{'رَبِحَ ٥'}</STag>
      {Array.from({ length: 3 }, (_, i) => <circle key={i} cx={420 - i * 52} cy={350} r={22} fill={COLORS[i + 1]} opacity={tw(t, 10.5 + i * 0.2, 11 + i * 0.2) - tw(t, 15, 15.6)} />)}
      <STag x={420} y={290} w={180} h={56} size={30} color="#C62A1C" op={tw(t, 11, 12) - tw(t, 15, 15.6)}>{'أَعْطَى ٣'}</STag>
      {Array.from({ length: 17 }, (_, i) => <circle key={i} cx={908 - (i % 9) * 52} cy={i < 9 ? 310 : 362} r={22} fill={COLORS[i % 5]} opacity={tw(t, 15.6 + i * 0.06, 16 + i * 0.06)} />)}
      <STag x={700} y={450} w={250} h={60} size={32} color="#534AB7" op={tw(t, 17, 18)}>{'الْآنَ: ١٧ كُرَةً'}</STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={33}
    scene={scene}
    lines={[
      [0, 'n', 'مَعَ سَالِمٍ كُرَاتٌ زُجَاجِيَّةٌ، لَا نَعْرِفُ عَدَدَهَا'],
      [5, 'n', 'لَعِبَ فَرَبِحَ **٥** كُرَاتٍ'],
      [10, 'n', 'ثُمَّ أَعْطَى خَالِدًا **٣** كُرَاتٍ'],
      [15, 'boy', 'سَالِمٌ: صَارَ مَعِي الْآنَ **١٧** كُرَةً'],
      [21, 'boy2', 'خَالِدٌ: نَبْدَأُ مِنَ النِّهَايَةِ وَنَرْجِعُ'],
      [27, 'n', 'كَمْ كُرَةً كَانَتْ مَعَهُ فِي الْبِدَايَةِ؟'],
    ]}
  />
);
