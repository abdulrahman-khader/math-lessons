import { useCallback, useEffect, useState } from 'react';
import { digits, num } from './digits';
import type { Link } from './classes';
import type { StarEvent } from './stars';

/**
 * كشف المتابعة: درجات الطلاب لكل فترة (٤٠ أعمال + ٢٠ تحريري).
 * النجوم والأغلاط والغياب تُقرأ من سجل النجوم نفسه (stars.ts)، وهنا ما لا يوجد فيه:
 * العذر، والواجبات، والمهام المقيّمة، والدرجات الإضافية، والاختبار، وما عدّله المعلم بيده.
 * كل شيء محفوظ بتاريخه لا برقم أسبوعه، فتغيير بداية الفترة لا يخلط الدرجات.
 */
export interface School {
  region: string;
  office: string;
  school: string;
  subject: string;
  teacher: string;
  deputy: string;
  principal: string;
}
export interface Term {
  id: string;
  /** «الفصل الدراسي الأول» */
  name: string;
  /** «١٤٤٨هـ» */
  year: string;
  /** الفترتان: أول يوم وآخر يوم */
  p: [Span, Span];
}
export interface Span {
  from: string;
  to: string;
}
export interface Rules {
  /** أوزان بنود الأسبوع، نسبية: ١ و١ و١ و١ يعني ربع الدرجة لكل بند */
  att: number;
  part: number;
  hw: number;
  task: number;
  /** الأسابيع القديمة (نجوم): كم نجمة في الأسبوع تعطي درجة المشاركة كاملة */
  starsFull: number;
  /** ما تنقصه الغلطة الواحدة من درجة الأسبوع */
  badCut: number;
  /** ما ينقصه يوم الغياب بلا عذر من بند الحضور (جزء من واحد) */
  absCut: number;
}
/** واجب (١ حلّه، ٠٫٥ ناقص، ٠ لم يحلّه، −١ معفى) أو مهمة لها درجة من out */
export interface Item {
  id: string;
  k: string;
  day: string;
  kind: 'hw' | 'task';
  title: string;
  out: number;
  m: Record<string, number>;
}
export interface Bonus {
  id: string;
  k: string;
  s: string;
  day: string;
  n: number;
  why: string;
}
/** [قبل الزيادة، بعدها]؛ null قبلها: لم يكتب المعلم مجموعًا، فهو من حساب الأسابيع */
type Was = [number | null, number];
export interface Plus {
  work: number;
  exam: number;
  was: { flat: Record<string, Was>; exam: Record<string, Was> };
}
export interface RecordData {
  v: 1;
  school: School;
  terms: Term[];
  cur: string;
  /** توقيع المعلم على الشهادات (صورة شفافة)؛ في هذا المتصفح ونسخته الاحتياطية فقط، لا في ملفات الموقع */
  sign?: string;
  /** رقم الأسبوع الدراسي المكتوب في الشهادات إن غيّره المعلم: يوم بداية أسبوع النجوم ← الرقم */
  certNo?: Record<string, number>;
  /** شكل الشهادة لكل صف: g2 ← معرّف الشكل في certs.js */
  certStyle?: Record<string, string>;
  /** الشهادة النهائية: المستوى الذي اختاره المعلم بنفسه: ترم|فصل|طالب ← ٠–٣، وشكل كل مستوى: g2|0 ← معرّف الشكل */
  finals?: { level?: Record<string, number>; look?: Record<string, string> };
  /** آخر فصل دراسي انتقل إليه الكشف وحده حين بدأ */
  auto?: string;
  /** الكشف الجاهز المشفّر الذي أُضيف من الموقع، فلا يُضاف مرة أخرى */
  given?: string;
  rules: Rules;
  /** غياب بعذر: فصل|طالب|يوم */
  exc: Record<string, 1>;
  items: Item[];
  bonus: Bonus[];
  /** درجة أسبوع كتبها المعلم: فصل|طالب|أسبوع */
  over: Record<string, number>;
  /** التحريري: ترم|فترة|فصل|طالب */
  exam: Record<string, number>;
  /** أسابيع الإجازة */
  off: Record<string, 1>;
  /** الفترات المسجّلة: ترم|فترة|فصل ← يوم التسجيل. تُحسب أعمالها من ٤٠ على ما رُصد حتى ذلك اليوم */
  closed: Record<string, string>;
  /** أعمال السنة كتبها المعلم مجموعًا واحدًا (للكل أو لطالب): ترم|فترة|فصل|طالب. تُقسم على مربعات الكشف العشرة */
  flat: Record<string, number>;
  /** «زِد الجميع»: ما زِيد، ودرجات كل طالب قبله وبعده حتى يمكن إلغاؤه: ترم|فترة|فصل */
  plus?: Record<string, Plus>;
  /** آخر نسخة احتياطية */
  saved?: number;
}

export const WORK = 40;
export const EXAM = 20;
/** المهارات الحياتية: ٤٠ أعمال و٦٠ اختبار لكل فترة */
export const LIFE_EXAM = 60;
/** أعمدة الكشف الورقي لكل فترة */
export const COLS = 10;
const KEY = 'record';
const EVENT = 'record-changed';

