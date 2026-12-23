import { Clip, ClipCard, ClipTitle, fade, SvgLine } from '@engine';
import voice from './voice';

/* مقطع فكرة الدرس: رزم الورق حتى مليون (مثال غير أمثلة الكتاب) */


function scene(t: number) {
  return (
    <>
      <ClipTitle t={t} title="إِلَى الْمِلْيُونِ" q="كل مرة نضرب في ١٠" />
      <g opacity={fade(t, 4.5, 99)}>
        <ClipCard x={230} y={30} w={940} h={100} op={fade(t, 6, 99)} color="var(--ink)">
          <SvgLine x={700} y={96}>١٠ رزم = ١٠٠٠ ورقة</SvgLine>
        </ClipCard>
        <ClipCard x={230} y={148} w={940} h={100} op={fade(t, 13, 99)} color="var(--ink)">
          <SvgLine x={700} y={214}>١٠٠ رزمة = ١٠٠٠٠ ورقة</SvgLine>
        </ClipCard>
        <ClipCard x={230} y={266} w={940} h={100} op={fade(t, 20, 99)} color="var(--ink)">
          <SvgLine x={700} y={332}>١٠٠٠ رزمة = ١٠٠٠٠٠ ورقة</SvgLine>
        </ClipCard>
        <ClipCard x={230} y={384} w={940} h={100} op={fade(t, 27, 99)} color="var(--good)">
          <SvgLine x={700} y={450}>١٠٠٠٠ رزمة = مليون ورقة</SvgLine>
        </ClipCard>
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={34}
    scene={scene}
    captions={[
      [0, 'فكرة الدرس'],
      [6, 'الرزمة ١٠٠ ورقة: ١٠ رزم **١٠٠٠**'],
      [13, '١٠٠ رزمة: **١٠٠٠٠**'],
      [20, '١٠٠٠ رزمة: **١٠٠٠٠٠**'],
      [27, '١٠٠٠٠ رزمة: **مليون** ورقة'],
    ]}
  />
);
