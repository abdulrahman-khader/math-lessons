import { Clip, ClipTitle, ClipCash, Emo, SvgEq, SvgLine, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ٥٠ و٥ و٢ و٢ = ٥٩، والسعر ٥٨، يكفي (مثال غير أمثلة الكتاب والقصة) */
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="هَلْ يَكْفِي؟" q="مَعَنَا نُقُودٌ، وَنُرِيدُ طَيَّارَةً" /></g>
      <g opacity={tw(t, 5, 5.6)}><Emo x={1230} y={130} size={170}>🪁</Emo><rect x={1120} y={240} width={220} height={80} rx={14} fill="#fff3a8" stroke="var(--ink)" strokeWidth={4} /><SvgLine x={1230} y={296} size={42}>٥٨ رِيَالًا</SvgLine></g>
      <ClipCash v={[50, 5, 2, 2]} x={1040} y={120} s={1.7} gap={44} t={t} at={[16, 19, 22, 25]} seen={(i) => tw(t, 11 + i * 0.4, 11.5 + i * 0.4)} />
      <g opacity={tw(t, 29, 29.6)}><SvgEq x={640} y={430} size={84} parts={[59, '>', 58]} /></g>
      <g opacity={tw(t, 35, 35.6)}><SvgLine x={1180} y={430} size={70} fill="var(--good)">يَكْفِي ✓</SvgLine></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={41}
    scene={scene}
    captions={[
      [0, 'قَبْلَ أَنْ نَشْتَرِيَ نَسْأَلُ: **هَلْ يَكْفِي** مَا مَعَنَا؟'],
      [5, 'سِعْرُ الطَّيَّارَةِ **٥٨** رِيَالًا'],
      [11, 'نُرَتِّبُ نُقُودَنَا مِنَ **الْأَكْبَرِ**'],
      [16, 'نَعُدُّ: **٥٠**، **٥٥**، **٥٧**، **٥٩**'],
      [29, 'نُقَارِنُ: **٥٩** أَكْبَرُ مِنْ **٥٨**'],
      [35, 'الْمَجْمُوعُ أَكْبَرُ مِنَ السِّعْرِ، إِذَنْ **يَكْفِي**'],
    ]}
  />
);
