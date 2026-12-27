import { useCallback, useEffect, useState } from 'react';
import { digits, num } from './digits';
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
  /** كم نجمة في الأسبوع تعطي درجة المشاركة كاملة */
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
export interface RecordData {
  v: 1;
  school: School;
  terms: Term[];
  cur: string;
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
  /** آخر نسخة احتياطية */
  saved?: number;
}

export const WORK = 40;
export const EXAM = 20;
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
  stars: number;
  bad: number;
  hw: number[];
  tasks: { title: string; got: number; out: number }[];
  bonus: number;
  /** نسبة كل بند من ١؛ أسبوع بلا مهمة: null، ووزنها يذهب لبقية البنود */
  part: { att: number; part: number; hw: number; task: number | null };
  /** درجة الأسبوع قبل التقريب، من per */
  raw: number;
}
export interface PeriodRow {
  /** درجة كل أسبوع كما تُكتب في الكشف؛ null: لا درجة */
  cells: (number | null)[];
  hand: boolean[];
  work: number | null;
  exam: number | null;
  total: number | null;
}
export interface Period {
  weeks: Week[];
  /** نصيب الأسبوع الواحد من الأربعين */
  per: number;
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
  ev: Map<string, { stars: number; bad: number; absent: boolean }>;
  /** الأيام التي سُجّل فيها شيء */
  days: Set<string>;
  items: Item[];
  bonus: Bonus[];
}
export function indexOf(d: RecordData, events: StarEvent[], k: string): Index {
  const ev: Index['ev'] = new Map();
  const days = new Set<string>();
  for (const e of events) {
    if (e.k !== k) continue;
    const day = dayKey(e.t);
    days.add(day);
    const id = `${e.s}|${day}`;
    const c = ev.get(id) ?? { stars: 0, bad: 0, absent: false };
    if (e.d > 0) c.stars++;
    else if (e.d < 0) c.bad++;
    else c.absent = true;
    ev.set(id, c);
  }
  const items = d.items.filter((i) => i.k === k);
  const bonus = d.bonus.filter((b) => b.k === k);
  for (const i of items) days.add(i.day);
  for (const b of bonus) days.add(b.day);
  return { k, ev, days, items, bonus };
}

/** حال واجب طالب: ما رصده المعلم، وإلا فالغائب معفى والحاضر حلّه */
export const hwOf = (i: Item, s: string, absent: boolean) => i.m[s] ?? (absent ? -1 : 1);

export function weekMark(d: RecordData, ix: Index, s: string, week: string, per: number): WeekMark {
  const r = d.rules;
  let absent = 0;
  let excused = 0;
  let stars = 0;
  let bad = 0;
  const gone = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const day = addDays(week, i);
    const c = ix.ev.get(`${s}|${day}`);
    if (!c) continue;
    stars += c.stars;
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
  const part = {
    att: clamp(1 - absent * r.absCut, 0, 1),
    part: r.starsFull > 0 ? Math.min(1, stars / r.starsFull) : 1,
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
  return { absent, excused, stars, bad, hw, tasks, bonus, part, raw };
}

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

/**
 * درجات فترة لفصل كامل. الأربعون تُقسم بالتساوي على أسابيع الفترة (الإجازة والأسبوع الذي لم يُرصد فيه شيء لا يدخلان).
 * الخانات بأنصاف الدرجات، ومجموعها هو «المجموع» المكتوب بالضبط: الكسر الباقي من أسبوع ينتقل إلى الذي بعده.
 */
export function period(d: RecordData, ix: Index, students: string[], term: Term, p: 0 | 1, today = dayKey(Date.now())): Period {
  const closed = d.closed[`${term.id}|${p}|${ix.k}`] as string | undefined;
  const span = term.p[p];
  // الفترة المسجّلة تقف عند يوم تسجيلها، وأسابيعها التي لم تأتِ لا تُنقص من الأربعين
  const weeks = weeksOf(d, ix, closed && closed < span.to ? { ...span, to: closed } : span, today).map((w): Week => (closed && w.state === 'wait' ? { ...w, state: 'empty' } : w));
  const n = weeks.filter((w) => w.state === 'on' || w.state === 'wait').length;
  const per = n ? WORK / n : 0;
  const on = weeks.filter((w) => w.state === 'on').length;
  const rows: Period['rows'] = {};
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
    const work = on ? Math.min(WORK, put + hands) : null;
    const exam = d.exam[`${term.id}|${p}|${ix.k}|${s}`] ?? null;
    rows[s] = { cells, hand, work, exam, total: !closed || work === null || exam === null ? null : work + exam };
  }
  return { weeks, per, soFar: half(on * per), rows, ...(closed ? { closed } : {}) };
}

export interface Summary {
  absent: string[];
  excused: string[];
  stars: number;
  bad: number;
  hwDone: number;
  hwAll: number;
  hwMissed: { day: string; title: string; v: number }[];
  tasks: { day: string; title: string; got: number; out: number }[];
  bonus: Bonus[];
}
/** كل ما سُجّل لطالب بين يومين */
export function summary(d: RecordData, ix: Index, s: string, span: Span): Summary {
  const r: Summary = { absent: [], excused: [], stars: 0, bad: 0, hwDone: 0, hwAll: 0, hwMissed: [], tasks: [], bonus: [] };
  const inside = (day: string) => day >= span.from && day <= span.to;
  const gone = new Set<string>();
  for (const day of [...ix.days].sort()) {
    const c = inside(day) ? ix.ev.get(`${s}|${day}`) : undefined;
    if (!c) continue;
    r.stars += c.stars;
    r.bad += c.bad;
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

export const mark = (x: number | null | undefined) => (x === null || x === undefined ? '' : num(Math.round(x * 100) / 100));

// ——— الحفظ ———
/** يكمل ما ينقص من بيانات محفوظة قديمة */
function complete(r: Partial<RecordData> | null): RecordData {
  const f = fresh();
  if (!r || typeof r !== 'object') return f;
  const terms = Array.isArray(r.terms) && r.terms.length ? r.terms : f.terms;
  return { ...f, ...r, v: 1, school: { ...f.school, ...r.school }, rules: { ...f.rules, ...r.rules }, terms, cur: terms.some((t) => t.id === r.cur) ? r.cur! : terms[0].id };
}
export function loadRecord(): RecordData {
  try {
    return complete(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return fresh();
  }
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
/**
 * يضيف كشفًا من نسخة احتياطية إلى الموجود: ما رُصد على هذا الجهاز يبقى كما هو، ويُكمَل ما ينقصه من النسخة.
 * جهاز بلا كشف يأخذ النسخة كاملة بإعداداتها.
 */
export function mergeRecord(from: unknown) {
  if (!from || typeof from !== 'object') return;
  const file = complete(from as Partial<RecordData>);
  if (!localStorage.getItem(KEY)) {
    saveRecord(file);
    return;
  }
  const me = loadRecord();
  const add = <T extends { id: string }>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  const school = Object.fromEntries(Object.entries(me.school).map(([f, v]) => [f, v || file.school[f as keyof School]])) as unknown as School;
  const items = add(me.items, file.items).map((i) => {
    const o = file.items.find((x) => x.id === i.id);
    return o ? { ...i, m: { ...o.m, ...i.m } } : i;
  });
  saveRecord({ ...me, school, terms: add(me.terms, file.terms), items, bonus: add(me.bonus, file.bonus), exc: { ...file.exc, ...me.exc }, over: { ...file.over, ...me.over }, exam: { ...file.exam, ...me.exam }, off: { ...file.off, ...me.off }, closed: { ...file.closed, ...me.closed } });
}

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