export const RULES: Rules = { att: 1, part: 1, hw: 1, task: 1, starsFull: 2, badCut: 0.5, absCut: 0.5 };

const fresh = (): RecordData => ({
  v: 1,
  school: { region: '', office: '', school: '', subject: 'الرياضيات', teacher: '', deputy: '', principal: '' },
  terms: [{ id: 't1', name: 'الفصل الدراسي الأول', year: '١٤٤٨هـ', p: [{ from: '2026-08-23', to: '2026-10-29' }, { from: '2026-11-01', to: '2027-01-07' }] }],
  cur: 't1',
  rules: { ...RULES },
  exc: {},
  items: [],
  bonus: [],
  over: {},
  exam: {},
  off: {},
  closed: {},
  flat: {},
});

// ——— التواريخ: اليوم نصّ «٢٠٢٦-١٠-٢٢» بالتوقيت المحلي ———
const two = (n: number) => String(n).padStart(2, '0');
export const dayKey = (t: number | Date) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
export const dayTime = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
};
export const addDays = (k: string, n: number) => {
  const d = new Date(dayTime(k));
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
/** بداية أسبوع الدراسة: الأحد */
export const weekOf = (k: string) => addDays(k, -new Date(dayTime(k)).getDay());
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const dayName = (k: string) => DAYS[new Date(dayTime(k)).getDay()];
export const shortDate = (k: string) => {
  const [, m, d] = k.split('-').map(Number);
  return digits(`${d}/${m}`);
};

/** رقم كتبه المعلم بأرقام عربية أو غربية، بفاصلة أو نقطة؛ null إن لم يكن رقمًا */
export function parseNum(s: string): number | null {
  const t = s
    .trim()
    .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
    .replace(/[٫,،]/g, '.');
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(t)) return null;
  return Number(t);
}
export const half = (x: number) => Math.round(x * 2 + 1e-9) / 2;

// ——— الحساب ———
export interface Week {
  /** يوم الأحد */
  id: string;
  /** on: يُحسب، wait: لم يأتِ أو لم يُرصد فيه شيء بعد، off: إجازة، empty: انتهى ولم يُرصد فيه شيء */
  state: 'on' | 'wait' | 'off' | 'empty';
}
export interface WeekMark {
  absent: number;
  excused: number;
  /** مجموع درجات الأسبوع */
  stars: number;
  /** أدواره في العجلة وحصص المجموعات: ما تُحسب منه المشاركة. null: أسبوع قديم بالنجوم */
  turns: number | null;
  bad: number;
  hw: number[];
  tasks: { title: string; got: number; out: number }[];
  bonus: number;
  /** نسبة كل بند من ١؛ أسبوع بلا مهمة: null، ووزنها يذهب لبقية البنود */
  part: { att: number; part: number | null; hw: number; task: number | null };
  /** درجة الأسبوع قبل التقريب، من per */
  raw: number;
}
export interface PeriodRow {
  /** درجة كل أسبوع كما تُكتب في الكشف؛ null: لا درجة */
  cells: (number | null)[];
  level?: Level;
  hand: boolean[];
  /** المربعات العشرة حين يكتب المعلم المجموع بنفسه، بدل درجات الأسابيع */
  flat?: number[];
  work: number | null;
  exam: number | null;
  total: number | null;
}
export interface Period {
  weeks: Week[];
  /** نصيب الأسبوع الواحد من الأربعين */
  per: number;
  /** بنود أعمال السنة ودرجة كل بند؛ لا توجد في فصل دراسي بالحساب القديم */
  shares?: [PartKey, number][];
  /** ما يمكن جمعه حتى الآن */
  soFar: number;
  /** يوم تسجيل الفترة، إن سُجّلت */
  closed?: string;
  rows: Record<string, PeriodRow>;
}

const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** بيانات فصل واحد مرتّبة للبحث السريع: طالب|يوم */
export interface Index {
  k: string;
  /** why: سبب كل إكس، وفارغ لما سُجّل بلا سبب */
  ev: Map<string, { stars: number; turns: number; bad: number; why: string[]; absent: boolean }>;
  /** أسابيع بنظام الدرجات (من الأحد) */
  marks: Set<string>;
  /** الأيام التي سُجّل فيها شيء */
  days: Set<string>;
  items: Item[];
  bonus: Bonus[];
}
export function indexOf(d: RecordData, events: StarEvent[], k: string): Index {
  const ev: Index['ev'] = new Map();
  const days = new Set<string>();
  const marks = new Set<string>();
  for (const e of events) {
    if (e.k !== k) continue;
    const day = dayKey(e.t);
    days.add(day);
    const id = `${e.s}|${day}`;
    const c = ev.get(id) ?? { stars: 0, turns: 0, bad: 0, why: [], absent: false };
    if (e.p !== undefined) marks.add(weekOf(day));
    if (e.w === 'turn' || e.w === 'group') c.turns++;
    if (e.d > 0) c.stars += e.p ?? 1;
    else if (e.d < 0) {
      c.bad++;
      c.why.push(e.why ?? '');
    } else c.absent = true;
    ev.set(id, c);
  }
  const items = d.items.filter((i) => i.k === k);
  const bonus = d.bonus.filter((b) => b.k === k);
  for (const i of items) days.add(i.day);
  for (const b of bonus) days.add(b.day);
  return { k, ev, marks, days, items, bonus };
}

