import { num } from './digits';
import type { LessonMeta } from './types';

/** رسالة الواجب الجاهزة للإرسال: الدرس ثم كل صفحة وأسئلتها. فارغة إن لم يكن في الدرس واجب */
export function homeText(m: Pick<LessonMeta, 'subject' | 'shortTitle' | 'home'>): string {
  if (!m.home?.length) return '';
  const pages = m.home.map((h) => `صفحة ${num(h.page)}\n${h.q.length === 1 ? 'السؤال' : 'الأسئلة'}: ${h.q.map((n) => num(n)).join('، ')}`);
  return [`واجب ${m.subject}`, `الدرس: ${m.shortTitle}`, '', pages.join('\n\n')].join('\n');
}
