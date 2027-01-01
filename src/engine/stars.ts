import { useCallback, useEffect, useState } from 'react';
import { digits } from './digits';
import { linkRoster } from './classes';
import { currentRecord, dayKey, hwOf, mergeRecord, termAt, weekInTerm } from './record';

/**
 * نجم الأسبوع: درجة (p) أو إكس (−١) لطالب في فصل. كانت الدرجات نجومًا قبل الفصل الدراسي الثاني ١٤٤٨هـ:
 * الضغطة التي بلا p نجمة قديمة تُحسب درجة، وأسبوعها يبقى بحسابه القديم. يُحفظ كل ضغط مع وقته تحت مفتاح واحد للموقع كله
 * (مثل الفصول)، فالنجوم مشتركة بين كل الدروس. الأسبوع من الخميس إلى الأربعاء: النجوم تُعلَن كل خميس
 * عن الأسبوع الذي انتهى يوم الأربعاء، والمجاميع تُحسب من السجل فلا يحتاج الأسبوع الجديد إلى تصفير.
 */
export interface StarEvent {
  /** وقت الضغط (ملّي ثانية) */
  t: number;
  /** معرّف الفصل */
  k: string;
  /** اسم الطالب */
  s: string;
  /** ١ درجة، −١ إكس، ٠ غياب (يوم واحد) */
  d: 1 | -1 | 0;
  /** كم درجة: ١، أو ٠٫٥ لإجابة ناقصة، أو ٠ لمن خرج اسمه ولم تُسجَّل له إجابة (يُكتب وحده مع خروج الاسم ولا يظهر في السجل) */
  p?: number;
  /** الدرس الذي سُجّلت فيه (للسجل فقط)؛ لا يوجد في الضغطات القديمة */
  l?: string;
  /**
   * turn: إجابة من خرج اسمه في العجلة؛ group: المشاركة مع المجموعة (كل حاضر)؛ log: من سجل الطالب؛
   * team: «توزيع نجوم الفرق» القديم. بلا w: درجة إضافية من المعلم
   */
  w?: 'turn' | 'group' | 'team' | 'log';
  /** اسم مجموعة الطالب (فريقه) في تلك الحصة؛ لا يوجد إن كان بلا فريق، ولا في الضغطات القديمة */
  g?: string;
  /** ضغطة واحدة أعطت أكثر من درجة: درجاتها كلها تحمل الرقم نفسه، فيلغيها «تراجع» معًا */
  b?: number;
}

/** خروج اسم طالب في العجلة: يُحفظ منفصلًا عن النجوم فلا يدخل في المجاميع، ويظهر في سجل الطالب */
export interface PickEvent {
  t: number;
  k: string;
  s: string;
  l?: string;
}

export interface StarRow {
  name: string;
  /** مجموع درجات الأسبوع، ومعها الواجبات المحلولة */
  stars: number;
  mistakes: number;
  /** أيام الغياب كلها */
  absences: number;
  /** الغياب بلا عذر: كل يوم ينقص درجة */
  cut: number;
  /** أسبوع بنظام الدرجات: المتعادلون في المجموع بالمركز نفسه. الأسابيع القديمة يفصل بينهم الأقل أغلاطًا ثم غيابًا */
  marks: boolean;
  /** ٣ أغلاط أو أكثر في الأسبوع: لا يدخل نجوم ذلك الأسبوع */
  barred: boolean;
  /** الدرجات ناقص الإكسات والغياب بلا عذر، ولا ينزل تحت الصفر */
  total: number;
  /** ١ للأول؛ المتعادلون يأخذون الرتبة نفسها، والذي بعدهم الرتبة التالية مباشرة */
  rank: number;
}

const KEY = 'stars';
const EVENT = 'stars-changed';
const PICKS = 'stars-picks';
/** عدد نجوم الأسبوع المعلنين كل خميس */
export const TOP = 5;
/** من أخذ هذا العدد من الأغلاط في أسبوع لا يدخل نجوم ذلك الأسبوع */
export const MAX_MISTAKES = 3;
const DAY = 86400000;
const THURSDAY = 4;

/** بداية الأسبوع (الخميس ٠٠:٠٠ بالتوقيت المحلي) الذي يقع فيه الوقت t */
export function weekStart(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() - THURSDAY + 7) % 7));
  return d.getTime();
}

