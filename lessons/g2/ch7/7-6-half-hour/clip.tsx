import { Clip, ClipTitle, Face, RIMS, SvgLine, fade, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: من ١٢:٠٠ إلى ١٢:٣٠ (مثال غير أمثلة الكتاب والقصة) */
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="نِصْفُ السَّاعَةِ" q="أَيْنَ يَقِفُ الْعَقْرَبَانِ؟" /></g>
      <g opacity={tw(t, 5, 5.6)}><Face cx={1000} cy={265} r={225} h={12} m={30 * tw(t, 11, 17)} rim={RIMS[1]} shade={30 * tw(t, 11, 17)} now={t >= 18 && t < 24 ? 6 : undefined} /></g>
      <g opacity={fade(t, 5, 11, 0.3)}><SvgLine x={390} y={270} size={52}>السَّاعَةُ الثَّانِيَةَ عَشْرَةَ</SvgLine></g>
      <g opacity={fade(t, 17, 24, 0.3)}><SvgLine x={390} y={270} size={56} fill="#1d57a6">الطَّوِيلُ عِنْدَ ٦</SvgLine></g>
      <g opacity={fade(t, 24, 31, 0.3)}><SvgLine x={390} y={270} size={54} fill="#d8232a">الْقَصِيرُ بَيْنَ ١٢ وَ١</SvgLine></g>
      <g opacity={tw(t, 31, 31.6)}><SvgLine x={390} y={270} size={46} fill="var(--good)">الثَّانِيَةَ عَشْرَةَ وَالنِّصْفُ</SvgLine></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={37}
    scene={scene}
    captions={[
      [0, 'أَيْنَ يَقِفُ الْعَقْرَبَانِ فِي **نِصْفِ السَّاعَةِ**؟'],
      [5, 'السَّاعَةُ الْآنَ **الثَّانِيَةَ عَشْرَةَ**'],
      [11, 'يَدُورُ الطَّوِيلُ **نِصْفَ دَوْرَةٍ**'],
      [17, 'صَارَ الطَّوِيلُ عِنْدَ **٦**: مَرَّتْ ٣٠ دَقِيقَةً'],
      [24, 'وَالْقَصِيرُ تَحَرَّكَ قَلِيلًا: **بَيْنَ ١٢ وَ١**'],
      [31, 'نَقُولُ: **الثَّانِيَةَ عَشْرَةَ وَالنِّصْفُ**'],
    ]}
  />
);
