import { useCallback, useEffect, useState } from 'react';
import { digits } from './digits';
import { mergeRecord } from './record';

/**
 * نجم الأسبوع: نجمة (+١) أو غلطة (−١) لطالب في فصل. يُحفظ كل ضغط مع وقته تحت مفتاح واحد للموقع كله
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
  /** ١ نجمة، −١ غلطة، ٠ غياب (يوم واحد) */
  d: 1 | -1 | 0;
  /** الدرس الذي سُجّلت فيه (للسجل فقط)؛ لا يوجد في الضغطات القديمة */
  l?: string;
  /** team: من «توزيع نجوم الفرق» آخر الحصة؛ log: أضافها المعلم من سجل الطالب */
  w?: 'team' | 'log';
  /** اسم مجموعة الطالب (فريقه) في تلك الحصة؛ لا يوجد إن كان بلا فريق، ولا في الضغطات القديمة */
  g?: string;
  /** ضغطة واحدة أعطت أكثر من نجمة: نجومها كلها تحمل الرقم نفسه، فيلغيها «تراجع» معًا */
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
  stars: number;
  mistakes: number;
  /** أيام الغياب: لا تنقص المجموع، وتفصل فقط بين المتعادلين (من لم يغب يتقدّم) */
  absences: number;
  /** ٣ أغلاط أو أكثر في الأسبوع: لا يدخل نجوم ذلك الأسبوع */
  barred: boolean;
  /** النجوم ناقص الأغلاط، ولا ينزل تحت الصفر */
  total: number;
  /** ١ للأول؛ المتعادلون في المجموع والأغلاط يأخذون الرتبة نفسها، والذي بعدهم الرتبة التالية مباشرة */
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

/** مجاميع طلاب الفصل في أسبوع مرتّبين أبجديًا، ورتبهم: الأعلى مجموعًا، وعند التساوي الأقل أغلاطًا */
export function tally(events: StarEvent[], k: string, students: string[], from: number, to = nextWeek(from)): StarRow[] {
  const m = new Map(students.map((s) => [s, { stars: 0, mistakes: 0, absences: 0 }]));
  for (const e of events) {
    if (e.k !== k || e.t < from || e.t >= to) continue;
    const r = m.get(e.s);
    if (!r) continue;
    if (e.d > 0) r.stars++;
    else if (e.d < 0) r.mistakes++;
    else r.absences++;
  }
  return rankRows([...students].sort(byName).map((name) => ({ name, ...m.get(name)! })));
}

/**
 * المجموع والمركز لكل طالب: الأعلى مجموعًا، وعند التساوي الأقل أغلاطًا، ثم الأقل غيابًا.
 * من أخذ ٣ أغلاط أو أكثر محروم من نجوم الأسبوع، ويبقى مركزه في اللوحة.
 */
export function rankRows(list: { name: string; stars: number; mistakes: number; absences?: number }[]): StarRow[] {
  const rows = list.map((r) => ({ ...r, absences: r.absences ?? 0, barred: r.mistakes >= MAX_MISTAKES, total: Math.max(0, r.stars - r.mistakes), rank: 0 }));
  // رتب بلا فجوات: إن تعادل اثنان في الثالث فالذي بعدهما رابع لا خامس، فتبقى المراكز خمسة وقد يزيد أصحابها
  const key = (r: StarRow) => `${r.total}:${r.mistakes}:${r.absences}`;
  const better = (a: StarRow, b: StarRow) =>
    a.total > b.total || (a.total === b.total && (a.mistakes < b.mistakes || (a.mistakes === b.mistakes && a.absences < b.absences)));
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
  const out: DayCount[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(week);
    d.setDate(d.getDate() + i);
    const from = d.getTime();
    d.setDate(d.getDate() + 1);
    const list = mine.filter((e) => e.t >= from && e.t < d.getTime());
    const weekend = [5, 6].includes(new Date(from).getDay());
    if (!list.length && (weekend || from > now)) continue;
    out.push({ day: from, stars: list.filter((e) => e.d > 0).length, mistakes: list.filter((e) => e.d < 0).length, absent: list.some((e) => e.d === 0), groups: groupsIn(list) });
  }
  return out;
}

/** ضغطات طالب في يوم واحد */
export function dayEvents(events: StarEvent[], k: string, who: string, day: number): StarEvent[] {
  const end = new Date(day);
  end.setDate(end.getDate() + 1);
  return events.filter((e) => e.k === k && e.s === who && e.t >= day && e.t < end.getTime());
}

/** نجوم يضيفها المعلم من سجل الطالب ليوم معيّن: اليوم بوقتها الآن، واليوم السابق في منتصفه، ولكل نجمة وقت لا يتكرر */
export function dayStars(events: StarEvent[], k: string, who: string, day: number, n: number, now = Date.now()): StarEvent[] {
  const list = dayEvents(events, k, who, day);
  const used = new Set(list.map((e) => e.t));
  const today = new Date(now).setHours(0, 0, 0, 0) === day;
  const g = (today && teamName(k, who)) || groupsIn(list)[0];
  let t = today ? now : new Date(day).setHours(12, 0, 0, 0);
  return Array.from({ length: n }, () => {
    while (used.has(t)) t++;
    used.add(t);
    return { t, k, s: who, d: 1 as const, w: 'log' as const, ...(g ? { g } : {}) };
  });
}

