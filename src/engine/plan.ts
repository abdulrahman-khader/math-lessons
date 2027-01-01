import table from './assets/table.sealed.txt?raw';
import { END, EXAMS, HOLIDAYS, PLAN, START, SUBJECTS, WEEKS, type Item, type Subject } from './plan-data';
import { unseal, type Sealed } from './sealed';

/**
 * الجدول الأسبوعي والخطة: أي درس في كل حصة من حصص الفصل الدراسي. بلا React، لأن الصفحة الأولى تستعمله أيضًا.
 * الجدول في localStorage['plan']، ويأتي أول مرة من ملف مشفّر لا تفتحه إلا معرّفات فصول المعلم (sealed.ts).
 */
export interface Cell {
  /** اليوم: ٠ الأحد … ٤ الخميس، ورقم الحصة من ١ */
  d: number;
  n: number;
  /** الفصل: الصف وترتيبه بين فصول الصف، مثل g4:1 */
  c: string;
  sub: Subject;
}
export interface Table {
  cells: Cell[];
  /** بداية كل حصة ونهايتها: ٧:٣٠ */
  times: [string, string][];
}
export interface PlanData {
  v: 1;
  table?: Table;
  /** stay: الحصة تكملة للدرس الذي قبلها. next: حصة مراجعة يبدأ فيها درس الأسبوع التالي */
  adj: Record<string, 'stay' | 'next'>;
}
export interface Slot extends Cell {
  key: string;
  day: string;
  week: number;
  /** null: مراجعة وتطبيق */
  item: Item | null;
  again?: boolean;
  exam?: string;
}

const KEY = 'plan';
export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export const ar = (v: string | number) => String(v).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
const date = (day: string) => new Date(day + 'T12:00:00');
export const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const plus = (day: string, n: number) => {
  const d = date(day);
  d.setDate(d.getDate() + n);
  return keyOf(d);
};
export const dow = (day: string) => date(day).getDay();
/** ١٧ يناير */
export const short = (day: string) => `${ar(date(day).getDate())} ${MONTHS[date(day).getMonth()]}`;
export const holiday = (day: string) => HOLIDAYS.find((h) => h.from <= day && day <= h.to);
/** رقم الأسبوع الدراسي (من ١) ليوم، أو ٠ خارج الأسابيع */
export const weekNo = (day: string) => WEEKS.findIndex((w) => w <= day && day < plus(w, 7)) + 1;
/** الأسبوع الذي نحن فيه، أو أقرب أسبوع قادم */
export const nearWeek = (day: string) => weekNo(day) || Math.max(1, WEEKS.findIndex((w) => w > day) + 1 || WEEKS.length);

export function loadPlan(): PlanData {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<PlanData> | null;
    if (p && typeof p === 'object') return { v: 1, table: Array.isArray(p.table?.cells) && Array.isArray(p.table.times) ? p.table : undefined, adj: p.adj && typeof p.adj === 'object' ? p.adj : {} };
  } catch {
    /* التخزين غير متاح */
  }
  return { v: 1, adj: {} };
}
export function savePlan(p: PlanData): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
interface Roster {
  grades?: Record<string, { classes?: { id: string; name: string }[] }>;
}
function roster(): Roster {
  try {
    return (JSON.parse(localStorage.getItem('classes') ?? 'null') as Roster | null) ?? {};
  } catch {
    return {};
  }
}
/** يضع جدول المعلم من الملف المشفّر أول مرة. من ليس صاحبه يبقى جدوله فارغًا */
export async function ready(): Promise<PlanData> {
  const p = loadPlan();
  if (p.table || !globalThis.crypto?.subtle) return p;
  const ids = Object.values(roster().grades ?? {}).flatMap((g) => (g.classes ?? []).map((c) => c.id));
  const text = ids.length < 3 ? null : await unseal(JSON.parse(table) as Sealed, ids).catch(() => null);
  if (!text) return p;
  const next = { ...loadPlan(), table: JSON.parse(text) as Table };
  savePlan(next);
  return next;
}

/** فصول المعلم كما تظهر في الجدول: الثاني، الرابع أ، الرابع ب */
export function classList(): { c: string; name: string }[] {
  const g = roster().grades ?? {};
  return (['g2', 'g4'] as const).flatMap((k) => {
    const list = g[k]?.classes ?? [];
    const base = k === 'g2' ? 'الثاني' : 'الرابع';
    if (!list.length) return [{ c: `${k}:0`, name: base }];
    return list.map((x, i) => ({ c: `${k}:${i}`, name: list.length > 1 ? `${base} ${x.name.replace(/^فصل\s*/, '')}` : base }));
  });
}
export const className = (c: string) => classList().find((x) => x.c === c)?.name ?? (c.startsWith('g2') ? 'الثاني' : `الرابع ${c.endsWith('1') ? 'ب' : 'أ'}`);

