import { allSlots, ar, className, dow, DAYS, END, fileOf, keyOf, plus, ready, short, showDay, subjectName, titleOf, weekNo } from './plan';
import { HOLIDAYS } from './plan-data';
import { copyText } from './copy';
import { fullscreen, keepFull } from './full';
import { homeText } from './homework';
import type { LessonMeta } from './types';

/** لوحة «اليوم» في الصفحة الأولى: حصص اليوم ودرس كل حصة، وبعد آخر حصة تعرض يوم الدراسة التالي */
const el = (tag: string, text = '', cls = '') => {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
async function draw() {
  const homes = (globalThis as { HOMES?: Record<string, LessonMeta> }).HOMES ?? {};
  const box = document.getElementById('today');
  const p = await ready();
  if (!box || !p.table?.cells.length) return;
  const now = new Date();
  const today = keyOf(now);
  const slots = allSlots(p);
  const day = showDay(p, slots, now);
  if (!day || today > END) return;
  const when = day === today ? 'اليوم' : day === plus(today, 1) ? 'غدًا' : 'الحصص القادمة:';
  const head = el('h2', `${when} ${DAYS[dow(day)]} ${short(day)}`);
  head.append(el('small', `الأسبوع ${ar(weekNo(day))}`));
  const list = el('div', '', 'tlist');
  for (const s of slots.filter((x) => x.day === day)) {
    const file = fileOf(s.sub, s.item);
    const row = el('div', '', 'trow');
    row.dataset.c = s.c;
    row.append(el('span', `${ar(s.n)}`, 'tn'), el('span', p.table.times[s.n - 1]?.[0] ?? '', 'tt'), el('b', className(s.c)));
    const what = el('span', titleOf(s), 'tw');
    const more = [s.sub === 'f4' ? subjectName(s) : '', s.again ? 'تكملة' : '', s.item?.code ?? '', s.item?.page ? `ص ${ar(s.item.page)}` : ''].filter(Boolean).join('، ');
    if (more) what.append(el('small', more));
    row.append(what);
    const acts = el('div', '', 'acts');
    const home = file && homeText(homes[file] ?? { subject: '', shortTitle: '' });
    if (home) {
      const b = el('button', 'انسخ الواجب');
      b.onclick = async () => {
        b.textContent = (await copyText(home)) ? 'نُسخ' : 'لم يُنسخ';
        setTimeout(() => (b.textContent = 'انسخ الواجب'), 2500);
      };
      acts.append(b);
    }
    if (file) {
      const go = el('a', 'افتح الدرس', 'go');
      go.setAttribute('href', file);
      acts.append(go);
    }
    row.append(acts);
    list.append(row);
  }
  box.replaceChildren(head, list);
  const off = HOLIDAYS.find((h) => h.to >= today);
  if (off) box.append(el('p', off.from <= today ? `${off.name} حتى ${short(off.to)}` : `الإجازة القادمة: ${off.name}، من ${DAYS[dow(off.from)]} ${short(off.from)} إلى ${DAYS[dow(off.to)]} ${short(off.to)}`, 'toff'));
}
void draw();
document.getElementById('full')?.addEventListener('click', fullscreen);
keepFull();
