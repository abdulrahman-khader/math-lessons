import type { ReactNode } from 'react';
import { useSlide } from '../context';
import { num } from '../digits';
import type { HlKey, SlideDef } from '../types';
import { Cols, Eq, NumMark, QCol, SlideHead } from './Layout';
import { Solution, Step } from './Steps';

/*
 * «نَشْتَرِي بِالنُّقُودِ»: ثلاثة أسئلة شراء بعد أسئلة «أتأكد»، يمثّلها الطلاب بالنقود الورقية في الفصل.
 * على اليسار رفّ الدكان: صورة كل غرض واسمه وبطاقة سعره، وتحته ما مع المشتري من أوراق نقدية.
 * الخطوة تُبرز الغرض الذي تذكره (n0، n1، …) أو النقود (n8).
 */

export interface ShopItem {
  pic: string;
  /** الاسم مرفوعًا معرّفًا على بطاقة الغرض: «الْقَلَمُ» */
  nom: string;
  /** الاسم مجرورًا في السؤال والخطوات: «الْقَلَمِ» */
  gen: string;
  /** السعر بالريال؛ null = مجهول (يظهر «؟») */
  price: number | null;
}
export interface ShopStep {
  text: ReactNode;
  hl?: readonly HlKey[];
  kind?: 'ans';
  label?: ReactNode;
}
export interface ShopQ {
  items: ShopItem[];
  /** الأوراق النقدية مع المشتري */
  wallet?: number[];
  who?: string;
  q: ReactNode;
  steps: ShopStep[];
  notes?: string;
}

/** «١ رِيَالٌ، ٢ رِيَالَانِ، ٣–١٠ رِيَالَاتٍ، ١١–٩٩ رِيَالًا، ١٠٠ رِيَالٍ» */
export function riyal(n: number): string {
  if (n === 1) return 'رِيَالٌ وَاحِدٌ';
  if (n === 2) return 'رِيَالَانِ';
  const r = n % 100;
  const w = r >= 3 && r <= 10 ? 'رِيَالَاتٍ' : r >= 11 ? 'رِيَالًا' : 'رِيَالٍ';
  return `${num(n)} ${w}`;
}

/** ورقة نقدية بسيطة: لونها وقيمتها فقط (ليست صورة العملة الحقيقية) */
export function Banknote({ v }: { v: number }) {
  return (
    <span className="bnote" data-v={v}>
      <b>{num(v)}</b>
      <small>رِيَالٌ</small>
    </span>
  );
}