/** بداية الأسبوع التالي؛ بالتاريخ لا بإضافة ٧ أيام، حتى لا يخطئ عند تغيّر التوقيت الصيفي */
export function nextWeek(start: number): number {
  const d = new Date(start);
  d.setDate(d.getDate() + 7);
  return d.getTime();
}

/** «الخميس ٢٣/١٠ – الأربعاء ٢٩/١٠» */
export function weekLabel(start: number): string {
  const a = new Date(start);
  const b = new Date(nextWeek(start) - DAY / 2);
  const f = (d: Date) => digits(`${d.getDate()}/${d.getMonth() + 1}`);
  return `الخميس ${f(a)} – الأربعاء ${f(b)}`;
}

export const isThursday = (t = Date.now()) => new Date(t).getDay() === THURSDAY;

/** ترتيب الأسماء أبجديًا (ا ب ت ث …) */
export const byName = (a: string, b: string) => a.localeCompare(b, 'ar');

/** درجة الضغطة؛ النجمة القديمة درجة */
export const worth = (e: StarEvent) => (e.d > 0 ? (e.p ?? 1) : 0);

/** مجاميع طلاب الفصل في أسبوع مرتّبين أبجديًا، ورتبهم: الأعلى مجموعًا، وعند التساوي الأقل أغلاطًا */
export function tally(events: StarEvent[], k: string, students: string[], from: number, to = nextWeek(from)): StarRow[] {
  const m = new Map(students.map((s) => [s, { stars: 0, mistakes: 0, absences: 0, cut: 0, marks: false }]));
  const rec = currentRecord();
  const gone = new Set<string>();
  let marks = false;
  for (const e of events) {
    if (e.k !== k || e.t < from || e.t >= to) continue;
    if (e.p !== undefined) marks = true;
    const r = m.get(e.s);
    if (!r) continue;
    if (e.d > 0) r.stars += worth(e);
    else if (e.d < 0) r.mistakes++;
    else {
      const day = dayKey(e.t);
      gone.add(`${e.s}|${day}`);
      r.absences++;
      if (!rec.exc[`${k}|${e.s}|${day}`]) r.cut++;
    }
  }
  if (marks) {
    const [a, b] = [dayKey(from), dayKey(to - 1)];
    const hw = rec.items.filter((i) => i.k === k && i.kind === 'hw' && i.day >= a && i.day <= b);
    for (const [s, r] of m) {
      r.marks = true;
      for (const i of hw) r.stars += Math.max(0, hwOf(i, s, gone.has(`${s}|${i.day}`)));
    }
  }
  return rankRows([...students].sort(byName).map((name) => ({ name, ...m.get(name)! })));
}

/**
 * المجموع والمركز لكل طالب: الأعلى مجموعًا، والمتعادلون معًا (وفي الأسابيع القديمة: الأقل أغلاطًا، ثم الأقل غيابًا).
 * من أخذ ٣ إكسات أو أكثر محروم من نجوم الأسبوع، ويبقى مركزه في اللوحة.
 */
export function rankRows(list: { name: string; stars: number; mistakes: number; absences?: number; cut?: number; marks?: boolean }[]): StarRow[] {
  const rows = list.map((r) => ({ ...r, absences: r.absences ?? 0, cut: r.cut ?? 0, marks: !!r.marks, barred: r.mistakes >= MAX_MISTAKES, total: Math.max(0, r.stars - r.mistakes - (r.marks ? (r.cut ?? 0) : 0)), rank: 0 }));
  // رتب بلا فجوات: إن تعادل اثنان في الثالث فالذي بعدهما رابع لا خامس، فتبقى المراكز خمسة وقد يزيد أصحابها
  const key = (r: StarRow) => (r.marks ? `${r.total}` : `${r.total}:${r.mistakes}:${r.absences}`);
  const better = (a: StarRow, b: StarRow) =>
    a.total > b.total || (!a.marks && a.total === b.total && (a.mistakes < b.mistakes || (a.mistakes === b.mistakes && a.absences < b.absences)));
  for (const r of rows) r.rank = 1 + new Set(rows.filter((o) => better(o, r)).map(key)).size;
  return rows;
}

