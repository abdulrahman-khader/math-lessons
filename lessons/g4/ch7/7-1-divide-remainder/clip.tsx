import { Clip, ClipDiv, ClipTitle, SvgLine, fade, tw } from '@engine';
import voice from './voice';

/* مقطع فكرة الدرس: ٨٧ ÷ ٥ = ١٧ والباقي ٢، ثم التحقق (مثال غير أمثلة الكتاب) */

function scene(t: number) {
  return (
    <>
      <ClipTitle t={t} title="الْقِسْمَةُ مَعَ بَاقٍ" q="٨٧ ÷ ٥" />
      <g opacity={fade(t, 4.5, 99)}>
        <ClipDiv t={t} a={87} d={5} at={[6, 15, 22]}>
          <SvgLine x={1150} y={430} size={44} fill="var(--good)" op={tw(t, 32, 33)}>١٧ × ٥ + ٢ = ٨٧</SvgLine>
        </ClipDiv>
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={40}
    scene={scene}
    captions={[
      [0, 'فِكْرَةُ الدَّرْسِ: **٨٧ ÷ ٥**'],
      [5, 'نُقَسِّمُ الْعَشَرَاتِ: **عَشَرَةٌ** فِي كُلِّ مَجْمُوعَةٍ، وَتَبْقَى **٣** عَشَرَاتٍ'],
      [14, 'نُنْزِلُ الْآحَادَ، فَيَصِيرُ مَعَنَا **٣٧**'],
      [21, 'نُقَسِّمُ **٣٧** عَلَى **٥**: النَّاتِجُ **٧** وَالْبَاقِي **٢**'],
      [31, 'نَتَحَقَّقُ: نَضْرِبُ، ثُمَّ نَجْمَعُ الْبَاقِيَ: **٨٧**'],
    ]}
  />
);
