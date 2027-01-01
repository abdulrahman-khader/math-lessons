import { Clip, ClipTitle, PlaceMatDiv, SvgDiv, divFrames, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ٦١٢ ÷ ٣ (مثال غير أمثلة الكتاب والقصة) */
const F = divFrames(612, 3);
/** متى تظهر كل مرحلة من مراحل القسمة */
const AT = [4, 8, 13, 18, 26, 31];

function scene(t: number) {
  const k = Math.max(0, AT.filter((x) => t >= x).length - 1);
  return (
    <>
      <g opacity={1 - tw(t, AT[0] - 0.3, AT[0])}><ClipTitle t={t} title="النَّاتجُ مِن ثلاثةِ أرقامٍ" q="٦١٢ ÷ ٣" /></g>
      <g opacity={tw(t, AT[0], AT[0] + 0.6)}>
        <g transform="translate(40 8)"><PlaceMatDiv f={F[k]} d={3} /></g>
        <SvgDiv x={1110} y={74} a={612} d={3} shown={F[k].shown} size={52} />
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
      [0, 'نَقْسِمُ: ٦١٢ ÷ ٣'],
      [4, 'نَبْدَأُ مِنْ **أَكْبَرِ مَنْزِلَةٍ**'],
      [8, 'فِي كُلِّ مَجْمُوعَةٍ **مِئَتَانِ**'],
      [13, 'نُنْزِلُ الْعَشَرَاتِ: مَعَنَا **عَشَرَةٌ** وَاحِدَةٌ'],
      [18, 'لَا تَكْفِي ٣، فَنَكْتُبُ **صِفْرًا** فِي الْعَشَرَاتِ'],
      [26, 'نُنْزِلُ الْآحَادَ: مَعَنَا **١٢**'],
      [31, 'فِي كُلِّ مَجْمُوعَةٍ **٤** آحَادٍ'],
      [37, 'النَّاتِجُ **٢٠٤**، وَلَا نَنْسَى **الصِّفْرَ**'],
    ]}
  />
);