/**
 * نجوم الأسبوع: أول خمسة طلاب ممن مجموعهم فوق الصفر ولم يأخذوا ٣ أغلاط، مرتّبين، ومعهم كل من تعادل مع الخامس
 * (طالبان في الأول وستة في الثاني = ثمانية نجوم، ولا أحد بعدهم).
 */
export function topRows(rows: StarRow[]) {
  const out: StarRow[] = [];
  // المحروم لا يدخل، والرتب تُعاد بين الباقين فلا يبقى مركز فارغ
  const ok = rankRows(rows.filter((x) => x.total > 0 && !x.barred));
  for (const r of ok.sort((a, b) => a.rank - b.rank)) {
    if (out.length >= TOP && r.rank !== out[out.length - 1].rank) break;
    out.push(r);
  }
  return out;
}

/**
 * صفوف أسبوع سابق: طلاب الفصل الآن، ومعهم كل من أخذ نجمة أو غلطة في ذلك الأسبوع
 * (فلا يختفي من السجل طالب نُقل أو حُذف اسمه من الفصل بعد ذلك).
 */
export function weekRows(events: StarEvent[], k: string, students: string[], from: number): StarRow[] {
  const to = nextWeek(from);
  const names = new Set(students);
  for (const e of events) if (e.k === k && e.t >= from && e.t < to) names.add(e.s);
  return tally(events, k, [...names], from, to);
}

export interface DayCount {
  /** بداية اليوم */
  day: number;
  stars: number;
  mistakes: number;
  absent: boolean;
  /** المجموعات المسجّلة مع ضغطات ذلك اليوم */
  groups: string[];
}

/** أسماء المجموعات المسجّلة في ضغطات، دون تكرار */
const groupsIn = (list: StarEvent[]) => [...new Set(list.flatMap((e) => (e.g ? [e.g] : [])))];

/** مجموعات الطالب المسجّلة في أسبوع */
export const studentGroups = (events: StarEvent[], k: string, who: string, week: number) =>
  groupsIn(events.filter((e) => e.k === k && e.s === who && e.t >= week && e.t < nextWeek(week)));

/**
 * أيام أسبوع لطالب واحد من الخميس إلى الأربعاء، بنجومه وأغلاطه في كل يوم. الأيام التي لم تأتِ بعد لا تُذكر،
 * والجمعة والسبت لا يُذكران إلا إن سُجّل فيهما شيء.
 */
export function studentDays(events: StarEvent[], k: string, who: string, week: number, now = Date.now()): DayCount[] {
  const mine = events.filter((e) => e.k === k && e.s === who);
  const marks = events.some((e) => e.k === k && e.p !== undefined && e.t >= week && e.t < nextWeek(week));
  const items = marks ? currentRecord().items.filter((i) => i.k === k && i.kind === 'hw') : [];
  const out: DayCount[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(week);
    d.setDate(d.getDate() + i);
    const from = d.getTime();
    d.setDate(d.getDate() + 1);
    const list = mine.filter((e) => e.t >= from && e.t < d.getTime());
    const absent = list.some((e) => e.d === 0);
    const hw = items.filter((i) => i.day === dayKey(from)).reduce((n, i) => n + Math.max(0, hwOf(i, who, absent)), 0);
    const weekend = [5, 6].includes(new Date(from).getDay());
    if (!list.length && !hw && (weekend || from > now)) continue;
    out.push({ day: from, stars: list.reduce((n, e) => n + worth(e), hw), mistakes: list.filter((e) => e.d < 0).length, absent, groups: groupsIn(list) });
  }
  return out;
}

/** ضغطات طالب في يوم واحد */
export function dayEvents(events: StarEvent[], k: string, who: string, day: number): StarEvent[] {
  const end = new Date(day);
  end.setDate(end.getDate() + 1);
  return events.filter((e) => e.k === k && e.s === who && e.t >= day && e.t < end.getTime());
}

/** بدأ نظام الدرجات مع أول ضغطة لها p؛ ما يُضاف إلى أسبوع قبله يبقى نجمة قديمة، فلا يتغيّر حساب أسبوع مضى */
const oldWeek = (events: StarEvent[], day: number, now: number) => {
  const first = Math.min(now, ...events.filter((e) => e.p !== undefined).map((e) => e.t));
  return nextWeek(weekStart(day)) <= weekStart(first);
};