/** حال واجب طالب: ما رصده المعلم، وإلا فالغائب معفى والحاضر حلّه */
export const hwOf = (i: Item, s: string, absent: boolean) => i.m[s] ?? (absent ? -1 : 1);

/**
 * من الفصل الدراسي الثاني ١٤٤٨هـ: أعمال السنة أربعة بنود تُحسب على الفترة كلها لا أسبوعًا أسبوعًا، وتتحدّث بعد كل حصة.
 * ما قبله يبقى بحسابه القديم (`weekMark`).
 */
export const byLevel = (t: Term) => t.p[0].from >= '2027-01-10';
export type PartKey = 'task' | 'part' | 'hw' | 'att';
export const PART_NAMES: Record<PartKey, string> = { task: 'المهام', part: 'المشاركة', hw: 'الواجبات', att: 'الحضور والانضباط' };
/** الثاني بلا واجبات، فدرجتها للمهام */
const SHARES: Record<string, [PartKey, number][]> = {
  g2: [['task', 25], ['part', 10], ['att', 5]],
  g4: [['task', 20], ['part', 10], ['hw', 5], ['att', 5]],
};
/** من كانت فرصه أقل من هذا لا يكفي للحكم على مستواه */
export const FEW = 3;
export interface Level {
  /** درجة كل بند بترتيب shares؛ null: لم يُرصد له فيه شيء، فلا يُحسب عليه وتذهب درجته إلى بقية البنود */
  parts: (number | null)[];
  tasks: { title: string; got: number; out: number }[];
  stars: number;
  turns: number;
  hw: number[];
  absent: number;
  excused: number;
  bad: number;
}
function level(d: RecordData, ix: Index, s: string, shares: [PartKey, number][], inside: (day: string) => boolean): Level {
  const r: Level = { parts: [], tasks: [], stars: 0, turns: 0, hw: [], absent: 0, excused: 0, bad: 0 };
  for (const day of ix.days) {
    const c = inside(day) ? ix.ev.get(`${s}|${day}`) : undefined;
    if (!c) continue;
    r.stars += c.stars;
    r.turns += c.turns;
    r.bad += c.bad;
    if (c.absent) d.exc[`${ix.k}|${s}|${day}`] ? r.excused++ : r.absent++;
  }
  for (const i of ix.items) {
    if (!inside(i.day)) continue;
    if (i.kind === 'hw') {
      const v = hwOf(i, s, !!ix.ev.get(`${s}|${i.day}`)?.absent);
      if (v >= 0) r.hw.push(v);
    } else if (i.m[s] !== undefined) r.tasks.push({ title: i.title, got: i.m[s], out: i.out });
  }
  for (const b of ix.bonus) if (b.s === s && inside(b.day)) r.stars += b.n;
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const rate: Record<Exclude<PartKey, 'att'>, number | null> = {
    task: r.tasks.length ? sum(r.tasks.map((t) => t.got)) / sum(r.tasks.map((t) => t.out)) : null,
    // مستواه في كل الفرص التي أخذها. الإضافية ترفعه ولا تتعدى الكاملة
    part: r.turns ? Math.min(1, r.stars / r.turns) : r.stars ? 1 : null,
    hw: r.hw.length ? mean(r.hw) : null,
  };
  r.parts = shares.map(([k, max]) => {
    if (k === 'att') return half(Math.max(0, max - r.absent * d.rules.absCut - r.bad * d.rules.badCut));
    const v = rate[k];
    return v === null ? null : half(clamp(v, 0, 1) * max);
  });
  return r;
}

export function weekMark(d: RecordData, ix: Index, s: string, week: string, per: number): WeekMark {
  const r = d.rules;
  let absent = 0;
  let excused = 0;
  let stars = 0;
  let turns = 0;
  let bad = 0;
  const gone = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const day = addDays(week, i);
    const c = ix.ev.get(`${s}|${day}`);
    if (!c) continue;
    stars += c.stars;
    turns += c.turns;
    bad += c.bad;
    if (c.absent) {
      gone.add(day);
      if (d.exc[`${ix.k}|${s}|${day}`]) excused++;
      else absent++;
    }
  }
  const mine = ix.items.filter((i) => weekOf(i.day) === week);
  const hw = mine.filter((i) => i.kind === 'hw').map((i) => hwOf(i, s, gone.has(i.day))).filter((x) => x >= 0);
  const tasks = mine.filter((i) => i.kind === 'task' && i.m[s] !== undefined).map((i) => ({ title: i.title, got: i.m[s], out: i.out }));
  const bonus = ix.bonus.filter((b) => b.s === s && weekOf(b.day) === week).reduce((a, b) => a + b.n, 0);
  const marks = ix.marks.has(week);
  const part = {
    att: clamp(1 - absent * r.absCut, 0, 1),
    // الدرجات من عدد الفرص التي جاءته؛ والإضافية تعوّض ما فاته ولا تتعدى الكاملة. من لم تأته فرصة لا يُنقص عليه
    part: marks ? (turns ? Math.min(1, stars / turns) : stars ? 1 : null) : r.starsFull > 0 ? Math.min(1, stars / r.starsFull) : 1,
    // لم يُسجَّل واجب في الأسبوع: درجة الواجب كاملة
    hw: hw.length ? mean(hw) : 1,
    task: tasks.length ? clamp(mean(tasks.map((t) => t.got / t.out)), 0, 1) : null,
  };
  let sum = 0;
  let w = 0;
  for (const key of ['att', 'part', 'hw', 'task'] as const) {
    const v = part[key];
    if (v === null || !r[key]) continue;
    sum += v * r[key];
    w += r[key];
  }
  const raw = clamp((w ? sum / w : 1) * per - bad * r.badCut + bonus, 0, per);
  return { absent, excused, stars, turns: marks ? turns : null, bad, hw, tasks, bonus, part, raw };
}

