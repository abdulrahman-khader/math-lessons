import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): ١٥٦ طابعًا على ٦ صفحات. تتوقف عند السؤال. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="كَمْ طَابِعًا فِي كُلِّ صَفْحَةٍ؟" boardAt={26} salem={[[14, 'think']]} khalid={[[20, 'idea'], [26, 'think']]} bubbles={[[14, 20, 'boy', 'مِئَةٌ وَاحِدَةٌ لَا تَكْفِي!'], [20, 26, 'boy2', 'نَأْخُذُ الْعَشَرَاتِ مَعَهَا']]}>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} opacity={tw(t, 7 + i * 0.4, 7.6 + i * 0.4)} transform={`translate(${964 - i * 124} 262)`}>
          <rect width={108} height={118} rx={8} fill="#fff" stroke="#1F62B0" strokeWidth={5} />
          <path d="M20 30 H88 M20 58 H88 M20 86 H88" stroke="#c9ced6" strokeWidth={4} strokeDasharray="10 8" />
        </g>
      ))}
      {Array.from({ length: 5 }, (_, i) => <g key={i} opacity={tw(t, 0.6 + i * 0.3, 1.2 + i * 0.3) - tw(t, 6.4, 7)} transform={`translate(${900 - i * 110} 280)`}><rect width={74} height={88} fill={['#C62A1C', '#0E8A4F', '#1F62B0', '#8E3B9E', '#E8793A'][i]} stroke="#fff" strokeWidth={8} strokeDasharray="8 5" /><path d="M14 66 l18 -26 12 14 8 -10 10 22Z" fill="#fff" /></g>)}
      <STag x={900} y={450} w={240} h={60} size={32} color="#C62A1C" op={tw(t, 2, 3)}>{'١٥٦ طَابِعًا'}</STag>
      <STag x={540} y={450} w={220} h={60} size={32} color="#1F62B0" op={tw(t, 9.5, 10.5)}>{'٦ صَفَحَاتٍ'}</STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'جَمَعَ سَالِمٌ **١٥٦** طَابِعًا'],
      [7, 'n', 'يُرِيدُ أَنْ يُلْصِقَهَا عَلَى **٦** صَفَحَاتٍ بِالتَّسَاوِي'],
      [14, 'boy', 'سَالِمٌ: مِئَةٌ وَاحِدَةٌ لَا تَكْفِي سِتَّ صَفَحَاتٍ!'],
      [20, 'boy2', 'خَالِدٌ: نَأْخُذُ الْعَشَرَاتِ مَعَهَا'],
      [26, 'n', 'كَمْ طَابِعًا فِي كُلِّ صَفْحَةٍ؟'],
    ]}
  />
);