/** درجات يضيفها المعلم من سجل الطالب ليوم معيّن: اليوم بوقتها الآن، واليوم السابق في منتصفه، ولكل نجمة وقت لا يتكرر */
export function dayStars(events: StarEvent[], k: string, who: string, day: number, n: number, now = Date.now()): StarEvent[] {
  const list = dayEvents(events, k, who, day);
  const used = new Set(list.map((e) => e.t));
  const today = new Date(now).setHours(0, 0, 0, 0) === day;
  const g = (today && teamName(k, who)) || groupsIn(list)[0];
  const old = oldWeek(events, day, now);
  let t = today ? now : new Date(day).setHours(12, 0, 0, 0);
  return Array.from({ length: n }, () => {
    while (used.has(t)) t++;
    used.add(t);
    return { t, k, s: who, d: 1 as const, ...(old ? {} : { p: 1 }), w: 'log' as const, ...(g ? { g } : {}) };
  });
}

/** كم مرة كان كل طالب من نجوم الأسبوع، في كل الأسابيع السابقة؛ الأكثر أولًا */
export function starCounts(events: StarEvent[], k: string, students: string[], now = Date.now(), term?: string): { name: string; n: number }[] {
  const m = new Map<string, number>();
  for (const w of pastWeeks(events, k, now, term)) for (const r of topRows(weekRows(events, k, students, w))) m.set(r.name, (m.get(r.name) ?? 0) + 1);
  return [...m].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || byName(a.name, b.name));
}

/** نسخة احتياطية من النجوم والفصول وكشف الدرجات معًا، تُنزَّل ملفًا وتُسترجع منه */
export function backup(): string {
  const get = (key: string) => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null');
    } catch {
      return null;
    }
  };
  return JSON.stringify({ kind: 'math-lessons-stars', at: Date.now(), stars: get(KEY), picks: get(PICKS), classes: get('classes'), record: get('record'), plan: get('plan') });
}

/** أسماء في نسخة احتياطية لا توجد في فصول هذا الجهاز */
export function lostNames(text: string): string[] {
  try {
    return linkRoster(JSON.parse(text)?.classes).lost;
  } catch {
    return [];
  }
}

/**
 * يسترجع نسخة احتياطية: يضيف ما فيها من نجوم إلى السجل دون تكرار ودون حذف شيء موجود،
 * ويعيد الفصول إن لم يكن على هذا الجهاز فصول. يعيد عدد النجوم والأغلاط المضافة، أو null إن لم يكن الملف نسخة نجوم.
 */
export function restore(text: string): number | null {
  let data: { kind?: string; sheet?: boolean; stars?: { events?: StarEvent[] }; picks?: { events?: PickEvent[] }; classes?: unknown; record?: unknown };
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (data?.kind !== 'math-lessons-stars' || !Array.isArray(data.stars?.events)) return null;
  // الجدول وتعديلات الخطة: تعود إن لم يكن في هذا المتصفح جدول
  const plan = (data as { plan?: unknown }).plan;
  if (plan && typeof plan === 'object' && !localStorage.getItem('plan')) localStorage.setItem('plan', JSON.stringify(plan));
  const link = linkRoster(data.classes);
  const here = <T extends { k: string; s: string }>(e: T): T => ({ ...e, k: link.k(e.k), s: link.s(e.k, e.s) });
  const all = load();
  const id = (e: StarEvent) => `${e.t}|${e.k}|${e.s}|${e.d}`;
  const have = new Set(all.map(id));
  const add = data.stars.events.filter((e) => e && typeof e.t === 'number').map(here).filter((e) => !have.has(id(e)));
  save([...all, ...add].sort((a, b) => a.t - b.t));
  if (Array.isArray(data.picks?.events)) {
    const pid = (e: PickEvent) => `${e.t}|${e.k}|${e.s}`;
    const old = loadPicks();
    const seen = new Set(old.map(pid));
    savePicks([...old, ...data.picks.events.filter((e) => e && typeof e.t === 'number').map(here).filter((e) => !seen.has(pid(e)))].sort((a, b) => a.t - b.t));
  }
  mergeRecord(data.record, link, data.sheet === true);
  try {
    if (data.classes && !localStorage.getItem('classes')) localStorage.setItem('classes', JSON.stringify(data.classes));
  } catch {
    /* تجاهل */
  }
  return add.length;
}