/** يقسم مجموعًا على مربعات الكشف بأنصاف الدرجات، ومجموع المربعات هو المجموع نفسه: ٤٠ ← ٤ في كل مربع */
export const spread = (v: number, n = COLS) => Array.from({ length: n }, (_, i) => half((v * (i + 1)) / n) - half((v * i) / n));

export function weeksOf(d: RecordData, ix: Index, span: Span, today = dayKey(Date.now())): Week[] {
  const out: Week[] = [];
  if (!span.from || !span.to || span.to < span.from) return out;
  const has = new Set([...ix.days].map(weekOf));
  for (const id of Object.keys(d.over)) if (id.startsWith(ix.k + '|')) has.add(id.split('|').pop()!);
  for (let w = weekOf(span.from); w <= span.to && out.length < 30; w = addDays(w, 7)) {
    const state = d.off[w] ? 'off' : has.has(w) ? 'on' : addDays(w, 4) < today ? 'empty' : 'wait';
    out.push({ id: w, state });
  }
  return out;
}

/** الفصل الدراسي الذي يقع فيه يوم: آخر فصل بدأ أسبوعه، وما قبل الأول يُحسب منه */
export function termAt(d: RecordData, day: string): Term {
  const list = [...d.terms].sort((a, b) => a.p[0].from.localeCompare(b.p[0].from));
  return list.filter((t) => t.p[0].from && weekOf(t.p[0].from) <= day).pop() ?? list[0];
}
/** هل أسبوع الدرجات الذي يبدأ يوم الخميس `week` من هذا الفصل الدراسي؟ العبرة بأحده */
export const weekInTerm = (d: RecordData, week: number, id: string) => termAt(d, addDays(dayKey(week), 3)).id === id;

/** أسابيع الفصل الدراسي */
export const TERM_WEEKS = 18;
/** عدد أسابيع الدراسة من أول الفصل الدراسي حتى يوم، والإجازات لا تُعدّ */
function weeksTo(d: RecordData, day: string): { from: string; n: number } | null {
  const start = (t: Term) => t.p[0].from;
  const term = d.terms.filter((t) => start(t) && weekOf(start(t)) <= day).sort((a, b) => start(b).localeCompare(start(a)))[0];
  if (!term) return null;
  const from = weekOf(start(term));
  let n = 0;
  for (let w = from; w <= day; w = addDays(w, 7)) if (!d.off[w]) n++;
  return { from, n };
}
const inTerm = (n: number) => Math.min(TERM_WEEKS, Math.max(1, n));
/** رقم الأسبوع الدراسي ليوم: من ١ إلى ١٨ */
export const schoolWeek = (d: RecordData, day: string) => inTerm(weeksTo(d, day)?.n ?? 1);
/** رقم الأسبوع في شهادات أسبوع نجوم يبدأ يوم `day` (خميس): تلقائي، وإن صحّحه المعلم مرة أكملت الأسابيع بعده من تصحيحه */
export function certWeek(d: RecordData, day: string): number {
  const me = weeksTo(d, addDays(day, 3));
  if (!me) return d.certNo?.[day] ?? 1;
  const fix = Object.keys(d.certNo ?? {}).filter((x) => x <= day && addDays(x, 3) >= me.from).sort().pop();
  return inTerm(fix ? d.certNo![fix] + me.n - weeksTo(d, addDays(fix, 3))!.n : me.n);
}
const ONES = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
/** ترتيب الأسبوع بالكلمات: ١٥ ← «الخامس عشر» */
export function ordinal(n: number): string {
  if (n <= 10) return ONES[n] ?? '';
  if (n < 20) return `${n === 11 ? 'الحادي' : ONES[n - 10]} عشر`;
  const tens = n < 30 ? 'العشرون' : 'الثلاثون';
  return n % 10 ? `${n % 10 === 1 ? 'الحادي' : ONES[n % 10]} و${tens}` : tens;
}

