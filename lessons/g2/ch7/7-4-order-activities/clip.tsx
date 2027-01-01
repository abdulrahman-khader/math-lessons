import { Clip, ClipTitle, Emo, SvgLine, DAYS, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: اليوم الخميس، أمس الأربعاء، غدًا الجمعة (مثال غير أمثلة الكتاب والقصة) */
function scene(t: number) {
  return (
    <>
      <g opacity={1 - tw(t, 4.6, 5)}><ClipTitle t={t} title="الْيَوْمَ وَأَمْسِ وَغَدًا" q="مَتَى يَحْدُثُ الْعَمَلُ؟" /></g>
      <g opacity={tw(t, 5, 5.6)}>
        {DAYS.map((d, i) => {
          const c = i === 5 && t >= 12 ? '#d8232a' : i === 4 && t >= 19 ? '#c98a00' : i === 6 && t >= 26 ? '#1d6fc4' : '';
          const x = 1300 - i * 200;
          return (
            <g key={d}>
              <rect x={x - 92} y={70} width={184} height={110} rx={16} fill={c || '#fff'} stroke="var(--ink)" strokeWidth={4} />
              <text x={x} y={140} textAnchor="middle" fontSize={38} fontWeight={700} fill={c ? '#fff' : 'var(--ink)'}>{d}</text>
            </g>
          );
        })}
      </g>
      <g opacity={tw(t, 12, 12.6)}><Emo x={300} y={300} size={120}>🏡</Emo><SvgLine x={300} y={420} size={46} fill="#d8232a">الْيَوْمَ</SvgLine></g>
      <g opacity={tw(t, 19, 19.6)}><Emo x={500} y={300} size={120}>🏊‍♂️</Emo><SvgLine x={500} y={420} size={46} fill="#c98a00">أَمْسِ</SvgLine></g>
      <g opacity={tw(t, 26, 26.6)}><Emo x={100} y={300} size={120}>🕌</Emo><SvgLine x={100} y={420} size={46} fill="#1d6fc4">غَدًا</SvgLine></g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={39}
    scene={scene}
    captions={[
      [0, 'كَيْفَ نُرَتِّبُ أَعْمَالَنَا بِحَسْبِ **وَقْتِهَا**؟'],
      [5, 'فِي الْأُسْبُوعِ **٧** أَيَّامٍ، مِنَ السَّبْتِ إِلَى الْجُمُعَةِ'],
      [12, '**الْيَوْمَ** الْخَمِيسُ: أَزُورُ جَدِّي'],
      [19, '**أَمْسِ** كَانَ الْأَرْبِعَاءَ: سَبَحْتُ'],
      [26, '**غَدًا** الْجُمُعَةُ: أَذْهَبُ إِلَى الْمَسْجِدِ'],
      [33, 'أَمْسِ **قَبْلَ** الْيَوْمِ، وَغَدًا **بَعْدَهُ**'],
    ]}
  />
);
