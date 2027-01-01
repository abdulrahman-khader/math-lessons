import { Clip, ClipTiles, ClipTitle, SvgEq, fade, tw } from '@engine';
import voice from './voice';

/* مقطع فكرة الدرس: ٢٧ ÷ ٣ ثم ٢٧٠ و٢٧٠٠ و٢٧٠٠٠ (مثال غير أمثلة الكتاب والقصة) */

/** [بداية السطر، المقسوم، الناتج] */
const ROWS: [number, number, number][] = [
  [6, 27, 9],
  [14, 270, 90],
  [22, 2700, 900],
  [29, 27000, 9000],
];

function scene(t: number) {
  const k = ROWS.filter(([s]) => t >= s).length - 1;
  return (
    <>
      <ClipTitle t={t} title="قسمةُ مضاعفاتِ ١٠ و١٠٠ و١٠٠٠" q="٢٧٠٠٠ ÷ ٣" />
      {k >= 0 && (
        <g transform="translate(20 10)" opacity={fade(t, ROWS[k][0], k < 3 ? ROWS[k + 1][0] : 99, 0.4)}>
          <ClipTiles t={t} at={ROWS[k][0] + 1.6} d={3} q={9} k={k} />
        </g>
      )}
      {ROWS.map(([s, a, q], i) => (
        <g key={a} opacity={tw(t, s, s + 0.6)}>
          <SvgEq x={1090} y={90 + i * 88} size={56} show={t >= s + 3.6 ? 5 : 4} parts={[a, '÷', 3, '=', { v: q, color: 'var(--good)' }]} />
        </g>
      ))}
      <g opacity={tw(t, 36, 36.6)}>
        <SvgEq x={1090} y={470} size={56} color="var(--good)" parts={[3, '×', 9000, '=', 27000]} />
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={45}
    scene={scene}
    captions={[
      [0, 'فِكْرَةُ الدَّرْسِ: ٢٧٠٠٠ ÷ ٣'],
      [6, 'نَبْدَأُ بِالْحَقِيقَةِ الْأَسَاسِيَّةِ: ٢٧ ÷ ٣ = **٩**'],
      [14, '٢٧ عَشَرَةً عَلَى ٣: فِي كُلِّ مَجْمُوعَةٍ **٩ عَشَرَاتٍ**'],
      [22, '٢٧ مِئَةً عَلَى ٣: فِي كُلِّ مَجْمُوعَةٍ **٩ مِئَاتٍ**'],
      [29, '٢٧ أَلْفًا عَلَى ٣: فِي كُلِّ مَجْمُوعَةٍ **٩ آلَافٍ**'],
      [36, 'نَتَحَقَّقُ بِالضَّرْبِ: ٣ × ٩٠٠٠ = **٢٧٠٠٠**'],
    ]}
  />
);