/**
 * درجات فترة لفصل كامل. الأربعون تُقسم بالتساوي على أسابيع الفترة (الإجازة والأسبوع الذي لم يُرصد فيه شيء لا يدخلان).
 * الخانات بأنصاف الدرجات، ومجموعها هو «المجموع» المكتوب بالضبط: الكسر الباقي من أسبوع ينتقل إلى الذي بعده.
 */
export function period(d: RecordData, ix: Index, students: string[], term: Term, p: 0 | 1, today = dayKey(Date.now()), grade = 'g4'): Period {
  const closed = d.closed[`${term.id}|${p}|${ix.k}`] as string | undefined;
  const span = term.p[p];
  // الفترة المسجّلة تقف عند يوم تسجيلها، وأسابيعها التي لم تأتِ لا تُنقص من الأربعين
  const weeks = weeksOf(d, ix, closed && closed < span.to ? { ...span, to: closed } : span, today).map((w): Week => (closed && w.state === 'wait' ? { ...w, state: 'empty' } : w));
  const n = weeks.filter((w) => w.state === 'on' || w.state === 'wait').length;
  const per = n ? WORK / n : 0;
  const on = weeks.filter((w) => w.state === 'on').length;
  const rows: Period['rows'] = {};
  const last = closed && closed < span.to ? closed : span.to;
  const inside = (day: string) => day >= span.from && day <= last && !d.off[weekOf(day)];
  // ثانٍ رُصد له واجب: بنوده كبنود الرابع
  const shares = byLevel(term) ? SHARES[grade === 'g2' && !ix.items.some((i) => i.kind === 'hw' && inside(i.day)) ? 'g2' : 'g4'] : undefined;
  for (const s of students) {
    let raw = 0;
    let put = 0;
    let hands = 0;
    const hand: boolean[] = [];
    const cells = weeks.map((w) => {
      const o = d.over[`${ix.k}|${s}|${w.id}`];
      hand.push(w.state === 'on' && o !== undefined);
      if (w.state !== 'on') return null;
      if (o !== undefined) {
        hands += o;
        return o;
      }
      raw += weekMark(d, ix, s, w.id, per).raw;
      const c = half(raw) - put;
      put += c;
      return c;
    });
    const given = d.flat[`${term.id}|${p}|${ix.k}|${s}`] as number | undefined;
    const lv = shares && level(d, ix, s, shares, inside);
    let auto = Math.min(WORK, put + hands);
    if (lv) {
      const known = shares.filter((_, i) => lv.parts[i] !== null).reduce((a, [, max]) => a + max, 0);
      auto = half((lv.parts.reduce<number>((a, v) => a + (v ?? 0), 0) / known) * WORK);
    }
    const work = given !== undefined ? half(given) : on ? auto : null;
    const exam = d.exam[`${term.id}|${p}|${ix.k}|${s}`] ?? null;
    rows[s] = { cells, hand, ...(lv ? { level: lv } : {}), ...(given !== undefined ? { flat: spread(given) } : lv && work !== null ? { flat: spread(work) } : {}), work, exam, total: !closed || work === null || exam === null ? null : work + exam };
  }
  return { weeks, per, soFar: shares ? WORK : half(on * per), ...(shares ? { shares } : {}), rows, ...(closed ? { closed } : {}) };
}

export interface Summary {
  absent: string[];
  excused: string[];
  stars: number;
  bad: number;
  /** كل إكس بتاريخه وسببه */
  bads: { day: string; why: string }[];
  hwDone: number;
  hwAll: number;
  hwMissed: { day: string; title: string; v: number }[];
  tasks: { day: string; title: string; got: number; out: number }[];
  bonus: Bonus[];
}
/** كل ما سُجّل لطالب بين يومين */
export function summary(d: RecordData, ix: Index, s: string, span: Span): Summary {
  const r: Summary = { absent: [], excused: [], stars: 0, bad: 0, bads: [], hwDone: 0, hwAll: 0, hwMissed: [], tasks: [], bonus: [] };
  const inside = (day: string) => day >= span.from && day <= span.to;
  const gone = new Set<string>();
  for (const day of [...ix.days].sort()) {
    const c = inside(day) ? ix.ev.get(`${s}|${day}`) : undefined;
    if (!c) continue;
    r.stars += c.stars;
    r.bad += c.bad;
    for (const why of c.why) r.bads.push({ day, why });
    if (c.absent) {
      gone.add(day);
      (d.exc[`${ix.k}|${s}|${day}`] ? r.excused : r.absent).push(day);
    }
  }
  for (const i of [...ix.items].sort((a, b) => a.day.localeCompare(b.day))) {
    if (!inside(i.day)) continue;
    if (i.kind === 'task') {
      if (i.m[s] !== undefined) r.tasks.push({ day: i.day, title: i.title, got: i.m[s], out: i.out });
      continue;
    }
    const v = hwOf(i, s, gone.has(i.day));
    if (v < 0) continue;
    r.hwAll++;
    r.hwDone += v;
    if (v < 1) r.hwMissed.push({ day: i.day, title: i.title, v });
  }
  r.bonus = ix.bonus.filter((b) => b.s === s && inside(b.day));
  return r;
}

/** ما يُكتب مكان السبب في إكس سُجّل قبل أن يُطلب السبب */
export const NO_WHY = 'لم يُكتب السبب';

