import { Clip, ClipTitle, Emo, SvgEq, SvgLine, fade, tw } from '@engine';
import voice from './voice';

/* مقطع الفكرة: ٧ مركبات (دراجات وسيارات) لها ٢٠ عجلة. التخمين الأول ٥ و٢، والثاني ٤ و٣ (مثال غير الكتاب والقصة) */
const Row = ({ bikes, t, at }: { bikes: number; t: number; at: number }) => <>{Array.from({ length: 7 }, (_, i) => <Emo key={i} x={1210 - i * 170} y={120} size={110} op={tw(t, at + i * 0.15, at + 0.4 + i * 0.15)}>{i < bikes ? '🚲' : '🚗'}</Emo>)}</>;

function scene(t: number) {
  return (
    <>
      <ClipTitle t={t} title="نُخَمِّنُ وَنَتَحَقَّقُ" q="٧ مَرْكَبَاتٍ، وَ٢٠ عَجَلَةً" />
      <g opacity={fade(t, 5, 23, 0.4)}>
        <Row bikes={5} t={t} at={11} />
        <g opacity={tw(t, 11, 11.6)}><SvgLine x={700} y={270} size={46}>٥ دَرَّاجَاتٍ وَسَيَّارَتَانِ</SvgLine></g>
        <g opacity={tw(t, 15, 15.6)}><SvgEq x={700} y={370} size={66} parts={[10, '+', 8, '=', 18]} /></g>
        <g opacity={tw(t, 18.5, 19)}><SvgLine x={700} y={470} size={46} fill="var(--bad)">١٨ أَقَلُّ مِنْ ٢٠</SvgLine></g>
      </g>
      <g opacity={fade(t, 5, 11, 0.4)}><Emo x={900} y={150} size={150}>🚲</Emo><Emo x={500} y={150} size={150}>🚗</Emo><SvgLine x={900} y={330} size={50}>عَجَلَتَانِ</SvgLine><SvgLine x={500} y={330} size={50}>٤ عَجَلَاتٍ</SvgLine></g>
      <g opacity={tw(t, 23, 23.6)}>
        <Row bikes={4} t={t} at={23} />
        <g opacity={tw(t, 25, 25.6)}><SvgLine x={700} y={270} size={46}>٤ دَرَّاجَاتٍ وَ٣ سَيَّارَاتٍ</SvgLine></g>
        <g opacity={tw(t, 30, 30.6)}><SvgEq x={700} y={370} size={66} parts={[8, '+', 12, '=', { v: 20, color: 'var(--good)' }]} /></g>
        <g opacity={tw(t, 34, 34.6)}><SvgLine x={700} y={470} size={46} fill="var(--good)">٢٠ عَجَلَةً ✓</SvgLine></g>
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={42}
    scene={scene}
    captions={[
      [0, 'فِي الْمَوْقِفِ **٧** مَرْكَبَاتٍ لَهَا **٢٠** عَجَلَةً'],
      [5, 'لِلدَّرَّاجَةِ **عَجَلَتَانِ**، وَلِلسَّيَّارَةِ **٤**'],
      [11, 'نُخَمِّنُ: **٥** دَرَّاجَاتٍ وَسَيَّارَتَانِ'],
      [17, '١٨ عَجَلَةً: **أَقَلُّ** مِنَ الْمَطْلُوبِ'],
      [23, 'نَزِيدُ السَّيَّارَاتِ: **٤** دَرَّاجَاتٍ وَ**٣** سَيَّارَاتٍ'],
      [30, '٨ + ١٢ = **٢٠**، وَهَذَا صَحِيحٌ'],
      [36, 'كُلُّ تَخْمِينٍ **يُسَاعِدُنَا** فِي التَّخْمِينِ الَّذِي بَعْدَهُ'],
    ]}
  />
);
