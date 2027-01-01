import { Clip, ClipTitle, PlaceMatDiv, SvgDiv, divFrames, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ١٣٧ ÷ ٣ (مثال غير أمثلة الكتاب والقصة) */
const F = divFrames(137, 3);
/** متى تظهر كل مرحلة من مراحل القسمة */
const AT = [4, 9, 16, 23, 30];

function scene(t: number) {
  const k = Math.max(0, AT.filter((x) => t >= x).length - 1);
  return (
    <>
      <g opacity={1 - tw(t, AT[0] - 0.3, AT[0])}><ClipTitle t={t} title="القِسمةُ بالمنازلِ" q="١٣٧ ÷ ٣" /></g>
      <g opacity={tw(t, AT[0], AT[0] + 0.6)}>
        <g transform="translate(40 8)"><PlaceMatDiv f={F[k]} d={3} /></g>
        <SvgDiv x={1110} y={74} a={137} d={3} shown={F[k].shown} size={58} />
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={44}
    scene={scene}
    captions={[
      [0, 'نَقْسِمُ: ١٣٧ ÷ ٣'],
      [4, 'مَعَنَا مِئَةٌ، وَ٣ عَشَرَاتٍ، وَ٧ آحَادٍ'],
      [9, 'مِئَةٌ لَا تَكْفِي ٣، فَنَفُكُّهَا: **١٣** عَشَرَةً'],
      [16, 'فِي كُلِّ مَجْمُوعَةٍ **٤** عَشَرَاتٍ، وَبَقِيَتْ عَشَرَةٌ'],
      [23, 'نُنْزِلُ الْآحَادَ: صَارَ مَعَنَا **١٧**'],
      [30, 'فِي كُلِّ مَجْمُوعَةٍ **٥** آحَادٍ، وَبَقِيَ **٢**'],
      [37, 'النَّاتِجُ **٤٥**، وَالْبَاقِي **٢**'],
    ]}
  />
);
