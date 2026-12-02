import { Clip, ClipTitle, SvgCarryAdd, fade } from '@engine';
import voice from './voice';

/* مقطع فكرة الدرس: ٥٨ + ٦ = ٦٤ (مثال غير أمثلة الكتاب) */

function scene(t: number) {
  return (
    <>
      <ClipTitle t={t} title="الرَّقْمُ الْمَحْمُولُ" q="٥٨ + ٦" />
      <g opacity={fade(t, 4.5, 99)}>
        <SvgCarryAdd t={t} nums={[58, 6]} at={{ ones: 7, write: 13, carry: 18, tens: 24, end: 30 }} />
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={36}
    scene={scene}
    captions={[
      [0, 'فكرة الدرس'],
      [7, 'نجمع الآحاد: ٨ + ٦ = **١٤**'],
      [13, 'نكتب **٤** في خانة الآحاد'],
      [18, 'ونرفع **١** إلى خانة العشرات'],
      [24, 'نجمع العشرات: ١ + ٥ = **٦**'],
      [30, '٥٨ + ٦ = **٦٤**'],
    ]}
  />
);
