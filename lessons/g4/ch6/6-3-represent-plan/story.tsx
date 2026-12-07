import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): مع خالد ٦ أوراق نقدية مقلوبة، مجموعها ٣٥ ريالًا. ما هي؟
 * سالم يخمّن كلها عشرات، وخالد: نمثّلها بالنقود ونجرّب. تتوقف عند السؤال بلا جواب (١٠ + ٥ × ٥)، وأرقامها غير أرقام الكتاب والمقطع.
 */

function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage
      t={t}
      s={s}
      board="مَا الْأَوْرَاقُ السِّتُّ؟"
      boardAt={26}
      salem={[[15, 'think'], [26, 'think']]}
      khalid={[[11, 'happy'], [20, 'idea']]}
      bubbles={[
        [15, 20, 'boy', 'كُلُّهَا عَشَرَاتٌ؟ تَصِيرُ ٦٠!'],
        [20, 26, 'boy2', 'نُمَثِّلُهَا بِالنُّقُودِ وَنُجَرِّبُ!'],
      ]}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} opacity={tw(t, 1 + i * 0.5, 1.8 + i * 0.5)} transform={`translate(${985 - i * 118} 340)`}>
          <rect x={-50} y={-30} width={100} height={60} rx={8} fill="#7FA88F" stroke="#3E6B52" strokeWidth={3} />
          <rect x={-40} y={-20} width={80} height={40} rx={5} fill="none" stroke="#3E6B52" strokeWidth={2} opacity={0.6} />
          <text y={14} textAnchor="middle" fontSize={36} fontWeight={800} fill="#fff">؟</text>
        </g>
      ))}
      <STag x={700} y={258} w={260} h={58} size={32} color="#0E8A4F" op={tw(t, 6, 7)}>
        {'الْمَجْمُوعُ ٣٥'}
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
      [0, 'n', 'وَضَعَ خَالِدٌ **٦** أَوْرَاقٍ نَقْدِيَّةٍ مَقْلُوبَةً'],
      [6, 'n', 'وَقَالَ: مَجْمُوعُهَا **٣٥** رِيَالًا'],
      [11, 'n', 'هَلْ تَعْرِفُ مَا هِيَ يَا سَالِمُ؟'],
      [15, 'boy', 'سَالِمٌ: كُلُّهَا عَشَرَاتٌ؟ لَا، تَصِيرُ **٦٠**!'],
      [20, 'boy2', 'خَالِدٌ: نُمَثِّلُهَا بِالنُّقُودِ، وَنُغَيِّرُ حَتَّى تُنَاسِبَ'],
      [26, 'n', 'مَا الْأَوْرَاقُ السِّتُّ الَّتِي مَجْمُوعُهَا **٣٥** رِيَالًا؟'],
    ]}
  />
);
