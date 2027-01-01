import { Clip, ClipTitle, Face, RIMS, SvgLine, fade, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: من ١٠ إلى ١١: يدور الطويل دورة (مثال غير أمثلة الكتاب والقصة) */
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="السَّاعَةُ الْكَامِلَةُ" q="مَاذَا يَقُولُ الْعَقْرَبَانِ؟" /></g>
      <g opacity={tw(t, 5, 5.6)}>
        <Face cx={1000} cy={265} r={225} h={t < 31 ? 10 : 11} m={t < 31 ? 60 * tw(t, 24, 30.9) : 0} rim={RIMS[2]} hand={t >= 11.5} now={t >= 7 && t < 11 ? 10 : t >= 13 && t < 17 ? 12 : t >= 32 ? 11 : undefined} />
      </g>
      <g opacity={fade(t, 6, 11, 0.3)}><SvgLine x={390} y={270} size={54} fill="#d8232a">الْقَصِيرُ: السَّاعَاتُ</SvgLine></g>
      <g opacity={fade(t, 12, 17, 0.3)}><SvgLine x={390} y={270} size={54} fill="#1d57a6">الطَّوِيلُ: الدَّقَائِقُ</SvgLine></g>
      <g opacity={fade(t, 17, 24, 0.3)}><SvgLine x={390} y={270} size={60}>السَّاعَةُ الْعَاشِرَةُ</SvgLine></g>
      <g opacity={tw(t, 32, 32.6)}><SvgLine x={390} y={270} size={54} fill="var(--good)">السَّاعَةُ الْحَادِيَةَ عَشْرَةَ</SvgLine></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={38}
    scene={scene}
    captions={[
      [0, 'مَاذَا يَقُولُ لَنَا **عَقْرَبَا** السَّاعَةِ؟'],
      [5, 'الْعَقْرَبُ **الْقَصِيرُ** يُشِيرُ إِلَى السَّاعَةِ: ١٠'],
      [11, 'الْعَقْرَبُ **الطَّوِيلُ** عِنْدَ ١٢'],
      [17, 'نَقُولُ: **السَّاعَةُ الْعَاشِرَةُ**'],
      [24, 'يَدُورُ الطَّوِيلُ **دَوْرَةً كَامِلَةً**، فَتَمُرُّ سَاعَةٌ'],
      [32, 'صَارَتِ **السَّاعَةُ الْحَادِيَةَ عَشْرَةَ**'],
    ]}
  />
);
