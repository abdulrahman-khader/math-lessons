import { Clip, ClipCard, ClipTitle, fade, SvgLine } from '@engine';
import voice from './voice';

/* مقطع فكرة الدرس: ٣، ٦، ٩ (مثال غير أمثلة الكتاب) */


function scene(t: number) {
  return (
    <>
      <ClipTitle t={t} title="الأَنْمَاطُ" q="٣، ٦، ٩، ؟" />
      <g opacity={fade(t, 4.5, 99)}>
        <ClipCard x={230} y={30} w={940} h={100} op={fade(t, 6, 99)} color="var(--ink)">
          <SvgLine x={700} y={96}>٣ + ٣ = ٦</SvgLine>
        </ClipCard>
        <ClipCard x={230} y={148} w={940} h={100} op={fade(t, 13, 99)} color="var(--ink)">
          <SvgLine x={700} y={214}>٦ + ٣ = ٩</SvgLine>
        </ClipCard>
        <ClipCard x={230} y={266} w={940} h={100} op={fade(t, 21, 99)} color="var(--good)">
          <SvgLine x={700} y={332}>٩ + ٣ = ١٢</SvgLine>
        </ClipCard>
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={30}
    scene={scene}
    captions={[
      [0, 'فكرة الدرس'],
      [6, 'نضيف **٣**'],
      [13, 'نضيف **٣** مرة أخرى'],
      [21, 'العدد التالي **١٢**'],
    ]}
  />
);
