import { Clip, ClipTitle, Emo, SvgEq, SvgLine, num, fade, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ركاب حافلة: صعد ٧، نزل ٩، صعد ٤، فصاروا ٢٠ (مثال غير الكتاب والقصة). نرجع من ٢٠ إلى ١٨ */
const X = [1250, 890, 530, 170];
const V = [18, 25, 16, 20];
const OPS = ['صَعِدَ ٧', 'نَزَلَ ٩', 'صَعِدَ ٤'];
const KNOWN = [34, 27, 20, 12];

function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.4, 4.8)}><ClipTitle t={t} title="الحلُّ عكسيًّا" q="كَمْ كَانُوا فِي الْبِدَايَةِ؟" /></g>
      <g opacity={tw(t, 5, 5.6)}>
        {X.map((x, i) => (
          <g key={x}>
            <Emo x={x} y={110} size={120}>🚌</Emo>
            <rect x={x - 70} y={190} width={140} height={100} rx={18} fill={t >= KNOWN[i] ? '#dff3e4' : '#fff'} stroke={t >= KNOWN[i] ? 'var(--good)' : 'var(--ink)'} strokeWidth={5} />
            <text x={x} y={262} textAnchor="middle" fontSize={64} fontWeight={800} fill="var(--ink)">{t >= KNOWN[i] ? num(V[i]) : '؟'}</text>
          </g>
        ))}
        {OPS.map((o, i) => <g key={o} opacity={tw(t, 5.6 + i * 1.6, 6.2 + i * 1.6)}><SvgLine x={X[i] - 180} y={110} size={36}>{o}</SvgLine><path d={`M${X[i] - 90} 150 H${X[i] - 262} m22 -14 l-22 14 22 14`} fill="none" stroke="var(--ink)" strokeWidth={6} /></g>)}
      </g>
      <g opacity={fade(t, 18, 25, 0.3)}><SvgEq x={700} y={430} size={76} parts={[20, '−', 4, '=', { v: 16, color: 'var(--good)' }]} /></g>
      <g opacity={fade(t, 25, 32, 0.3)}><SvgEq x={700} y={430} size={76} parts={[16, '+', 9, '=', { v: 25, color: 'var(--good)' }]} /></g>
      <g opacity={tw(t, 32, 32.6)}><SvgEq x={700} y={430} size={76} parts={[25, '−', 7, '=', { v: 18, color: 'var(--good)' }]} /></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={45}
    scene={scene}
    captions={[
      [0, 'كَمْ رَاكِبًا كَانَ فِي الْحَافِلَةِ فِي **الْبِدَايَةِ**؟'],
      [5, 'صَعِدَ **٧**، ثُمَّ نَزَلَ **٩**، ثُمَّ صَعِدَ **٤**'],
      [11, 'الْآنَ فِي الْحَافِلَةِ **٢٠** رَاكِبًا، فَنَبْدَأُ مِنْ هُنَا'],
      [18, 'صَعِدَ ٤، فَنَعْكِسُ: **نَطْرَحُ** ٤'],
      [25, 'نَزَلَ ٩، فَنَعْكِسُ: **نَجْمَعُ** ٩'],
      [32, 'صَعِدَ ٧، فَنَعْكِسُ: **نَطْرَحُ** ٧'],
      [39, 'كَانَ فِي الْبِدَايَةِ **١٨** رَاكِبًا'],
    ]}
  />
);
