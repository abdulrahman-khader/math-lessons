import { Clip, ClipCard, ClipTitle, SvgEq, fade, lerp, num, tw } from '@engine';
import voice from './voice';

/*
 * مقطع فكرة الدرس: ٣٨ × ٢٢ تقريبًا ٨٠٠ (مثال غير أمثلة الكتاب).
 * نقرّب العددين، ثم نحذف الأصفار، ونضرب الأعداد الباقية (٤ × ٢ = ٨)، ثم نعيد الأصفار إلى الناتج.
 * كل رقم في جملة الضرب مرسوم وحده، فلا يتداخل في Safari ويتحرك كل صفر في مكانه.
 */

const S = 96;
const Y = 370;
/** مواضع الأرقام من اليمين: ٤٠ × ٢٠ = ٨٠٠ (أرقام كل عدد من اليسار إلى اليمين) */
const X = { a4: 1030, a0: 1078, x: 955, b2: 830, b0: 878, eq: 755, r8: 574, r0a: 624, r0b: 668 };

const D = ({ x, y, v, color = 'var(--ink)', op = 1, size = S }: { x: number; y: number; v: string; color?: string; op?: number; size?: number }) =>
  op <= 0.01 ? null : (
    <text x={x} y={y} opacity={op} fontSize={size} textAnchor="middle" fill={color} direction="ltr" style={{ fontWeight: 800 }}>
      {v}
    </text>
  );

function scene(t: number) {
  // الأصفار: تُحذف عند ٢٤ (تبهت وتحيط بها دائرة حمراء)، ثم عند ٣٦ تنتقل نسخة منها إلى آخر الناتج وتعود هي كما كانت
  const off = tw(t, 24, 25.5) * (1 - tw(t, 36, 37));
  const fly = tw(t, 36, 38);
  const zero = (x0: number, x1: number) => (
    <>
      <D x={x0} y={Y} v="٠" op={lerp(1, 0.3, off)} />
      {off > 0.01 && <circle cx={x0} cy={Y - S * 0.18} r={30} fill="none" stroke="var(--bad)" strokeWidth={6} opacity={off} />}
      {t >= 36 && <D x={lerp(x0, x1, fly)} y={Y - Math.sin(fly * Math.PI) * 110} v="٠" color="var(--good)" />}
    </>
  );
  return (
    <>
      <ClipTitle t={t} title="تَقْدِيرُ نَاتِجِ الضَّرْبِ" q="٣٨ × ٢٢" />
      <g opacity={fade(t, 4.5, 99)}>
        <ClipCard x={250} y={24} w={430} h={110} op={fade(t, 6, 99)} color="var(--ink)">
          <SvgEq x={465} y={102} size={56} parts={[38, '←', { v: 40, color: 'var(--rule)' }]} />
        </ClipCard>
        <ClipCard x={720} y={24} w={430} h={110} op={fade(t, 12, 99)} color="var(--ink)">
          <SvgEq x={935} y={102} size={56} parts={[22, '←', { v: 20, color: 'var(--rule)' }]} />
        </ClipCard>
        <g opacity={fade(t, 18, 99)}>
          <D x={X.a4} y={Y} v={num(4)} />
          {zero(X.a0, X.r0a)}
          <D x={X.x} y={Y} v="×" />
          <D x={X.b2} y={Y} v={num(2)} />
          {zero(X.b0, X.r0b)}
          <D x={X.eq} y={Y} v="=" op={fade(t, 30, 99)} />
          <D x={X.r8} y={Y} v={num(8)} color="var(--good)" op={fade(t, 31, 99)} />
        </g>
        <g opacity={fade(t, 24.5, 36)}>
          <text x={710} y={Y - 170} fontSize={36} textAnchor="middle" fill="var(--bad)" direction="rtl" style={{ fontWeight: 800 }}>نَحْذِفُ الْأَصْفَارَ</text>
        </g>
        <ClipCard x={430} y={420} w={540} h={84} op={fade(t, 42, 99)} color="var(--good)">
          <text x={700} y={476} fontSize={40} textAnchor="middle" direction="rtl" style={{ fontWeight: 800 }}>الناتج ٨٠٠ تقريبًا</text>
        </ClipCard>
      </g>
    </>
  );
}

export const IntroClip = () => (
  <Clip
    voice={voice}
    duration={48}
    scene={scene}
    captions={[
      [0, 'فكرة الدرس'],
      [6, 'نقرّب **٣٨** إلى ٤٠'],
      [12, 'نقرّب **٢٢** إلى ٢٠'],
      [18, 'نضرب: ٤٠ × ٢٠'],
      [24, 'نحذف **الأصفار** من العددين'],
      [30, 'نضرب الباقي: ٤ × ٢ = **٨**'],
      [36, 'نعيد **الصفرين** إلى الناتج'],
      [42, 'الناتج **٨٠٠** تقريبًا'],
    ]}
  />
);