/** كم مرة كان كل طالب من نجوم الأسبوع، في كل الأسابيع السابقة؛ الأكثر أولًا */
export function starCounts(events: StarEvent[], k: string, students: string[], now = Date.now()): { name: string; n: number }[] {
  const m = new Map<string, number>();
  for (const w of pastWeeks(events, k, now)) for (const r of topRows(weekRows(events, k, students, w))) m.set(r.name, (m.get(r.name) ?? 0) + 1);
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
  return JSON.stringify({ kind: 'math-lessons-stars', at: Date.now(), stars: get(KEY), picks: get(PICKS), classes: get('classes'), record: get('record') });
}

/**
 * يسترجع نسخة احتياطية: يضيف ما فيها من نجوم إلى السجل دون تكرار ودون حذف شيء موجود،
 * ويعيد الفصول إن لم يكن على هذا الجهاز فصول. يعيد عدد النجوم والأغلاط المضافة، أو null إن لم يكن الملف نسخة نجوم.
 */
export function restore(text: string): number | null {
  let data: { kind?: string; stars?: { events?: StarEvent[] }; picks?: { events?: PickEvent[] }; classes?: unknown; record?: unknown };
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (data?.kind !== 'math-lessons-stars' || !Array.isArray(data.stars?.events)) return null;
  const all = load();
  const id = (e: StarEvent) => `${e.t}|${e.k}|${e.s}|${e.d}`;
  const have = new Set(all.map(id));
  const add = data.stars.events.filter((e) => e && typeof e.t === 'number' && !have.has(id(e)));
  save([...all, ...add].sort((a, b) => a.t - b.t));
  if (Array.isArray(data.picks?.events)) {
    const pid = (e: PickEvent) => `${e.t}|${e.k}|${e.s}`;
    const old = loadPicks();
    const seen = new Set(old.map(pid));
    savePicks([...old, ...data.picks.events.filter((e) => e && typeof e.t === 'number' && !seen.has(pid(e)))].sort((a, b) => a.t - b.t));
  }
  mergeRecord(data.record);
  try {
    if (data.classes && !localStorage.getItem('classes')) localStorage.setItem('classes', JSON.stringify(data.classes));
  } catch {
    /* تجاهل */
  }
  return add.length;
}

/** بدايات الأسابيع السابقة التي فيها نجوم أو أغلاط لهذا الفصل، الأحدث أولًا */
export function pastWeeks(events: StarEvent[], k: string, now = Date.now()): number[] {
  const cur = weekStart(now);
  const set = new Set<number>();
  for (const e of events) if (e.k === k && e.t < cur) set.add(weekStart(e.t));
  return [...set].sort((a, b) => b - a);
}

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

/** سجل النجوم، وإضافة نجمة أو غلطة، والتراجع عن آخر ضغطة في فصل */
/** نجوم كل فريق من نقاطه: الأول بعدد الفرق، ثم أقل بنجمة لكل مرتبة، والمتعادلون يأخذون العدد نفسه */
export function teamStarCounts(scores: number[]): number[] {
  const levels = [...new Set(scores)].sort((a, b) => b - a);
  return scores.map((v) => scores.length - levels.indexOf(v));
}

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
  const add = useCallback((k: string, s: string, d: 1 | -1 | 0, w?: 'team', n = 1) => {
    // السجل كله يبقى: كل أسبوع ونجومه محفوظة، ولا يُحذف شيء مع الوقت
    const e: StarEvent = { t: Date.now(), k, s, d };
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
    while (i >= 0 && all[i].k !== k) i--;
    if (i < 0) return;
    const x = all[i];
    const next = all.filter((e, j) => j !== i && !(x.b !== undefined && e.b === x.b && e.k === x.k && e.s === x.s));
    setEvents(next);
    save(next);
  }, []);
  /** غياب اليوم: يُسجَّل مرة في اليوم، والضغط ثانيةً يلغيه */
  const toggleAbsent = useCallback((k: string, who: string) => {
    const all = load();
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    const i = all.findIndex((e) => e.k === k && e.s === who && e.d === 0 && e.t >= day.getTime());
    const next = i >= 0 ? all.filter((_, j) => j !== i) : [...all, { t: Date.now(), k, s: who, d: 0 as const, ...(place ? { l: place } : {}), ...(teamName(k, who) ? { g: teamName(k, who) } : {}) }];
    setEvents(next);
    save(next);
  }, []);
  /** يحذف آخر نجمة (d=١) أو آخر غلطة (d=−١) أو آخر غياب (d=٠) لطالب في هذا الأسبوع */
  const remove = useCallback((k: string, who: string, d: 1 | -1 | 0) => {
    const all = load();
    const from = weekStart(Date.now());
    let i = all.length - 1;
    while (i >= 0 && !(all[i].k === k && all[i].s === who && all[i].d === d && all[i].t >= from)) i--;
    if (i < 0) return;
    const next = all.filter((_, j) => j !== i);
    setEvents(next);
    save(next);
  }, []);
  return { events, picks, add, pick, drop, edit, undo, remove, toggleAbsent };
}

/** هل سُجّل الطالب غائبًا اليوم؟ */
export function absentToday(events: StarEvent[], k: string, who: string, now = Date.now()): boolean {
  const day = new Date(now);
  day.setHours(0, 0, 0, 0);
  return events.some((e) => e.k === k && e.s === who && e.d === 0 && e.t >= day.getTime());
}

/** آخر ضغطة في الفصل خلال هذا الأسبوع، لزر «تراجع» */
export function lastEvent(events: StarEvent[], k: string, now = Date.now()): StarEvent | undefined {
  const from = weekStart(now);
  for (let i = events.length - 1; i >= 0; i--) if (events[i].k === k) return events[i].t >= from ? events[i] : undefined;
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