/**
 * حصص فصل في مادة على طول الفصل الدراسي، ودرس كل حصة. دروس الأسبوع تأخذ أول حصصه، وما زاد مراجعة وتطبيق.
 * الدرس الذي يطول أو تصادفه إجازة ينتقل إلى ما بعده، فتلحقه حصص المراجعة من نفسها.
 */
export function schedule(p: PlanData, c: string, sub: Subject): { slots: Slot[]; left: Item[] } {
  const cells = (p.table?.cells ?? []).filter((x) => x.c === c && x.sub === sub).sort((a, b) => a.d - b.d || a.n - b.n);
  const plan = PLAN[sub].map((w) => [...w]);
  const slots: Slot[] = [];
  let queue: Item[] = [];
  let last: Item | null = null;
  WEEKS.forEach((sunday, i) => {
    queue.push(...(plan[i] ?? []));
    // درس يمتد أسبوعين وتأخر أوله: حصة واحدة تكفيه
    queue = queue.filter((x, j) => x.id !== queue[j + 1]?.id);
    for (const cell of cells) {
      const day = plus(sunday, cell.d);
      if (holiday(day) || day > END) continue;
      const key = `${day}|${cell.n}|${c}|${sub}`;
      const s = { ...cell, key, day, week: i + 1 };
      if (EXAMS[i + 1]) slots.push({ ...s, item: null, exam: EXAMS[i + 1] });
      else if (p.adj[key] === 'stay' && last) slots.push({ ...s, item: last, again: true });
      else {
        const pull = !queue.length && p.adj[key] === 'next' ? plan.slice(i + 1).find((w) => w.length) : undefined;
        const item = queue.shift() ?? pull?.shift() ?? null;
        if (item) last = item;
        slots.push({ ...s, item });
      }
    }
  });
  return { slots, left: queue };
}
/** كل الحصص مرتبة باليوم ثم رقم الحصة */
export function allSlots(p: PlanData): Slot[] {
  const pairs = [...new Set((p.table?.cells ?? []).map((x) => `${x.c}|${x.sub}`))];
  return pairs.flatMap((x) => schedule(p, x.split('|')[0], x.split('|')[1] as Subject).slots).sort((a, b) => a.day.localeCompare(b.day) || a.n - b.n);
}
/** الحصة التالية للفصل نفسه في المادة نفسها */
export const nextSlot = (slots: Slot[], s: Slot) => slots.find((x) => x.c === s.c && x.sub === s.sub && (x.day > s.day || (x.day === s.day && x.n > s.n)));

/** ٧:٣٠ ← دقائق من منتصف الليل؛ والساعات قبل السادسة مساءً */
export function minutes(t: string): number {
  const [h, m] = t.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).split(':').map(Number);
  return (h < 6 ? h + 12 : h) * 60 + (m || 0);
}
/** اليوم الذي يُعرض الآن: اليوم ما بقيت فيه حصة، وإلا أقرب يوم فيه حصص */
export function showDay(p: PlanData, slots: Slot[], now = new Date()): string | undefined {
  const today = keyOf(now);
  const t = now.getHours() * 60 + now.getMinutes();
  const live = slots.some((s) => s.day === today && minutes(p.table?.times[s.n - 1]?.[1] ?? '23:59') > t);
  return live ? today : slots.find((s) => s.day > today)?.day;
}
export const subjectName = (s: Cell) => (s.sub === 'f4' ? 'مهارات حياتية' : 'رياضيات');
/** عنوان ما في الحصة */
export const titleOf = (s: Slot) => s.exam ?? (s.item ? (s.item.kind === 'lesson' ? s.item.title : `${s.item.title}: ${s.item.chapter}`) : 'مراجعة وتطبيق');
/** ملف الدرس في الموقع إن وُجد؛ LESSONS يكتبها البناء: g2|٧-١ ← g2-7-1-money.html */
export function fileOf(sub: Subject, item: Item | null): string | undefined {
  const map = (globalThis as { LESSONS?: Record<string, string> }).LESSONS ?? {};
  // مراجعة وحدة المهارات: تطبيقات الوحدة إن وُجدت
  if (sub === 'f4') return item ? (item.title.includes('مراجعة') ? map[`f4|تطبيقات ${item.chapter}`] : undefined) ?? map[`f4|${item.id}`] : undefined;
  if (item && !item.code) return map[`${SUBJECTS[sub].grade}|${item.id}`];
  return item?.code ? map[`${SUBJECTS[sub].grade}|${item.code}${item.explore ? '|استكشاف' : ''}`] : undefined;
}
export { END, START };