/** بدايات الأسابيع السابقة التي فيها نجوم أو أغلاط لهذا الفصل، الأحدث أولًا */
export function pastWeeks(events: StarEvent[], k: string, now = Date.now(), term?: string): number[] {
  const cur = weekStart(now);
  const set = new Set<number>();
  for (const e of events) if (e.k === k && e.t < cur) set.add(weekStart(e.t));
  const weeks = [...set].sort((a, b) => b - a);
  if (!term) return weeks;
  const rec = currentRecord();
  return weeks.filter((w) => weekInTerm(rec, w, term));
}
/** الفصل الدراسي الذي نحن فيه، فلا تختلط أسابيع الفصلين في السجلات */
export const termNow = () => termAt(currentRecord(), dayKey(Date.now())).id;

function load(): StarEvent[] {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (Array.isArray(r?.events)) return r.events as StarEvent[];
  } catch {
    /* التخزين قد يكون محظورًا؛ الدرس يعمل دون نجوم */
  }
  return [];
}

function save(events: StarEvent[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ events }));
  } catch {
    /* تجاهل */
  }
  window.dispatchEvent(new Event(EVENT));
}

function loadPicks(): PickEvent[] {
  try {
    const r = JSON.parse(localStorage.getItem(PICKS) ?? 'null');
    if (Array.isArray(r?.events)) return r.events as PickEvent[];
  } catch {
    /* تجاهل */
  }
  return [];
}

function savePicks(events: PickEvent[]) {
  try {
    localStorage.setItem(PICKS, JSON.stringify({ events }));
  } catch {
    /* تجاهل */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** الدرس المفتوح الآن، يُكتب مع كل نجمة وكل خروج اسم في العجلة */
let place = '';
export const setStarPlace = (l: string) => {
  place = l;
};

/** مجموعة الطالب في الدرس المفتوح، تُكتب مع كل نجمة وغلطة وغياب */
let teamName: (k: string, s: string) => string | undefined = () => undefined;
export const setStarTeam = (f: typeof teamName) => {
  teamName = f;
};

// ——— دور العجلة على الأسبوع كله ———
const ROUND = 'stars-round';
const rounds = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(ROUND) ?? '{}') ?? {};
  } catch {
    return {};
  }
};
/** «أرجع الكل»: جولة جديدة للفصل من الآن */
export function newRound(k: string) {
  try {
    localStorage.setItem(ROUND, JSON.stringify({ ...rounds(), [k]: Date.now() }));
  } catch {
    /* تجاهل */
  }
  window.dispatchEvent(new Event(EVENT));
}
/**
 * من أخذ دوره في هذه الجولة: خرج اسمه هذا الأسبوع أكثر من أقل الحاضرين. الجولة تكمل من حصة إلى حصة،
 * وتبدأ جديدة وحدها حين يأخذ كل الحاضرين دورهم. الغائب يبقى دوره حتى يرجع.
 */
export function hadTurn(picks: PickEvent[], k: string, present: string[], now = Date.now()): string[] {
  const from = Math.max(weekStart(now), rounds()[k] ?? 0);
  const n = new Map(present.map((s) => [s, 0]));
  for (const p of picks) if (p.k === k && p.t >= from && n.has(p.s)) n.set(p.s, n.get(p.s)! + 1);
  const least = Math.min(...n.values());
  return present.filter((s) => n.get(s)! > least);
}

/** سجل الدرجات، وإضافة درجة أو إكس، والتراجع عن آخر ضغطة في فصل */

