import { Clip, ClipTitle, SvgCarryAdd, fade } from '@engine';
import voice from './voice';

/* مقطع فكرة الدرس: ٣٧ + ٢٦ = ٦٣ (مثال غير أمثلة الكتاب) */

function scene(t: number) {
  return (
    <>
      <ClipTitle t={t} title="جَمْعُ عَدَدَيْنِ بِإِعَادَةِ التَّجْمِيعِ" q="٣٧ + ٢٦" size={68} />
      <g opacity={fade(t, 4.5, 99)}>
        <SvgCarryAdd t={t} nums={[37, 26]} at={{ ones: 7, write: 13, carry: 18, tens: 24, end: 30 }} />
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
      [7, 'نجمع الآحاد: ٧ + ٦ = **١٣**'],
      [13, 'نكتب **٣** في خانة الآحاد'],
      [18, 'ونرفع **١** إلى خانة العشرات'],
      [24, 'نجمع العشرات: ١ + ٣ + ٢ = **٦**'],
      [30, '٣٧ + ٢٦ = **٦٣**'],
    ]}
  />
);
