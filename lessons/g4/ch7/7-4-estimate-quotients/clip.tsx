import { Clip, ClipTitle, NearLine, SvgEq, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ١٧٩٠ ÷ ٣ بين ١٥٠٠ و١٨٠٠ (مثال غير أمثلة الكتاب والقصة) */
function scene(t: number) {
  return (
    <>
      <ClipTitle t={t} title="تقديرُ ناتجِ القسمةِ" q="١٧٩٠ ÷ ٣" />
      <g opacity={tw(t, 5, 5.6)}><g transform="translate(100 20)"><NearLine a={1790} d={3} stage={t < 12 ? 0 : t < 19 ? 1 : 2} /></g></g>
      <g opacity={tw(t, 12.5, 13)}><SvgEq x={1150} y={360} size={50} parts={[3, '×', 600, '=', 1800]} /><SvgEq x={260} y={360} size={50} parts={[3, '×', 500, '=', 1500]} /></g>
      <g opacity={tw(t, 26, 26.6)}><SvgEq x={700} y={470} size={76} show={t > 29 ? 5 : 4} parts={[1800, '÷', 3, '=', { v: 600, color: 'var(--good)' }]} /></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={40}
    scene={scene}
    captions={[
      [0, 'نُقَدِّرُ نَاتِجَ: ١٧٩٠ ÷ ٣'],
      [5, 'الْقِسْمَةُ صَعْبَةٌ، فَنَبْحَثُ عَنْ عَدَدٍ **قَرِيبٍ**'],
      [12, 'الْعَدَدَانِ **١٥٠٠** وَ**١٨٠٠** تَسْهُلُ قِسْمَتُهُمَا عَلَى ٣'],
      [19, 'الْعَدَدُ ١٧٩٠ أَقْرَبُ إِلَى **١٨٠٠**'],
      [26, '١٨٠٠ ÷ ٣ = **٦٠٠**'],
      [33, 'إِذَنْ: النَّاتِجُ **٦٠٠** تَقْرِيبًا'],
    ]}
  />
);