export function useStars() {
  const [events, setEvents] = useState<StarEvent[]>(load);
  const [picks, setPicks] = useState<PickEvent[]>(loadPicks);
  useEffect(() => {
    const re = () => {
      setEvents(load());
      setPicks(loadPicks());
    };
    const onStorage = (e: StorageEvent) => (e.key === KEY || e.key === PICKS) && re();
    window.addEventListener(EVENT, re);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT, re);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  const add = useCallback((k: string, s: string, d: 1 | -1 | 0, w?: 'turn' | 'group', n = 1, p = 1) => {
    // السجل كله يبقى: كل أسبوع ونجومه محفوظة، ولا يُحذف شيء مع الوقت
    const e: StarEvent = { t: Date.now(), k, s, d, ...(d > 0 ? { p } : {}) };
    if (place) e.l = place;
    if (w) e.w = w;
    const g = teamName(k, s);
    if (g) e.g = g;
    // عدة نجوم بضغطة واحدة: ضغطات متتالية بفارق ملّي ثانية، يجمعها b
    const list = n > 1 ? Array.from({ length: n }, (_, i): StarEvent => ({ ...e, t: e.t + i, b: e.t })) : [e];
    const next = [...load(), ...list];
    setEvents(next);
    save(next);
  }, []);
  /** خرج اسم الطالب في العجلة */
  const pick = useCallback((k: string, s: string) => {
    const e: PickEvent = { t: Date.now(), k, s };
    if (place) e.l = place;
    const next = [...loadPicks(), e];
    setPicks(next);
    savePicks(next);
  }, []);
  /** يُرجع الطالب إلى العجلة: يُلغى آخر خروج لاسمه هذا الأسبوع */
  const unpick = useCallback((k: string, s: string) => {
    const all = loadPicks();
    const i = all.map((p) => p.k === k && p.s === s && p.t >= weekStart(Date.now())).lastIndexOf(true);
    if (i < 0) return;
    savePicks(all.filter((_, j) => j !== i));
    // ودوره الذي بلا إجابة يذهب معه
    const log = load();
    const z = log.map((e) => e.k === k && e.s === s && e.w === 'turn' && e.p === 0 && e.t >= all[i].t - 1000).lastIndexOf(true);
    if (z < 0) return;
    const next = log.filter((_, j) => j !== z);
    setEvents(next);
    save(next);
  }, []);
  /** يحذف ضغطة واحدة بعينها من السجل (نجمة أُعطيت بالغلط) */
  const drop = useCallback((e: StarEvent) => {
    const all = load();
    const i = all.findIndex((x) => x.t === e.t && x.k === e.k && x.s === e.s && x.d === e.d);
    if (i < 0) return;
    const next = all.filter((_, j) => j !== i);
    setEvents(next);
    save(next);
  }, []);
  /** تعديل من سجل الطالب: يضيف ضغطات ويحذف أخرى دفعة واحدة، ويبقى السجل مرتبًا بالوقت */
  const edit = useCallback((put: StarEvent[], out: StarEvent[]) => {
    const id = (e: StarEvent) => `${e.t}|${e.k}|${e.s}|${e.d}`;
    const gone = new Set(out.map(id));
    const next = [...load().filter((e) => !gone.has(id(e))), ...put].sort((a, b) => a.t - b.t);
    setEvents(next);
    save(next);
  }, []);
  const undo = useCallback((k: string) => {
    const all = load();
    let i = all.length - 1;
    while (i >= 0 && (all[i].k !== k || !pressed(all[i]))) i--;
    if (i < 0) return;
    const x = all[i];
    const next = all.filter((e, j) => j !== i && !(x.b !== undefined && e.b === x.b && e.k === x.k && e.s === x.s));
    setEvents(next);
    save(next);
  }, []);
  /**
   * المشاركة مع المجموعة: درجة لكل حاضر، مرة واحدة للفصل في الدرس الواحد كل يوم. الفوز لا يزيدها.
   * on=false يلغيها عن الجميع
   */
  const groupMarks = useCallback((k: string, students: string[], on = true) => {
    const all = load();
    const day = new Date().setHours(0, 0, 0, 0);
    const mine = (e: StarEvent) => e.k === k && e.w === 'group' && e.t >= day && (e.l ?? '') === place;
    if (on ? all.some(mine) : !all.some(mine)) return;
    // وقت لا يشاركه ضغطة أخرى، فلا يختلطان عند التصحيح أو الاسترجاع
    let t = Date.now();
    while (all.some((e) => e.t === t)) t++;
    const next = on
      ? [...all, ...students.filter((s) => !absentToday(all, k, s, t)).map((s): StarEvent => ({ t, k, s, d: 1, p: 1, w: 'group', ...(place ? { l: place } : {}), ...(teamName(k, s) ? { g: teamName(k, s) } : {}) }))]
      : all.filter((e) => !mine(e));
    setEvents(next);
    save(next);
  }, []);
  /** غياب اليوم: يُسجَّل مرة في اليوم، والضغط ثانيةً يلغيه. الغائب تُسحب منه درجة المجموعة في هذا اليوم */
  const toggleAbsent = useCallback((k: string, who: string) => {
    // خرج اسمه ثم تبيّن أنه غائب: يبقى دوره حتى يرجع
    const today = new Date().setHours(0, 0, 0, 0);
    if (!absentToday(load(), k, who) && load().some((e) => e.k === k && e.s === who && e.w === 'turn' && e.p === 0 && e.t >= today)) unpick(k, who);
    const all = load();
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    const i = all.findIndex((e) => e.k === k && e.s === who && e.d === 0 && e.t >= day.getTime());
    const group = all.filter((e) => e.k === k && e.w === 'group' && e.t >= day.getTime());
    const had = [...new Set(group.map((e) => e.t))].map((t) => group.find((e) => e.t === t)!);
    const next: StarEvent[] = i >= 0 ? [...all.filter((_, j) => j !== i), ...had.filter((e) => e.s !== who).map((e): StarEvent => ({ t: e.t, k, s: who, d: 1, p: 1, w: 'group', ...(e.l ? { l: e.l } : {}) }))].sort((a, b) => a.t - b.t) : [...all.filter((e) => !(e.s === who && group.includes(e))), { t: Date.now(), k, s: who, d: 0 as const, ...(place ? { l: place } : {}), ...(teamName(k, who) ? { g: teamName(k, who) } : {}) }];
    setEvents(next);
    save(next);
  }, []);
  /** يحذف آخر درجة (d=١) أو آخر إكس (d=−١) أو آخر غياب (d=٠) لطالب في هذا الأسبوع */
  const remove = useCallback((k: string, who: string, d: 1 | -1 | 0) => {
    const all = load();
    const from = weekStart(Date.now());
    let i = all.length - 1;
    while (i >= 0 && !(all[i].k === k && all[i].s === who && all[i].d === d && (d <= 0 || worth(all[i]) > 0) && all[i].t >= from)) i--;
    if (i < 0) return;
    const next = all.filter((_, j) => j !== i);
    setEvents(next);
    save(next);
  }, []);
  return { events, picks, add, pick, unpick, groupMarks, drop, edit, undo, remove, toggleAbsent };
}

/** هل سُجّل الطالب غائبًا اليوم؟ */
export function absentToday(events: StarEvent[], k: string, who: string, now = Date.now()): boolean {
  const day = new Date(now);
  day.setHours(0, 0, 0, 0);
  return events.some((e) => e.k === k && e.s === who && e.d === 0 && e.t >= day.getTime());
}

/** آخر ضغطة في الفصل خلال هذا الأسبوع، لزر «تراجع» */
/** ضغطة من المعلم نفسه: لا درجة المجموعة ولا دور بلا إجابة، فهما يُسجَّلان وحدهما */
const pressed = (e: StarEvent) => e.w !== 'group' && !(e.w === 'turn' && e.p === 0);
export function lastEvent(events: StarEvent[], k: string, now = Date.now()): StarEvent | undefined {
  const from = weekStart(now);
  for (let i = events.length - 1; i >= 0; i--) if (events[i].k === k && pressed(events[i])) return events[i].t >= from ? events[i] : undefined;
  return undefined;
}

/** نجوم الأسبوع نصًّا للنسخ (للصقه في رسالة): اسم الفصل، ثم أسماء نجوم الأسبوع بترتيبهم، بلا أرقام */
export function rankingText(rows: StarRow[], klassName: string): string {
  return [klassName, ...topRows(rows).map((r) => r.name)].join('\n');
}

/** نجوم أسبوع لكل الفصول نصًّا واحدًا، بينها سطر فارغ؛ الفصل الذي لا نجوم فيه لا يُكتب */
export function allRankingText(events: StarEvent[], list: { klass: { id: string; students: string[] }; title: string }[], week: number): string {
  return list
    .map(({ klass, title }) => ({ title, rows: weekRows(events, klass.id, klass.students, week) }))
    .filter((x) => topRows(x.rows).length)
    .map((x) => rankingText(x.rows, x.title))
    .join('\n\n');
}

/** ينسخ نصًّا إلى الحافظة؛ وإن لم تُتح الحافظة (صفحة من ملف مثلًا) يُنسخ بالطريقة القديمة */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
