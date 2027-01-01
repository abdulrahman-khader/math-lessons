import { Item, STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): ٥٠ كتابًا على ٤ رفوف بالتساوي.
 * تتوقف عند السؤال بلا جواب، وأرقامها غير أرقام الكتاب والمقطع.
 */

const COLORS = ['#1F6FD1', '#C62A1C', '#1E8A4C', '#8E44AD', '#E8793A'];

function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage
      t={t}
      s={s}
      table={false}
      board="كَمْ كِتَابًا يَبْقَى؟"
      boardAt={28}
      salem={[[14, 'idea'], [28, 'think']]}
      khalid={[[20, 'think']]}
      bubbles={[
        [14, 19.5, 'boy', 'الْعَدَدُ نَفْسُهُ عَلَى كُلِّ رَفٍّ'],
        [20, 27.5, 'boy2', 'هَلْ يَبْقَى شَيْءٌ؟'],
      ]}
    >
      {[0, 1, 2, 3].map((i) => (
        <g key={i} opacity={tw(t, 7 + i * 0.4, 8 + i * 0.4)}>
          <rect x={740} y={262 + i * 62} width={330} height={12} rx={4} fill="#8B5A2B" />
          <rect x={734} y={214 + i * 62} width={10} height={62} fill="#8B5A2B" />
          <rect x={1066} y={214 + i * 62} width={10} height={62} fill="#8B5A2B" />
        </g>
      ))}
      {Array.from({ length: 50 }, (_, k) => (
        <g key={k} opacity={tw(t, 1 + k * 0.05, 1.5 + k * 0.05)}>
          <Item kind="book" cx={350 + (k % 10) * 34} cy={240 + Math.floor(k / 10) * 42} color={COLORS[Math.floor(k / 10)]} r={13} />
        </g>
      ))}
      <STag x={505} y={478} w={220} h={56} size={30} color="#534AB7" op={tw(t, 4, 5)}>
        {'٥٠ كِتَابًا'}
      </STag>
      <STag x={905} y={492} w={200} h={52} size={30} color="#C62A1C" op={tw(t, 9.5, 10.5)}>
        {'٤ رُفُوفٍ'}
      </STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={34}
    scene={scene}
    lines={[
      [0, 'n', 'وَصَلَ إِلَى مَكْتَبَةِ الْمَدْرَسَةِ **٥٠** كِتَابًا جَدِيدًا'],
      [7, 'n', 'يُرَتِّبُهَا سَالِمٌ وَخَالِدٌ عَلَى **٤** رُفُوفٍ'],
      [14, 'boy', 'سَالِمٌ: نَضَعُ الْعَدَدَ نَفْسَهُ عَلَى كُلِّ رَفٍّ'],
      [20, 'boy2', 'خَالِدٌ: هَلْ تَكْفِي الْكُتُبُ بِالتَّسَاوِي، أَمْ يَبْقَى شَيْءٌ؟'],
      [28, 'n', 'كَمْ كِتَابًا عَلَى كُلِّ رَفٍّ؟ وَكَمْ كِتَابًا يَبْقَى؟'],
    ]}
  />
);
