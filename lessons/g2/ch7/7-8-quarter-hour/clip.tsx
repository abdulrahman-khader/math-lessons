import { Clip, ClipTitle, Face, RIMS, SvgLine, clockText, fade, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ٥:٠٠ ثم ٥:١٥ ثم ٥:٣٠ ثم ٥:٤٥ (مثال غير أمثلة الكتاب والقصة) */
const min = (t: number) => 15 * (tw(t, 10, 13) + tw(t, 18, 21) + tw(t, 26, 29));
const SAY: [number, number, string, number, string][] = [[5.5, 10, 'الْخَامِسَةُ', 0, 'var(--ink)'], [13, 18, 'الْخَامِسَةُ وَالرُّبْعُ', 15, '#1e8a4c'], [21, 26, 'الْخَامِسَةُ وَالنِّصْفُ', 30, '#1d6fc4'], [29, 99, 'السَّادِسَةُ إِلَّا الرُّبْعَ', 45, '#d8232a']];
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="رُبْعُ السَّاعَةِ" q="كَمْ دَقِيقَةً؟" /></g>
      <g opacity={tw(t, 5, 5.6)}><Face cx={1000} cy={265} r={225} h={5} m={min(t)} rim={RIMS[3]} shade={min(t)} /></g>
      {SAY.map(([a, b, x, m, c]) => (
        <g key={x} opacity={fade(t, a, b, 0.3)}>
          <text x={390} y={220} textAnchor="middle" fontSize={110} fontWeight={800} fill={c}>{clockText(5, m)}</text>
          <SvgLine x={390} y={340} size={50} fill={c}>{x}</SvgLine>
        </g>
      ))}
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={40}
    scene={scene}
    captions={[
      [0, 'كَمْ دَقِيقَةً فِي **رُبْعِ السَّاعَةِ**؟'],
      [5, 'السَّاعَةُ الْآنَ **الْخَامِسَةُ**'],
      [10, 'رُبْعُ دَوْرَةٍ: **١٥** دَقِيقَةً، الْخَامِسَةُ وَالرُّبْعُ'],
      [18, 'رُبْعٌ آخَرُ: **٣٠** دَقِيقَةً، الْخَامِسَةُ وَالنِّصْفُ'],
      [26, 'رُبْعٌ ثَالِثٌ: **٤٥** دَقِيقَةً'],
      [32, 'بَقِيَ رُبْعٌ حَتَّى السَّادِسَةِ: **السَّادِسَةُ إِلَّا الرُّبْعَ**'],
    ]}
  />
);
