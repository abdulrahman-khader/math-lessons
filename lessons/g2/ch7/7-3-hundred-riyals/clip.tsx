import { Clip, ClipTitle, Cash, ClipCash, SvgLine, num, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ٥٠ وأربع عشرات وخمستان = ١٠٠ (مثال غير أمثلة الكتاب والقصة) */
/** الصف الثاني: العشرة الرابعة ثم الخمستان، والعد يكمل من ٨٠ */
const MORE = [{ v: 10 as const, in: 12.2, at: 20, sum: 90 }, { v: 5 as const, in: 22.5, at: 28, sum: 95 }, { v: 5 as const, in: 23.5, at: 30, sum: 100 }];
const ClipAfter = ({ t }: { t: number }) => (
  <>
    {MORE.map((m, i) => (
      <g key={m.at}>
        <Cash v={m.v} x={1154 - i * 226} y={60} s={1.35} op={tw(t, m.in, m.in + 0.5)} />
        {t >= m.at && <text x={1242 - i * 226} y={212} textAnchor="middle" fontSize={60} fontWeight={800} fill={i === 2 ? 'var(--good)' : 'var(--ink)'}>{num(m.sum)}</text>}
      </g>
    ))}
  </>
);
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="١٠٠ رِيَالٍ" q="كَيْفَ نُكَوِّنُهَا؟" /></g>
      <ClipCash v={[50, 10, 10, 10]} x={1330} y={60} s={1.35} gap={50} t={t} at={[7, 14, 16, 18]} seen={(i) => tw(t, [5, 11, 11.4, 11.8][i], [5.5, 11.5, 11.9, 12.3][i])} />
      <g transform="translate(0 210)"><ClipAfter t={t} /></g>
      <g opacity={tw(t, 34, 34.6)}><Cash v={100} x={170} y={300} s={2} /><SvgLine x={460} y={385} size={80}>=</SvgLine></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={41}
    scene={scene}
    captions={[
      [0, 'كَيْفَ نُكَوِّنُ **١٠٠** رِيَالٍ مِنْ أَوْرَاقٍ أَصْغَرَ؟'],
      [5, 'نَبْدَأُ بِوَرَقَةِ **٥٠**'],
      [11, 'نُضِيفُ عَشَرَاتٍ: **٦٠**، **٧٠**، **٨٠**، **٩٠**'],
      [22, 'بَقِيَ عَشَرَةٌ: نُضِيفُ خَمْسَةً وَخَمْسَةً'],
      [28, '**٩٥**، ثُمَّ **١٠٠**'],
      [34, 'هَذِهِ الْأَوْرَاقُ كُلُّهَا تُسَاوِي **١٠٠** رِيَالٍ'],
    ]}
  />
);
