import { Clip, ClipTitle, Face, RIMS, SvgLine, clockText, fade, num, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ٧:٢٠: أربع قفزات خمسات (مثال غير أمثلة الكتاب والقصة) */
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="الْوَقْتُ بِالْخَمْسَاتِ" q="كَمِ الدَّقِيقَةُ؟" /></g>
      <g opacity={tw(t, 5, 5.6)}><Face cx={1000} cy={262} r={186} h={7} m={20} rim={RIMS[2]} fives={t < 17 ? 0 : Math.min(4, 1 + Math.floor((t - 17) / 1.6))} /></g>
      <g opacity={fade(t, 6, 11, 0.3)}><SvgLine x={390} y={270} size={54} fill="#d8232a">السَّاعَةُ: ٧</SvgLine></g>
      <g opacity={fade(t, 11, 17, 0.3)}><SvgLine x={390} y={270} size={54} fill="#1d57a6">الطَّوِيلُ عِنْدَ ٤</SvgLine></g>
      <g opacity={fade(t, 17, 27, 0.3)}><text x={390} y={300} textAnchor="middle" fontSize={130} fontWeight={800} fill="#1d57a6">{num(5 * Math.min(4, Math.max(1, 1 + Math.floor((t - 17) / 1.6))))}</text></g>
      <g opacity={tw(t, 27, 27.6)}><text x={390} y={240} textAnchor="middle" fontSize={130} fontWeight={800} fill="var(--good)">{clockText(7, 20)}</text><SvgLine x={390} y={350} size={44}>السَّابِعَةُ وَعِشْرُونَ دَقِيقَةً</SvgLine></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={35}
    scene={scene}
    captions={[
      [0, 'كَيْفَ نَعْرِفُ **الدَّقَائِقَ** بِسُرْعَةٍ؟'],
      [5, 'الْقَصِيرُ تَجَاوَزَ ٧: السَّاعَةُ **٧**'],
      [11, 'الطَّوِيلُ عِنْدَ **٤**'],
      [17, 'نَقْفِزُ خَمْسَاتٍ: **٥، ١٠، ١٥، ٢٠**'],
      [27, 'السَّاعَةُ **السَّابِعَةُ وَعِشْرُونَ دَقِيقَةً**'],
    ]}
  />
);
