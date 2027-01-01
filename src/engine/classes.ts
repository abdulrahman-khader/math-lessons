import { useCallback, useEffect, useState } from 'react';
import { digits } from './digits';

/**
 * فصول الطلاب: يكتبها المعلم مرة واحدة فتظهر في كل الدروس (العجلة والفرق).
 * تُحفظ في المتصفح تحت مفتاح واحد للموقع كله، لا لكل درس؛ فكل ملفات الدروس على الموقع تقرؤها.
 */
export interface Klass {
  id: string;
  name: string;
  students: string[];
  /** فريق كل طالب (٠–٣) بالاسم؛ من لا فريق له غير موجود هنا */
  team: Record<string, number>;
}

export interface Roster {
  /** لكل صف (g2، g4…) فصوله، وآخر فصل اختير فيه ليكون جاهزًا في الحصة التالية */
  grades: Record<string, { classes: Klass[]; last?: string }>;
}

const KEY = 'classes';
const EVENT = 'classes-changed';

/** الصفوف المعروفة، تظهر في إدارة الفصول حتى يجهّز المعلم كل صفوفه من أي درس */
export const GRADES: { k: string; name: string }[] = [
  { k: 'g2', name: 'الصف الثاني' },
  { k: 'g4', name: 'الصف الرابع' },
];

/** صفوف لها دروس ولا يدرّسها المعلم الآن: لا تظهر في القوائم، ويبقى اسمها لدرسها */
const OTHER_GRADES: Record<string, string> = { g5: 'الصف الخامس', g9: 'الصف الثالث المتوسط' };

/** g4-3-1-collect-data ← g4 */
export const gradeOf = (lessonId: string) => lessonId.split('-')[0];

export const gradeName = (k: string) => GRADES.find((g) => g.k === k)?.name ?? OTHER_GRADES[k] ?? k;

/** أسماء الطلاب من نص (اسم في كل سطر)، دون فراغات ودون تكرار */
export function parseNames(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split('\n')) {
    const s = line.trim().replace(/\s+/g, ' ');
    if (s && !out.includes(s)) out.push(s);
  }
  return out;
}

export function newClass(i: number): Klass {
  return { id: Math.random().toString(36).slice(2, 9), name: 'فصل ' + digits(i + 1), students: [], team: {} };
}

function load(): Roster {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (r && typeof r === 'object' && r.grades && typeof r.grades === 'object') return r as Roster;
  } catch {
    /* التخزين قد يكون محظورًا؛ الدرس يعمل دون فصول */
  }
  return { grades: {} };
}

/** الفصول المحفوظة، وتحديثها يحفظها فورًا ويُعلم أي مكوّن آخر يقرؤها (وأي نافذة أخرى عبر حدث storage) */
export function useRoster() {
  const [roster, setRoster] = useState<Roster>(load);
  useEffect(() => {
    const re = () => setRoster(load());
    const onStorage = (e: StorageEvent) => e.key === KEY && re();
    window.addEventListener(EVENT, re);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT, re);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  const update = useCallback((f: (r: Roster) => Roster) => {
    const next = f(load());
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* تجاهل */
    }
    setRoster(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { roster, update };
}

/** الاسم دون فروق الكتابة: الهمزات والتاء المربوطة والتشكيل والمسافات (عبد الله = عبدالله) */
const plain = (s: string) => s.replace(/[\u064B-\u0652\u0640\s]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

export interface Link {
  /** معرّف الفصل في الملف ← معرّفه هنا */
  k: (id: string) => string;
  /** اسم الطالب كما كُتب هنا */
  s: (id: string, name: string) => string;
  /** أسماء في الملف لا توجد في فصول هذا الجهاز */
  lost: string[];
}
/** يربط فصول نسخة احتياطية بفصول هذا الجهاز من أسماء الطلاب، لأن معرّف الفصل يختلف من جهاز لآخر */
/**
 * كشف المهارات الحياتية منفصل عن الرياضيات: درجات الفصل وغيابه ومهامه في المهارات تُحفظ بمعرّف الفصل ومعه هذه اللاحقة،
 * فلا تختلط بالرياضيات ولا بنجم الأسبوع. الأسماء واحدة للمادتين.
 */
const LIFE = '~life';
export const lifeKey = (id: string) => id + LIFE;
export const isLife = (k: string) => k.endsWith(LIFE);
export const baseKey = (k: string) => (isLife(k) ? k.slice(0, -LIFE.length) : k);

export function linkRoster(file: unknown): Link {
  const from = (file as Roster | null)?.grades ?? {};
  const me = load().grades;
  const ids = new Map<string, string>();
  const names = new Map<string, string>();
  const lost: string[] = [];
  if (Object.values(me).some((g) => g.classes.some((c) => c.students.length)))
    for (const [g, { classes }] of Object.entries(from))
      for (const c of classes) {
        const mine = me[g]?.classes ?? [];
        const common = (x: Klass) => c.students.filter((s) => x.students.some((y) => plain(y) === plain(s))).length;
        const best = [...mine].sort((a, b) => common(b) - common(a))[0];
        const to = mine.find((x) => x.id === c.id) ?? (best && common(best) * 2 > c.students.length ? best : undefined);
        if (to) ids.set(c.id, to.id);
        for (const s of c.students) {
          const y = to?.students.find((n) => n === s) ?? to?.students.find((n) => plain(n) === plain(s));
          if (y) names.set(`${c.id}|${s}`, y);
          else lost.push(s);
        }
      }
  const k = (id: string) => ids.get(id) ?? id;
  return { k: (id) => (isLife(id) ? lifeKey(k(baseKey(id))) : k(id)), s: (id, n) => names.get(`${baseKey(id)}|${n}`) ?? n, lost };
}

/** فصول صف واحد */
export const classesOf = (r: Roster, grade: string) => r.grades[grade]?.classes ?? [];

/** كل فصول المعلم في صفوفه المعروفة، بترتيبها، ومعها اسم الصف */
export const allClasses = (r: Roster) => GRADES.flatMap((g) => classesOf(r, g.k).map((klass) => ({ klass, title: `${g.name} - ${klass.name}` })));

/** أسماء طلاب الفصول نصًّا للنسخ: عنوان الفصل ثم اسم في كل سطر، وسطر فارغ بين الفصول. الفصل بلا أسماء لا يُكتب */
export const namesText = (list: { klass: Klass; title: string }[]) =>
  list.filter((x) => x.klass.students.length).map((x) => [x.title, ...x.klass.students].join('\n')).join('\n\n');

/** يغيّر فصول صف واحد ويُبقي الباقي */
export function setGrade(r: Roster, grade: string, f: (g: { classes: Klass[]; last?: string }) => { classes: Klass[]; last?: string }): Roster {
  return { ...r, grades: { ...r.grades, [grade]: f(r.grades[grade] ?? { classes: [] }) } };
}

/** يغيّر فصلًا واحدًا */
export function setClass(r: Roster, grade: string, id: string, f: (k: Klass) => Klass): Roster {
  return setGrade(r, grade, (g) => ({ ...g, classes: g.classes.map((k) => (k.id === id ? f(k) : k)) }));
}

/** توزيع عشوائي متوازن على n فرق */
export function shuffleTeams(students: string[], n: number): Record<string, number> {
  const a = [...students];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return Object.fromEntries(a.map((s, i) => [s, i % n]));
}
