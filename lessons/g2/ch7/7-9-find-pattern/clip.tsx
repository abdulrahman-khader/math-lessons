import { Clip, ClipTitle, Face, RIMS, SvgLine, clockText, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: كل ساعة: ٣:٣٠، ٤:٣٠، ٥:٣٠، والرابعة ٦:٣٠ (مثال غير أمثلة الكتاب والقصة) */
const HS = [3, 4, 5, 6];
const IN = [5, 8, 11, 25];
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="أَبْحَثُ عَنْ نَمَطٍ" q="مَتَى تَبْدَأُ الْحَلْقَةُ الرَّابِعَةُ؟" /></g>
      {HS.map((h, i) => {
        const x = 1210 - i * 340;
        return (
          <g key={h} opacity={tw(t, IN[i], IN[i] + 0.6)}>
            <Face cx={x} cy={210} r={130} h={h} m={30} rim={RIMS[i]} />
            <text x={x} y={430} textAnchor="middle" fontSize={64} fontWeight={800} fill={i === 3 ? 'var(--good)' : 'var(--ink)'}>{clockText(h, 30)}</text>
          </g>
        );
      })}
      {[0, 1, 2].map((i) => <g key={i} opacity={tw(t, i < 2 ? 17 : 24, i < 2 ? 17.6 : 24.6)}><path d={`M${1210 - i * 340 - 60} 62 Q${1040 - i * 340} 0 ${870 - i * 340 + 60} 62`} fill="none" stroke="#d8232a" strokeWidth={6} /><SvgLine x={1040 - i * 340} y={92} size={36} fill="#d8232a">سَاعَةٌ</SvgLine></g>)}
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={37}
    scene={scene}
    captions={[
      [0, 'كَيْفَ يُسَاعِدُنَا **النَّمَطُ** فِي حَلِّ الْمَسْأَلَةِ؟'],
      [5, 'ثَلَاثُ حَلَقَاتٍ: **٣:٣٠**، **٤:٣٠**، **٥:٣٠**'],
      [17, 'الْقَاعِدَةُ: نُضِيفُ **سَاعَةً** كُلَّ مَرَّةٍ'],
      [24, 'نُكْمِلُ النَّمَطَ: **٦:٣٠**'],
      [31, 'الْحَلْقَةُ الرَّابِعَةُ **السَّادِسَةَ وَالنِّصْفَ**'],
    ]}
  />
);