/** كل ما سُجّل لطالب بتاريخه، الأقدم أولًا: للتقرير المفصل */
export function history(d: RecordData, ix: Index, s: string, span: Span): { day: string; kind: string; what: string; got: string }[] {
  const out: ReturnType<typeof history> = [];
  for (const day of [...ix.days].sort()) {
    if (day < span.from || day > span.to) continue;
    const c = ix.ev.get(`${s}|${day}`);
    const put = (kind: string, what: string, got: string) => out.push({ day, kind, what, got });
    if (c?.absent) put('غياب', '', d.exc[`${ix.k}|${s}|${day}`] ? 'بعذر' : 'بلا عذر');
    if (c && (c.turns || c.stars)) put('المشاركة', '', c.turns ? `${mark(c.stars)} من ${num(c.turns)}` : mark(c.stars));
    for (const why of c?.why ?? []) put('إكس', why || NO_WHY, '✕');
    for (const i of ix.items) {
      if (i.day !== day) continue;
      const v = i.kind === 'hw' ? hwOf(i, s, !!c?.absent) : i.m[s];
      if (i.kind === 'hw') put('واجب', i.title === 'واجب' ? '' : i.title, v === 1 ? 'حلّه' : v === 0 ? 'لم يحلّه' : v === -1 ? 'معفى' : 'ناقص');
      else put('مهمة', i.title, v === undefined ? 'لم تُكتب' : `${mark(v)} من ${mark(i.out)}`);
    }
    for (const b of ix.bonus) if (b.s === s && b.day === day) put('درجة إضافية', b.why, mark(b.n));
  }
  return out;
}

export const mark = (x: number | null | undefined) => (x === null || x === undefined ? '' : num(Math.round(x * 100) / 100));

// ——— الحفظ ———
/**
 * فصل دراسي مكرر (الاسم والعام نفسهما: أُضيف من الإعدادات وجاء من الكشف الجاهز أيضًا) يصير واحدًا، وكل درجاته إليه.
 * إن كان لطالب درجتان مختلفتان في الاثنين تُركا كما هما، فلا تضيع درجة.
 */
export function oneOfEach(d: RecordData): RecordData {
  const same = (a: Term, b: Term) => a.name.trim() === b.name.trim() && digits(a.year).trim() === digits(b.year).trim();
  const own = (t: Term) => (/^t\d$/.test(t.id) ? 0 : 1);
  for (const x of d.terms) {
    const [keep, ...rest] = d.terms.filter((t) => same(t, x)).sort((a, b) => own(a) - own(b) || a.p[0].from.localeCompare(b.p[0].from));
    for (const t of rest) {
      const to = (k: string) => (k.startsWith(t.id + '|') ? keep.id + k.slice(t.id.length) : k);
      const move = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => Number(to(a) === a) - Number(to(b) === b)).map(([k, v]) => [to(k), v]));
      const clash = ([d.exam, d.flat] as Record<string, number>[]).some((o) => Object.entries(o).some(([k, v]) => to(k) !== k && to(k) in o && o[to(k)] !== v));
      if (clash) continue;
      d = {
        ...d,
        terms: d.terms.filter((y) => y.id !== t.id),
        cur: d.cur === t.id ? keep.id : d.cur,
        exam: move(d.exam),
        flat: move(d.flat),
        closed: move(d.closed),
        ...(d.plus && { plus: move(d.plus) }),
        ...(d.finals?.level && { finals: { ...d.finals, level: move(d.finals.level) } }),
      };
      return oneOfEach(d);
    }
  }
  return d;
}
/** يكمل ما ينقص من بيانات محفوظة قديمة */
function complete(r: Partial<RecordData> | null): RecordData {
  const f = fresh();
  if (!r || typeof r !== 'object') return f;
  const terms = Array.isArray(r.terms) && r.terms.length ? r.terms : f.terms;
  return oneOfEach({ ...f, ...r, v: 1, school: { ...f.school, ...r.school }, rules: { ...f.rules, ...r.rules }, terms, cur: terms.some((t) => t.id === r.cur) ? r.cur! : terms[0].id });
}
export function loadRecord(): RecordData {
  try {
    return complete(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return fresh();
  }
}
/** الكشف المحفوظ الآن، دون إعادة قراءته ما لم يتغيّر: يحتاجه ترتيب نجم الأسبوع (الواجبات والعذر) */
let seen: { raw: string | null; d: RecordData } | undefined;
export function currentRecord(): RecordData {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* تجاهل */
  }
  if (!seen || seen.raw !== raw) seen = { raw, d: loadRecord() };
  return seen.d;
}
/** يعيد false إن رفض المتصفح الحفظ (ممتلئ أو محظور)، ليعرف المعلم أن درجته لم تُحفظ */
function saveRecord(d: RecordData): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
/** ينقل كشفًا من معرّفات فصول ملف وأسمائه إلى ما على هذا الجهاز */
function relink(d: RecordData, { k, s }: Link): RecordData {
  const keys = <T,>(o: Record<string, T>, f: (p: string[]) => string[]) => Object.fromEntries(Object.entries(o).map(([x, v]) => [f(x.split('|')).join('|'), v]));
  const first = ([c, n, ...r]: string[]) => [k(c), s(c, n), ...r];
  const third = ([t, p, c, n]: string[]) => [t, p, k(c), s(c, n)];
  return {
    ...d,
    items: d.items.map((i) => ({ ...i, k: k(i.k), m: Object.fromEntries(Object.entries(i.m).map(([n, v]) => [s(i.k, n), v])) })),
    bonus: d.bonus.map((b) => ({ ...b, k: k(b.k), s: s(b.k, b.s) })),
    exc: keys(d.exc, first),
    over: keys(d.over, first),
    exam: keys(d.exam, third),
    flat: keys(d.flat, third),
    closed: keys(d.closed, ([t, p, c]) => [t, p, k(c)]),
  };
}
/**
 * يضيف كشفًا من نسخة احتياطية إلى الموجود: ما رُصد على هذا الجهاز يبقى كما هو، ويُكمَل ما ينقصه من النسخة.
 * جهاز بلا كشف يأخذ النسخة كاملة بإعداداتها. `link` يربط فصول النسخة بفصول هذا الجهاز.
 * `sheet`: ملف كشف رسمي جاهز، فدرجات فتراته وتواريخه تحل محل الموجود.
 */