function Shelf({ items, wallet, who }: { items: ShopItem[]; wallet?: number[]; who: string }) {
  const { nowHl } = useSlide();
  return (
    <div className="shop">
      <div className={'shopitems n' + items.length}>
        {items.map((it, i) => (
          <div key={i} className={'shopit' + (nowHl.has(`n${i}`) ? ' hl' : '')}>
            <span className="pic">{it.pic}</span>
            <span className="nm">{it.nom}</span>
            <span className="tag">{it.price === null ? '؟' : riyal(it.price)}</span>
          </div>
        ))}
      </div>
      {wallet && (
        <div className={'wallet' + (nowHl.has('n8') ? ' hl' : '')}>
          <span className="cap">مَعَ {who}</span>
          <div className="notes">
            {wallet.map((v, i) => (
              <Banknote key={i} v={v} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ShopContent({ q, k, n }: { q: ShopQ; k: number; n: number }) {
  return (
    <>
      <SlideHead tag={`نَشْتَرِي بِالنُّقُودِ ${num(k)} مِنْ ${num(n)}`} kind="ex">
        مِنَ الدُّكَّانِ
      </SlideHead>
      <Cols>
        <QCol>
          <p className={'qtext' + (q.items.length > 2 || q.steps.length > 5 ? ' long' : '')}>{q.q}</p>
          <Solution>
            {q.steps.map((s, i) => (
              <Step key={i} hl={s.hl} kind={s.kind} label={s.label}>
                {s.text}
              </Step>
            ))}
          </Solution>
        </QCol>
        <Shelf items={q.items} wallet={q.wallet} who={whoGen(q.who ?? 'سَالِمٌ')} />
      </Cols>
    </>
  );
}

/** «سَالِمٌ» ← «سَالِمٍ» بعد «مَعَ» */
const whoGen = (w: string) => w.replace(/ٌ$/, 'ٍ');

/** شرائح أسئلة الشراء؛ تُوضع في الدرس بعد آخر شريحة «أتأكد» (أو «أتدرب» مع after: 'practice') */
export function shop(qs: ShopQ[], after: 'practice' | 'check' = 'check'): SlideDef[] {
  return qs.map((q, i) => ({
    sec: after,
    min: 2,
    notes: q.notes ?? 'يمثّل طالبان الشراء بالنقود الورقية: واحد بائع وواحد مشترٍ، والفصل يحسب ثم نكشف الخطوات.',
    content: <ShopContent q={q} k={i + 1} n={qs.length} />,
  }));
}

/* ---------- أغراض الدكان ---------- */
const I = (pic: string, nom: string, gen: string) => (price: number | null): ShopItem => ({ pic, nom, gen, price });
export const items = {
  pen: I('✏️', 'الْقَلَمُ', 'الْقَلَمِ'),
  book: I('📕', 'الْقِصَّةُ', 'الْقِصَّةِ'),
  notebook: I('📒', 'الدَّفْتَرُ', 'الدَّفْتَرِ'),
  bag: I('🎒', 'الْحَقِيبَةُ', 'الْحَقِيبَةِ'),
  ball: I('⚽', 'الْكُرَةُ', 'الْكُرَةِ'),
  juice: I('🧃', 'الْعَصِيرُ', 'الْعَصِيرِ'),
  apple: I('🍎', 'التُّفَّاحَةُ', 'التُّفَّاحَةِ'),
  car: I('🚗', 'السَّيَّارَةُ', 'السَّيَّارَةِ'),
  cap: I('🧢', 'الْقُبَّعَةُ', 'الْقُبَّعَةِ'),
  watch: I('⌚', 'السَّاعَةُ', 'السَّاعَةِ'),
  kite: I('🪁', 'الطَّائِرَةُ الْوَرَقِيَّةُ', 'الطَّائِرَةِ الْوَرَقِيَّةِ'),
  crayons: I('🖍️', 'الْأَلْوَانُ', 'الْأَلْوَانِ'),
  cookie: I('🍪', 'الْبَسْكَوِيتُ', 'الْبَسْكَوِيتِ'),
  game: I('🎮', 'اللُّعْبَةُ', 'اللُّعْبَةِ'),
  shoes: I('👟', 'الْحِذَاءُ', 'الْحِذَاءِ'),
  bike: I('🚲', 'الدَّرَّاجَةُ', 'الدَّرَّاجَةِ'),
  tablet: I('📱', 'الْجِهَازُ', 'الْجِهَازِ'),
  dates: I('🌴', 'عُلْبَةُ التَّمْرِ', 'عُلْبَةِ التَّمْرِ'),
  ruler: I('📏', 'الْمِسْطَرَةُ', 'الْمِسْطَرَةِ'),
  shirt: I('👕', 'الْقَمِيصُ', 'الْقَمِيصِ'),
  tent: I('⛺', 'الْخَيْمَةُ', 'الْخَيْمَةِ'),
  lamp: I('🔦', 'الْمِصْبَاحُ', 'الْمِصْبَاحِ'),
};

/* ---------- قوالب الأسئلة ---------- */
const ans = (n: number, label: string, extra = ''): ShopStep => ({ text: riyal(n) + extra, kind: 'ans', label });
const priceStep = (it: ShopItem, i: number): ShopStep => ({ text: <><NumMark>{num(it.price!)}</NumMark> ثَمَنُ {it.gen}</>, hl: [`n${i}` as HlKey] });
const walletStep = (v: number, who: string): ShopStep => ({ text: <><NumMark>{num(v)}</NumMark> مَعَ {whoGen(who)}</>, hl: ['n8'] });
const sumOf = (xs: ShopItem[]) => xs.reduce((a, x) => a + x.price!, 0);
const eqSum = (xs: number[], s: number) => <Eq>{`${xs.map(num).join(' + ')} = ${num(s)}`}</Eq>;
const round10 = (n: number) => Math.round(n / 10) * 10;

/** ثمن غرضين أو أكثر معًا */
export function total(xs: ShopItem[], how?: ReactNode): ShopQ {
  const s = sumOf(xs);
  const names = xs.map((x) => x.gen);
  const list = names.length === 2 ? `${names[0]} وَ${names[1]}` : `${names.slice(0, -1).join('، وَ')}، وَ${names.at(-1)}`;
  return {
    items: xs,
    q: <>كَمْ رِيَالًا ثَمَنُ {list} مَعًا؟</>,
    steps: [...xs.map(priceStep), { text: how ?? 'نَجْمَعُ لِنَعْرِفَ الثَّمَنَ كُلَّهُ' }, { text: eqSum(xs.map((x) => x.price!), s) }, ans(s, 'الثَّمَنُ')],
  };
}

/** الباقي بعد الدفع بورقة نقدية */
export function change(it: ShopItem, paid: number, opts: { who?: string; how?: ReactNode; check?: boolean; have?: boolean } = {}): ShopQ {
  const who = opts.who ?? 'خَالِدٌ';
  const r = paid - it.price!;
  return {
    items: [it],
    wallet: opts.have ? notesFor(paid) : [paid],
    who,
    q: opts.have ? (
      <>مَعَ {whoGen(who)} {riyal(paid)}، دَفَعَ مِنْهَا ثَمَنَ {it.gen}. كَمْ رِيَالًا بَقِيَ مَعَهُ؟</>
    ) : (
      <>مَعَ {whoGen(who)} وَرَقَةٌ بِـ{riyal(paid)}، دَفَعَ بِهَا ثَمَنَ {it.gen}. كَمْ رِيَالًا بَقِيَ مَعَهُ؟</>
    ),
    steps: [
      walletStep(paid, who),
      priceStep(it, 0),
      { text: opts.how ?? 'نَطْرَحُ لِنَعْرِفَ الْبَاقِيَ' },
      { text: <Eq>{`${num(paid)} − ${num(it.price!)} = ${num(r)}`}</Eq> },
      ...(opts.check ? [{ text: <>نَتَحَقَّقُ بِالْجَمْعِ: <Eq>{`${num(r)} + ${num(it.price!)} = ${num(paid)}`}</Eq></> }] : []),
      ans(r, 'الْبَاقِي'),
    ],
  };
}

/** بكم يزيد ثمن غرض على آخر */
export function diff(a: ShopItem, b: ShopItem, how?: ReactNode): ShopQ {
  const d = a.price! - b.price!;
  return {
    items: [a, b],
    q: <>بِكَمْ رِيَالًا يَزِيدُ ثَمَنُ {a.gen} عَلَى ثَمَنِ {b.gen}؟</>,
    steps: [priceStep(a, 0), priceStep(b, 1), { text: how ?? 'نَطْرَحُ لِنَعْرِفَ الْفَرْقَ' }, { text: <Eq>{`${num(a.price!)} − ${num(b.price!)} = ${num(d)}`}</Eq> }, ans(d, 'الْفَرْقُ')],
  };
}

/** «لِلْقَلَمِ»، «لِعُلْبَةِ» */
const li = (g: string) => (g.startsWith('ال') ? 'لِ' + g.slice(1) : 'لِ' + g);

/** ثمن غرض مجهول: دفع ورقة وأخذ الباقي (الحل عكسي) */
export function missing(it: ShopItem, paid: number, rest: number, who = 'سَالِمٌ'): ShopQ {
  const p = paid - rest;
  return {
    items: [{ ...it, price: null }],
    wallet: [paid],
    who,
    q: <>دَفَعَ {who} وَرَقَةً بِـ{riyal(paid)} ثَمَنًا {li(it.gen)}، وَبَقِيَ لَهُ {riyal(rest)}. كَمْ ثَمَنُ {it.gen}؟</>,
    steps: [
      walletStep(paid, who),
      { text: <><NumMark>{num(rest)}</NumMark> الْبَاقِي</> },
      { text: 'نَطْرَحُ الْبَاقِيَ مِمَّا دَفَعَ' },
      { text: <Eq>{`${num(paid)} − ${num(rest)} = ${num(p)}`}</Eq> },
      ans(p, 'الثَّمَنُ'),
    ],
  };
}

/** ثمن عدة قطع لها السعر نفسه */
export function many(it: ShopItem, n: number, what: string, how?: ReactNode, priceFirst = false): ShopQ {
  const t = n * it.price!;
  const eq = priceFirst ? `${num(it.price!)} × ${num(n)} = ${num(t)}` : `${num(n)} × ${num(it.price!)} = ${num(t)}`;
  return {
    items: [it],
    q: <>كَمْ رِيَالًا ثَمَنُ {num(n)} {what}؟</>,
    steps: [priceStep(it, 0), { text: how ?? 'نَضْرِبُ: الْقِطَعُ لَهَا السِّعْرُ نَفْسُهُ' }, { text: <Eq>{eq}</Eq> }, ans(t, 'الثَّمَنُ')],
  };
}

/** تقدير ثمن غرضين بالتقريب إلى أقرب عشرة */
export function estTotal(a: ShopItem, b: ShopItem): ShopQ {
  const A = round10(a.price!), B = round10(b.price!);
  return {
    items: [a, b],
    q: <>كَمْ رِيَالًا تَقْرِيبًا ثَمَنُ {a.gen} وَ{b.gen} مَعًا؟</>,
    steps: [
      { text: <>نُقَرِّبُ <Eq>{`${num(a.price!)} ← ${num(A)}`}</Eq></>, hl: ['n0'] },
      { text: <>نُقَرِّبُ <Eq>{`${num(b.price!)} ← ${num(B)}`}</Eq></>, hl: ['n1'] },
      { text: eqSum([A, B], A + B) },
      ans(A + B, 'الثَّمَنُ تَقْرِيبًا'),
    ],
  };
}

/** تقدير الباقي أو الفرق بالتقريب إلى أقرب عشرة */
export function estDiff(a: ShopItem, b: ShopItem): ShopQ {
  const A = round10(a.price!), B = round10(b.price!);
  return {
    items: [a, b],
    q: <>بِكَمْ رِيَالًا تَقْرِيبًا يَزِيدُ ثَمَنُ {a.gen} عَلَى ثَمَنِ {b.gen}؟</>,
    steps: [
      { text: <>نُقَرِّبُ <Eq>{`${num(a.price!)} ← ${num(A)}`}</Eq></>, hl: ['n0'] },
      { text: <>نُقَرِّبُ <Eq>{`${num(b.price!)} ← ${num(B)}`}</Eq></>, hl: ['n1'] },
      { text: <Eq>{`${num(A)} − ${num(B)} = ${num(A - B)}`}</Eq> },
      ans(A - B, 'الْفَرْقُ تَقْرِيبًا'),
    ],
  };
}

/** هل تكفي النقود لشراء الأغراض؟ */
export function enough(xs: ShopItem[], have: number, who = 'سَالِمٌ'): ShopQ {
  const s = sumOf(xs);
  const ok = s <= have;
  const names = xs.map((x) => x.gen).join(' وَ');
  return {
    items: xs,
    wallet: notesFor(have),
    who,
    q: <>مَعَ {whoGen(who)} {riyal(have)}. هَلْ تَكْفِي لِشِرَاءِ {names}؟</>,
    steps: [
      ...xs.map(priceStep),
      { text: eqSum(xs.map((x) => x.price!), s) },
      { text: <><NumMark>{num(s)}</NumMark> {s === have ? 'يُسَاوِي' : ok ? 'أَقَلُّ مِنْ' : 'أَكْثَرُ مِنْ'} <NumMark>{num(have)}</NumMark></>, hl: ['n8'] },
      { text: ok ? 'نَعَمْ، تَكْفِي' : 'لَا تَكْفِي', kind: 'ans', label: 'الْجَوَابُ' },
    ],
  };
}

/** ثمن عدة قطع ثم الباقي من ورقة نقدية */
export function manyChange(it: ShopItem, n: number, what: string, paid: number, who = 'سَالِمٌ'): ShopQ {
  const t = n * it.price!;
  return {
    items: [it],
    wallet: [paid],
    who,
    q: <>اشْتَرَى {who} {num(n)} {what}، وَدَفَعَ وَرَقَةً بِـ{riyal(paid)}. كَمْ رِيَالًا بَقِيَ لَهُ؟</>,
    steps: [
      priceStep(it, 0),
      { text: <>ثَمَنُ الْقِطَعِ: <Eq>{`${num(n)} × ${num(it.price!)} = ${num(t)}`}</Eq></> },
      { text: <>الْبَاقِي: <Eq>{`${num(paid)} − ${num(t)} = ${num(paid - t)}`}</Eq></>, hl: ['n8'] },
      ans(paid - t, 'الْبَاقِي'),
    ],
  };
}

/** عدد الأصفار في آخر العدد */
const zeros = (n: number) => { let z = 0; while (n > 0 && n % 10 === 0) (n /= 10, z++); return z; };

/** تقدير ثمن عدة قطع: نقرّب السعر (والعدد إن كان من رقمين) ثم نضرب */
export function estMany(it: ShopItem, n: number, what: string): ShopQ {
  const p = it.price!;
  const P = p >= 100 ? Math.round(p / 100) * 100 : round10(p);
  const N = n >= 10 ? round10(n) : n;
  return {
    items: [it],
    q: <>كَمْ رِيَالًا تَقْرِيبًا ثَمَنُ {num(n)} {what}؟</>,
    steps: [
      { text: <>نُقَرِّبُ السِّعْرَ: <Eq>{`${num(p)} ← ${num(P)}`}</Eq></>, hl: ['n0'] },
      ...(N !== n ? [{ text: <>نُقَرِّبُ الْعَدَدَ: <Eq>{`${num(n)} ← ${num(N)}`}</Eq></> }] : []),
      // ننقل الأصفار بعد «=» ثم نضرب الباقي ونكتبه بعدها
      { text: <>نَنْقُلُ الْأَصْفَارَ: <Eq>{`${num(N)} × ${num(P)} = ${'٠'.repeat(zeros(N) + zeros(P))}`}</Eq></> },
      { text: <>نَضْرِبُ الْبَاقِيَ: <Eq>{`${num(N / 10 ** zeros(N))} × ${num(P / 10 ** zeros(P))} = ${num((N / 10 ** zeros(N)) * (P / 10 ** zeros(P)))}`}</Eq></> },
      { text: <Eq>{`${num(N)} × ${num(P)} = ${num(N * P)}`}</Eq> },
      ans(N * P, 'الثَّمَنُ تَقْرِيبًا'),
    ],
  };
}

/** هل يُدفع المبلغ كله ثمنًا لقطع متساوية دون باقٍ؟ (المضاعفات) */
export function exact(it: ShopItem, amount: number, what: string): ShopQ {
  const p = it.price!;
  const k = Math.floor(amount / p);
  const ok = k * p === amount;
  return {
    items: [it],
    wallet: notesFor(amount),
    q: <>هَلْ نَسْتَطِيعُ أَنْ نَدْفَعَ {riyal(amount)} كُلَّهَا ثَمَنًا لِ{what} دُونَ أَنْ يَبْقَى شَيْءٌ؟</>,
    steps: [
      priceStep(it, 0),
      { text: <>هَلْ {num(amount)} مِنْ مُضَاعَفَاتِ {num(p)}؟</>, hl: ['n8'] },
      ok
        ? { text: <Eq>{`${num(k)} × ${num(p)} = ${num(amount)}`}</Eq> }
        : { text: <><Eq>{`${num(k)} × ${num(p)} = ${num(k * p)}`}</Eq>، <Eq>{`${num(k + 1)} × ${num(p)} = ${num((k + 1) * p)}`}</Eq></> },
      { text: ok ? 'نَعَمْ' : 'لَا', kind: 'ans', label: 'الْجَوَابُ' },
    ],
  };
}

/** أقل عدد من الأوراق لمبلغ (للعرض في المحفظة) */
export function notesFor(n: number): number[] {
  const out: number[] = [];
  for (const v of [500, 100, 50, 10, 5, 1]) while (n >= v) (out.push(v), (n -= v));
  return out;
}

/** كل أدوات أسئلة الشراء في اسم واحد، فلا تتعارض مع أسماء الدرس: Buy.shop([Buy.total([Buy.it.pen(٤)…])]) */
export const Buy = { shop, total, change, diff, missing, many, estTotal, estDiff, enough, manyChange, estMany, exact, it: items };
