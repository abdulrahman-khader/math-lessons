import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): ١٨ صندوقًا، في كل صندوق ١٠٠ قلم، لثلاث مدارس بالتساوي.
 * تتوقف عند السؤال بلا جواب، وأعدادها غير أعداد الكتاب والمقطع.
 */

const School = ({ x, op }: { x: number; op: number }) => (
  <g transform={`translate(${x} 290)`} opacity={op}>
    <path d="M-52 0 L0 -42 L52 0Z" fill="#C0562F" />
    <rect x={-46} y={0} width={92} height={74} fill="#F3E2B8" stroke="#B98B4B" strokeWidth={3} />
    <rect x={-12} y={34} width={24} height={40} fill="#8B5A2B" />
    <rect x={-36} y={14} width={18} height={18} fill="#9CD3F2" stroke="#B98B4B" strokeWidth={2} />
    <rect x={18} y={14} width={18} height={18} fill="#9CD3F2" stroke="#B98B4B" strokeWidth={2} />
  </g>
);

function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage
      t={t}
      s={s}
      table={false}
      board="كَمْ قَلَمًا لِكُلِّ مَدْرَسَةٍ؟"
      boardAt={28}
      salem={[[15, 'think']]}
      khalid={[[21, 'idea'], [28, 'think']]}
      bubbles={[
        [15, 20.5, 'boy', '١٨٠٠ عَدَدٌ كَبِيرٌ!'],
        [21, 27.5, 'boy2', 'كُلُّ صُنْدُوقٍ مِئَةٌ'],
      ]}
    >
      {Array.from({ length: 18 }, (_, i) => (
        <g key={i} transform={`translate(${352 + (i % 6) * 58} ${236 + Math.floor(i / 6) * 60})`} opacity={tw(t, 1 + i * 0.15, 1.5 + i * 0.15)}>
          <rect width={52} height={50} rx={5} fill="#C99263" stroke="#9C6B40" strokeWidth={3} />
          <text x={26} y={34} textAnchor="middle" fontSize={23} fontWeight={800} fill="#fff">{'١٠٠'}</text>
        </g>
      ))}
      <STag x={523} y={462} w={240} h={56} size={30} color="#534AB7" op={tw(t, 5, 6)}>
        {'١٨٠٠ قَلَمٍ'}
      </STag>
      {[0, 1, 2].map((i) => <School key={i} x={790 + i * 125} op={tw(t, 9 + i * 0.5, 10 + i * 0.5)} />)}
      <STag x={915} y={410} w={220} h={56} size={30} color="#C62A1C" op={tw(t, 11, 12)}>
        {'٣ مَدَارِسَ'}
      </STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={35}
    scene={scene}
    lines={[
      [0, 'n', 'عِنْدَ سَالِمٍ وَخَالِدٍ **١٨** صُنْدُوقًا، فِي كُلِّ صُنْدُوقٍ **١٠٠** قَلَمٍ'],
      [9, 'n', 'يُوَزِّعَانِهَا بِالتَّسَاوِي عَلَى **٣** مَدَارِسَ'],
      [15, 'boy', 'سَالِمٌ: ١٨٠٠ عَدَدٌ كَبِيرٌ! كَيْفَ نَقْسِمُهُ؟'],
      [21, 'boy2', 'خَالِدٌ: كُلُّ صُنْدُوقٍ مِئَةٌ. هَلْ تُسَاعِدُنَا الصَّنَادِيقُ؟'],
      [28, 'n', 'كَمْ قَلَمًا تَأْخُذُ كُلُّ مَدْرَسَةٍ؟'],
    ]}
  />
);
