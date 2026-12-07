import { STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): أرضية ممر المدرسة مستطيل فيه ١٦ صفًّا من البلاط، في كل صف ١٢ بلاطة.
 * خالد: نقسّم المستطيل إلى أجزاء أسهل. تتوقف عند السؤال بلا جواب، وأرقامها غير أرقام الكتاب والمقطع.
 */

const C = 22;

function scene(t: number, s: StoryTalk) {
  const cut = tw(t, 21, 23);
  return (
    <StoryStage
      t={t}
      s={s}
      table={false}
      board="كَمْ بَلَاطَةً فِي الْأَرْضِيَّةِ؟"
      boardAt={26}
      salem={[[15, 'think'], [26, 'think']]}
      khalid={[[20, 'idea']]}
      bubbles={[
        [15, 20, 'boy', 'نَعُدُّهَا وَاحِدَةً وَاحِدَةً؟'],
        [20, 26, 'boy2', 'نُقَسِّمُ الْمُسْتَطِيلَ!'],
      ]}
    >
      <g transform={`translate(${700 - 8 * C} 232)`}>
        {Array.from({ length: 12 * 16 }, (_, k) => {
          const r = Math.floor(k / 16);
          const c = k % 16;
          const gap = c >= 6 ? cut * 10 : 0;
          return (
            <rect key={k} x={c * C + gap} y={r * (C * 0.62)} width={C - 2} height={C * 0.62 - 2} rx={2} fill={c >= 6 ? '#E8C27A' : '#9BC7E8'} opacity={tw(t, 1 + r * 0.4, 1.6 + r * 0.4)} />
          );
        })}
      </g>
      <STag x={700} y={410} w={210} h={52} size={28} color="#534AB7" op={tw(t, 6, 7)}>
        {'١٦ بَلَاطَةً'}
      </STag>
      <STag x={420} y={315} w={170} h={52} size={28} color="#C62A1C" op={tw(t, 11, 12)}>
        {'١٢ صَفًّا'}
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
      [0, 'n', 'يُرَكِّبُ الْعُمَّالُ بَلَاطًا فِي مَمَرِّ الْمَدْرَسَةِ'],
      [6, 'n', 'فِي كُلِّ صَفٍّ **١٦** بَلَاطَةً'],
      [11, 'n', 'وَعَدَدُ الصُّفُوفِ **١٢** صَفًّا'],
      [15, 'boy', 'سَالِمٌ: نَعُدُّ الْبَلَاطَ وَاحِدَةً وَاحِدَةً؟'],
      [20, 'boy2', 'خَالِدٌ: نُقَسِّمُ الْمُسْتَطِيلَ إِلَى أَجْزَاءٍ أَسْهَلَ'],
      [26, 'n', 'كَمْ بَلَاطَةً فِي الْأَرْضِيَّةِ؟ وَكَيْفَ نُقَسِّمُهَا؟'],
    ]}
  />
);