export function mergeRecord(from: unknown, link: Link = { k: (x) => x, s: (_, x) => x, lost: [] }, sheet = false) {
  if (!from || typeof from !== 'object') return;
  const file = relink(complete(from as Partial<RecordData>), link);
  if (!localStorage.getItem(KEY)) {
    saveRecord(file);
    return;
  }
  const me = loadRecord();
  if (sheet) {
    // الفصل الدراسي نفسه قد يكون هنا بمعرّف آخر
    const mine = (t: Term) => me.terms.find((x) => x.id === t.id) ?? me.terms.find((x) => x.name === t.name);
    const ids = new Map(file.terms.map((t) => [t.id, mine(t)?.id ?? t.id]));
    const move = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).map(([x, v]) => [x.replace(/^[^|]+/, (t) => ids.get(t) ?? t), v]));
    for (const f of ['exam', 'flat', 'closed'] as const) Object.assign(me[f], move(file[f] as Record<string, never>));
    me.terms = me.terms.map((x) => { const t = file.terms.find((y) => ids.get(y.id) === x.id); return t ? { ...t, id: x.id } : x; });
    file.terms = file.terms.filter((t) => !mine(t));
    file.exam = file.flat = file.closed = {};
  }
  const add = <T extends { id: string }>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  const school = Object.fromEntries(Object.entries(me.school).map(([f, v]) => [f, v || file.school[f as keyof School]])) as unknown as School;
  const items = add(me.items, file.items).map((i) => {
    const o = file.items.find((x) => x.id === i.id);
    return o ? { ...i, m: { ...o.m, ...i.m } } : i;
  });
  saveRecord({ ...me, school, sign: me.sign ?? file.sign, certNo: { ...file.certNo, ...me.certNo }, certStyle: { ...file.certStyle, ...me.certStyle }, finals: { level: { ...file.finals?.level, ...me.finals?.level }, look: { ...file.finals?.look, ...me.finals?.look } }, terms: add(me.terms, file.terms), items, bonus: add(me.bonus, file.bonus), exc: { ...file.exc, ...me.exc }, over: { ...file.over, ...me.over }, exam: { ...file.exam, ...me.exam }, off: { ...file.off, ...me.off }, closed: { ...file.closed, ...me.closed }, flat: { ...file.flat, ...me.flat } });
}

export const markGiven = (id: string) => saveRecord({ ...loadRecord(), given: id });

export function useRecord() {
  const [data, setData] = useState<RecordData>(loadRecord);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const re = () => setData(loadRecord());
    const onStorage = (e: StorageEvent) => e.key === KEY && re();
    window.addEventListener(EVENT, re);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT, re);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  const update = useCallback((f: (d: RecordData) => RecordData) => {
    const next = f(loadRecord());
    setData(next);
    setFailed(!saveRecord(next));
  }, []);
  return { data, update, failed };
}

