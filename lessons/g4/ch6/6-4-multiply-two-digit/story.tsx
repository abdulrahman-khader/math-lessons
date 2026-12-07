import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): في رحلة المدرسة ٢٤ حافلة، في كل حافلة ٣٦ طالبًا.
 * سالم يريد جمع ٣٦ مرات كثيرة، وخالد: نضرب في الآحاد ثم في العشرات. تتوقف عند السؤال بلا جواب، وأرقامها غير أرقام الكتاب والمقطع.
 */

const Bus = ({ x, y, op }: { x: number; y: number; op: number }) => (
  <g opacity={op} transform={`translate(${x} ${y})`}>
    <rect x={-46} y={-30} width={92} height={46} rx={10} fill="#F2B632" stroke="#B07A12" strokeWidth={3} />
    {[-32, -12, 8].map((wx) => (
      <rect key={wx} x={wx} y={-22} width={16} height={14} rx={3} fill="#CFE8F7" />
    ))}
    <rect x={28} y={-22} width={12} height={30} rx={2} fill="#CFE8F7" />
    <circle cx={-26} cy={18} r={8} fill="#333" />
    <circle cx={26} cy={18} r={8} fill="#333" />
  </g>
);

function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage
      t={t}
      s={s}
      table={false}
      board="كَمْ طَالِبًا فِي الرِّحْلَةِ؟"
      boardAt={26}
      salem={[[15, 'think'], [26, 'think']]}
      khalid={[[20, 'idea']]}
      bubbles={[
        [15, 20, 'boy', 'أَجْمَعُ ٣٦ أَرْبَعًا وَعِشْرِينَ مَرَّةً؟!'],
        [20, 26, 'boy2', 'نَضْرِبُ بِخُطُوَاتٍ!'],
      ]}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <Bus key={i} x={975 - (i % 6) * 110} y={i < 6 ? 300 : 372} op={tw(t, 1 + i * 0.3, 1.6 + i * 0.3)} />
      ))}
      <STag x={1040} y={238} w={200} h={52} size={28} color="#534AB7" op={tw(t, 6, 7)}>
        {'٢٤ حَافِلَةً'}
      </STag>
      <STag x={420} y={238} w={250} h={52} size={28} color="#C62A1C" op={tw(t, 11, 12)}>
        {'فِي كُلِّ حَافِلَةٍ ٣٦'}
      </STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'خَرَجَ طُلَّابُ الْمَدْرَسَةِ فِي رِحْلَةٍ'],
      [6, 'n', 'رَكِبُوا **٢٤** حَافِلَةً'],
      [11, 'n', 'فِي كُلِّ حَافِلَةٍ **٣٦** طَالِبًا'],
      [15, 'boy', 'سَالِمٌ: أَجْمَعُ **٣٦** أَرْبَعًا وَعِشْرِينَ مَرَّةً؟!'],
      [20, 'boy2', 'خَالِدٌ: نَضْرِبُ فِي الْآحَادِ، ثُمَّ فِي الْعَشَرَاتِ، ثُمَّ نَجْمَعُ'],
      [26, 'n', 'كَمْ طَالِبًا فِي الرِّحْلَةِ؟'],
    ]}
  />
);