/** نسخة من جدول دون مفتاح، أو به بقيمة جديدة */
export function put<T>(m: Record<string, T>, key: string, v: T | undefined): Record<string, T> {
  const n = { ...m };
  if (v === undefined) delete n[key];
  else n[key] = v;
  return n;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** أنواع المهام التي يعطيها المعلم للفصل وعليها درجة */
export const TASKS = ['ورقة عمل', 'مطوية', 'مشروع', 'نشاط'] as const;
/** اسم المهمة كما تظهر في الكشف والتقارير: «ورقة عمل: الكسور» */
export const taskName = (kind: string, about: string) => [kind, about.trim()].filter(Boolean).join(': ') || 'مهمة';

/** رصد من الجوال أثناء الدرس، ليوم الحصة وفصلها */
export type RecordCmd =
  | { a: 'add'; id: string; kind: Item['kind']; title: string; out: number }
  /** حال الواجب أو درجة النشاط؛ بلا v تُمسح الدرجة */
  | { a: 'set'; id: string; s: string; v?: number }
  /** الدرجة كاملة لكل حاضر لم تُكتب درجته */
  | { a: 'fill'; id: string }
  | { a: 'drop'; id: string }
  | { a: 'excuse'; s: string; on: boolean }
  | { a: 'bonus'; id: string; s: string; n: number; why: string }
  | { a: 'unbonus'; id: string };

/** يطبّق رصد الجوال على الكشف. ما لا يخص هذا الفصل وهذا اليوم، أو قيمته خارج حدّها، لا يغيّر شيئًا */
export function applyRecord(d: RecordData, c: RecordCmd, k: string, day: string, students: string[], away: string[]): RecordData {
  const good = (n: unknown, max: number): n is number => typeof n === 'number' && n > 0 && n <= max;
  const text = (t: unknown, or: string) => digits(String(t ?? '').trim().slice(0, 60)) || or;
  const mine = (i: { id: string; k: string; day: string }) => i.k === k && i.day === day && 'id' in c && i.id === c.id;
  const item = (f: (i: Item) => Item) => (d.items.some(mine) ? { ...d, items: d.items.map((i) => (mine(i) ? f(i) : i)) } : d);
  switch (c.a) {
    case 'add':
      if (d.items.some((i) => i.id === c.id) || !good(c.out, 1000)) return d;
      return { ...d, items: [...d.items, c.kind === 'hw' ? { id: c.id, k, day, kind: 'hw', title: text(c.title, 'واجب'), out: 1, m: {} } : { id: c.id, k, day, kind: 'task', title: text(c.title, 'مهمة'), out: c.out, m: {} }] };
    case 'set':
      if (!students.includes(c.s)) return d;
      return item((i) => (c.v === undefined || (i.kind === 'hw' ? [1, 0.5, 0, -1].includes(c.v) : c.v === 0 || good(c.v, i.out)) ? { ...i, m: put(i.m, c.s, c.v) } : i));
    case 'fill':
      return item((i) => (i.kind === 'task' ? { ...i, m: { ...Object.fromEntries(students.filter((s) => !away.includes(s)).map((s) => [s, i.out])), ...i.m } } : i));
    case 'drop':
      return { ...d, items: d.items.filter((i) => !mine(i)) };
    case 'excuse':
      if (!students.includes(c.s)) return d;
      return { ...d, exc: put(d.exc, `${k}|${c.s}|${day}`, c.on ? 1 : undefined) };
    case 'bonus':
      if (d.bonus.some((b) => b.id === c.id) || !students.includes(c.s) || !good(c.n, 60)) return d;
      return { ...d, bonus: [...d.bonus, { id: c.id, k, s: c.s, day, n: c.n, why: text(c.why, '') }] };
    case 'unbonus':
      return { ...d, bonus: d.bonus.filter((b) => !mine(b)) };
    default:
      return d;
  }
}

/**
 * يزيد درجات كل الطلاب في فترة: أعمال السنة حتى ٤٠ والتحريري حتى top (٢٠ للرياضيات). من لا درجة له لا يُزاد،
 * فلا تصير الزيادة درجة اختبار لمن لم يختبر.
 */
export function addToAll(d: RecordData, key: string, rows: Period['rows'], students: string[], more: { work: number; exam: number }, top = EXAM): RecordData {
  const old = d.plus?.[key];
  const plus: Plus = { work: (old?.work ?? 0) + more.work, exam: (old?.exam ?? 0) + more.exam, was: { flat: { ...old?.was.flat }, exam: { ...old?.was.exam } } };
  const next = { ...d, flat: { ...d.flat }, exam: { ...d.exam } };
  const add = (f: 'flat' | 'exam', s: string, now: number | null, n: number, max: number) => {
    if (!n || now === null) return;
    const id = `${key}|${s}`;
    const v = half(Math.min(max, now + n));
    const w = plus.was[f][s];
    const typed = (d[f][id] as number | undefined) ?? null;
    // درجة غيّرها المعلم بعد زيادة سابقة: هي الأصل الذي يُرجع إليه
    plus.was[f][s] = [w && w[1] === typed ? w[0] : typed, v];
    next[f][id] = v;
  };
  for (const s of students) {
    add('flat', s, rows[s].work, more.work, WORK);
    add('exam', s, rows[s].exam, more.exam, top);
  }
  return { ...next, plus: { ...d.plus, [key]: plus } };
}
/** يرجع الدرجات كما كانت قبل الزيادة، ويترك ما غيّره المعلم بيده بعدها */
export function undoAdd(d: RecordData, key: string): RecordData {
  const p = d.plus?.[key];
  if (!p) return d;
  const next = { ...d, flat: { ...d.flat }, exam: { ...d.exam }, plus: put(d.plus!, key, undefined) };
  for (const f of ['flat', 'exam'] as const)
    for (const [s, [before, after]] of Object.entries(p.was[f])) {
      const id = `${key}|${s}`;
      if (next[f][id] !== after) continue;
      if (before === null) delete next[f][id];
      else next[f][id] = before;
    }
  return next;
}
