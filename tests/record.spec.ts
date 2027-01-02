import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { certWeek, indexOf, oneOfEach, ordinal, period, schoolWeek, spread, weekMark, weekOf, type RecordData, type Term } from '../src/engine/record';
import { finalWords, levelOf } from '../src/engine/finals';
import { seal, unseal } from '../src/engine/sealed';
import type { StarEvent } from '../src/engine/stars';

// كشف المتابعة: حساب الأربعين، وتسجيل الفترة، والاختبار، والطباعة
const url = pathToFileURL(path.resolve(process.cwd(), 'dist', 'record.html')).href;
const at = (day: string, i = 0) => new Date(`${day}T10:00:00`).getTime() + i;
const term: Term = { id: 't', name: 'الأول', year: '', p: [{ from: '2026-08-23', to: '2026-10-29' }, { from: '2026-11-01', to: '2027-01-07' }] };
const data = (over: Partial<RecordData> = {}): RecordData => ({
  v: 1,
  school: { region: '', office: '', school: '', subject: '', teacher: '', deputy: '', principal: '' },
  terms: [term],
  cur: 't',
  rules: { att: 1, part: 1, hw: 1, task: 1, starsFull: 2, badCut: 0.5, absCut: 0.5 },
  exc: {}, items: [], bonus: [], over: {}, exam: {}, off: {}, closed: {}, flat: {},
  ...over,
});
const stars = (s: string, day: string, n: number, d: 1 | -1 | 0 = 1): StarEvent[] => Array.from({ length: n }, (_, i) => ({ t: at(day, i + (d + 1) * 100), k: 'a', s, d }));

test('درجة الأسبوع: الواجب غير المسجّل كامل، والعذر لا ينقص، والإكس والغياب ينقصان', () => {
  const w = '2026-08-23';
  expect(weekOf('2026-08-27')).toBe(w);
  const ev = [...stars('كامل', '2026-08-24', 2), ...stars('غائب', '2026-08-24', 2), ...stars('غائب', '2026-08-25', 1, 0), ...stars('إكس', '2026-08-24', 2), ...stars('إكس', '2026-08-24', 1, -1)];
  const d = data();
  const raw = (x: RecordData, s: string) => weekMark(x, indexOf(x, ev, 'a'), s, w, 6).raw;
  expect(raw(d, 'كامل')).toBe(6);
  expect(raw(d, 'غائب')).toBe(5);
  expect(raw(data({ exc: { 'a|غائب|2026-08-25': 1 } }), 'غائب')).toBe(6);
  expect(raw(d, 'إكس')).toBe(5.5);
  expect(raw(d, 'ساكت')).toBe(4); // حضور وواجب بلا مشاركة
  const hw = data({ items: [{ id: '1', k: 'a', day: '2026-08-24', kind: 'hw', title: '', out: 1, m: { كامل: 0 } }] });
  expect(raw(hw, 'كامل')).toBe(4);
});

test('مجموع الخانات هو المجموع المكتوب، والطالب الكامل يأخذ ٤٠ أيًّا كان عدد الأسابيع', () => {
  const days = ['2026-08-24', '2026-08-31', '2026-09-07', '2026-09-14', '2026-09-21', '2026-09-28', '2026-10-05'];
  const names = ['كامل', 'متوسط'];
  const ev = days.flatMap((x, i) => [...stars('كامل', x, 2), ...stars('متوسط', x, i % 2), ...stars('متوسط', x, i % 3 ? 0 : 1, 0)]);
  for (let n = 1; n <= days.length; n++) {
    const d = data({ closed: { 't|0|a': '2026-10-29' } });
    const some = ev.filter((e) => e.t < at(days[n - 1]) + 1000);
    const p = period(d, indexOf(d, some, 'a'), names, term, 0, '2026-12-27');
    expect(p.weeks.filter((w) => w.state === 'on')).toHaveLength(n);
    expect(p.rows['كامل'].work).toBe(40);
    for (const s of names) expect(p.rows[s].cells.reduce<number>((a, b) => a + (b ?? 0), 0)).toBe(p.rows[s].work);
  }
});

test('التسجيل المبكر يحسب الأربعين على ما رُصد، وقبله لا مجموع نهائي', () => {
  const ev = stars('كامل', '2026-08-24', 2);
  const run = (d: RecordData) => period(d, indexOf(d, ev, 'a'), ['كامل'], term, 0, '2026-08-27');
  const before = run(data({ exam: { 't|0|a|كامل': 18 } }));
  expect(before.rows['كامل']).toMatchObject({ work: 4, total: null });
  const after = run(data({ exam: { 't|0|a|كامل': 18 }, closed: { 't|0|a': '2026-08-27' } }));
  expect(after.rows['كامل']).toMatchObject({ work: 40, exam: 18, total: 58 });
});

test('المجموع المكتوب ينقسم على المربعات العشرة بالضبط', () => {
  expect(spread(40)).toEqual(Array(10).fill(4));
  for (let v = 0; v <= 40; v += 0.5) expect(spread(v).reduce((a, b) => a + b, 0)).toBe(v);
});

async function open(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (x) => x.accept());
  await page.clock.setFixedTime(new Date('2026-12-27T09:00:00'));
  await page.goto(url);
  await page.evaluate(() => {
    localStorage.clear();
    const students = ['أحمد', 'باسم', 'خالد'];
    localStorage.setItem('classes', JSON.stringify({ grades: { g4: { classes: [{ id: 'a', name: 'فصل أ', students, team: {} }] } } }));
    const t = new Date('2026-12-21T10:00:00').getTime();
    localStorage.setItem('stars', JSON.stringify({ events: [{ t, k: 'a', s: 'أحمد', d: 1 }, { t: t + 1, k: 'a', s: 'أحمد', d: 1 }] }));
  });
  await page.reload();
  return errors;
}
const row = (page: Page, name: string) => page.locator('.screen .sheet tbody tr', { has: page.locator('th', { hasText: name }) });

test('سجّل الفترة ثم اكتب الاختبار: يظهر المجموع ويبقى بعد إعادة الفتح', async ({ page }) => {
  const errors = await open(page);
  await expect(page.getByRole('button', { name: 'سجّل الفترة الأولى' })).toBeDisabled();
  await page.getByRole('button', { name: 'سجّل الفترة الثانية' }).click();
  const exam = page.getByLabel('تحريري أحمد، الفترة الثانية');
  await exam.fill('25');
  await exam.press('Enter');
  await expect(exam).toHaveClass(/bad/);
  await exam.fill('17.5');
  await exam.press('Enter');
  await expect(page.getByLabel('تحريري باسم، الفترة الثانية')).toBeFocused();
  await expect(row(page, 'أحمد').locator('.tot').nth(1)).toHaveText('٥٧٫٥');
  await page.reload();
  await expect(row(page, 'أحمد').locator('.tot').nth(1)).toHaveText('٥٧٫٥');
  // درجة أسبوع باليد
  await row(page, 'خالد').locator('.cell button').first().click();
  await page.getByLabel('درجة الأسبوع بيدي').fill('30');
  await page.getByRole('button', { name: 'تم' }).click();
  await expect(row(page, 'خالد').locator('.sum').nth(2)).toHaveText('٣٠');
  expect(errors).toEqual([]);
});

test('أعطِ الكل ٤٠: ٤ في كل مربع لكل طالب، وتُسجَّل الفترة ولو لم يُرصد فيها شيء، ثم يُغيَّر طالب واحد', async ({ page }) => {
  const errors = await open(page);
  await page.getByRole('button', { name: 'أعطِ الكل درجة، الفترة الأولى' }).click();
  await page.getByRole('button', { name: 'أعطِ الكل', exact: true }).click();
  for (const n of ['أحمد', 'باسم', 'خالد']) {
    expect((await row(page, n).locator('.cell').allInnerTexts()).slice(0, 10)).toEqual(Array(10).fill('٤'));
    await expect(row(page, n).locator('.sum').first()).toHaveText('٤٠');
  }
  await page.getByLabel('تحريري أحمد، الفترة الأولى').fill('20');
  await page.getByLabel('تحريري أحمد، الفترة الأولى').press('Enter');
  await expect(row(page, 'أحمد').locator('.tot').first()).toHaveText('٦٠');
  await page.getByRole('button', { name: 'أعمال السنة باسم، الفترة الأولى' }).click();
  await page.locator('.cellbox input').fill('35');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await expect(row(page, 'باسم').locator('.sum').first()).toHaveText('٣٥');
  await expect(row(page, 'خالد').locator('.sum').first()).toHaveText('٤٠');
  await page.getByRole('button', { name: 'أعطِ الكل درجة، الفترة الأولى' }).click();
  await page.getByRole('button', { name: 'رجّع الحساب التلقائي' }).click();
  await expect(row(page, 'خالد').locator('.sum').first()).toHaveText('');
  expect(errors).toEqual([]);
});

test('زِد الجميع: يزيد أعمال السنة والاختبار حتى الحد الأعلى، ومن لا اختبار له لا يُزاد، والإلغاء يرجع كما كان', async ({ page }) => {
  const errors = await open(page);
  const cell = (n: string, k: string) => row(page, n).locator(k).first();
  const more = () => page.getByRole('button', { name: 'زِد الجميع، الفترة الأولى' }).click();
  const work = page.getByLabel('كم تزيد في أعمال السنة؟');
  const exam = page.getByLabel('كم تزيد في الاختبار؟');
  const apply = page.getByRole('button', { name: 'زِد الجميع', exact: true });
  await more();
  await expect(work).toBeDisabled();
  await expect(exam).toBeDisabled();
  await expect(apply).toBeDisabled();
  await page.getByRole('button', { name: 'إلغاء', exact: true }).click();

  await page.getByRole('button', { name: 'أعطِ الكل درجة، الفترة الأولى' }).click();
  await page.locator('.cellbox input').fill('35');
  await page.getByRole('button', { name: 'أعطِ الكل', exact: true }).click();
  await page.getByRole('button', { name: 'أعمال السنة باسم، الفترة الأولى' }).click();
  await page.locator('.cellbox input').fill('39');
  await page.getByRole('button', { name: 'احفظ' }).click();
  for (const [n, v] of [['أحمد', '15'], ['باسم', '19.5']]) {
    await page.getByLabel(`تحريري ${n}، الفترة الأولى`).fill(v);
    await page.getByLabel(`تحريري ${n}، الفترة الأولى`).press('Enter');
  }
  await more();
  await exam.fill('25');
  await expect(apply).toBeDisabled();
  await work.fill('2');
  await exam.fill('1.5');
  await apply.click();
  await expect(cell('أحمد', '.sum')).toHaveText('٣٧');
  await expect(cell('أحمد', '.tot')).toHaveText('٥٣٫٥');
  await expect(cell('باسم', '.tot')).toHaveText('٦٠');
  await expect(cell('خالد', '.sum')).toHaveText('٣٧');
  await expect(page.getByLabel('تحريري خالد، الفترة الأولى')).toHaveValue('');
  // زيادة ثانية تُضاف، ثم درجة غيّرها المعلم بيده تبقى بعد الإلغاء
  await more();
  await work.fill('١');
  await apply.click();
  await expect(cell('أحمد', '.sum')).toHaveText('٣٨');
  await page.getByRole('button', { name: 'أعمال السنة خالد، الفترة الأولى' }).click();
  await page.locator('.cellbox input').fill('30');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await page.reload();
  await more();
  await expect(page.getByText(/^زِدتَ من قبل/)).toContainText('أعمال السنة ٣، الاختبار ١٫٥');
  await page.getByRole('button', { name: 'ألغِ الزيادة السابقة' }).click();
  await expect(cell('أحمد', '.tot')).toHaveText('٥٠');
  await expect(cell('باسم', '.tot')).toHaveText('٥٨٫٥');
  await expect(cell('خالد', '.sum')).toHaveText('٣٠');
  expect(errors).toEqual([]);
});

test('الرصد اليومي: غياب بعذر وواجب ودرجة، وتظهر في التقارير', async ({ page }) => {
  const errors = await open(page);
  await page.getByRole('button', { name: 'الرصد اليومي' }).click();
  await page.getByRole('group', { name: 'حضور خالد' }).getByRole('button', { name: 'بعذر' }).click();
  await page.getByRole('button', { name: 'زد الدرجات لـباسم' }).click();
  await page.getByRole('button', { name: 'أضف واجبًا' }).click();
  await expect(page.getByRole('button', { name: 'واجب خالد: معفى' })).toBeVisible();
  await page.getByRole('button', { name: 'واجب باسم: حلّه' }).click();
  await page.getByRole('button', { name: 'واجب باسم: ناقص' }).click();
  await page.getByRole('button', { name: 'التقارير' }).click();
  const r = page.locator('.rep tbody tr');
  await expect(r.nth(2).locator('td').nth(2)).toHaveText('١');
  await expect(r.nth(1).locator('td').nth(3)).toHaveText('١');
  await expect(r.nth(1).locator('td').nth(5)).toHaveText('٠ من ١');
  await page.getByRole('button', { name: 'الرصد اليومي' }).click();
  await page.getByRole('group', { name: 'حضور خالد' }).getByRole('button', { name: 'حاضر' }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stars')!).events.filter((e: { d: number }) => e.d === 0).length)).toBe(0);
  expect(errors).toEqual([]);
});

test('الطباعة: السجل كامل بورقة لكل فصل ومعه الغلاف، ولا رقم غربي', async ({ page }) => {
  await open(page);
  await page.evaluate(() => (window.print = () => {}));
  await page.getByRole('button', { name: 'اطبع السجل كاملًا' }).click();
  await expect(page.locator('.print .paper')).toHaveCount(2);
  await page.emulateMedia({ media: 'print' });
  // فترة لم تُسجَّل: لا مجموع ناقص على الورق
  await expect(page.locator('.print .sheet .live', { hasText: /\S/ })).toHaveCount(0);
  expect(await page.locator('.print').innerText()).not.toMatch(/[0-9]/);
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(2);
});

test('المشاركة بالدرجات: من عدد الأدوار، ومن لم يأتِ دوره لا ينقص، والأسبوع القديم بالنجوم كما كان', () => {
  const e = (s: string, i: number, p: number, w?: 'turn' | 'group'): StarEvent => ({ t: at('2026-08-24', i), k: 'a', s, d: 1, p, ...(w ? { w } : {}) });
  const old = stars('قديم', '2026-08-17', 1);
  const ix = indexOf(data(), [...old, e('أ', 1, 1, 'turn'), e('أ', 2, 0, 'turn'), e('ب', 1, 0.5, 'turn'), e('ب', 2, 1, 'group'), e('ب', 3, 1), e('ج', 1, 0, 'turn')], 'a');
  const part = (s: string, w = '2026-08-23') => weekMark(data(), ix, s, w, 4).part.part;
  expect([part('أ'), part('ب'), part('ج'), part('د')]).toEqual([0.5, 1, 0, null]);
  expect(weekMark(data(), ix, 'د', '2026-08-23', 4).raw).toBe(4);
  expect(part('قديم', '2026-08-16')).toBe(0.5);
});

test('شهادات نجم الأسبوع: رقم الأسبوع بالكلمات دون الإجازات، واسم الطالب وفصله', async ({ page }) => {
  expect([1, 11, 15, 20, 21].map(ordinal)).toEqual(['الأول', 'الحادي عشر', 'الخامس عشر', 'العشرون', 'الحادي والعشرون']);
  expect(schoolWeek(data(), '2026-09-06')).toBe(3);
  expect(schoolWeek(data({ off: { '2026-08-30': 1 } }), '2026-09-06')).toBe(2);
  expect([schoolWeek(data(), '2026-08-23'), schoolWeek(data(), '2026-12-20'), schoolWeek(data(), '2027-02-07')]).toEqual([1, 18, 18]);
  // تصحيح أسبوع واحد يكمل ما بعده، ولا يغيّر ما قبله
  const fixed = data({ certNo: { '2026-10-15': 6 } });
  expect(['2026-10-08', '2026-10-15', '2026-10-22', '2026-11-05'].map((x) => certWeek(fixed, x))).toEqual([8, 6, 7, 9]);

  const open = async (now: string) => {
    await page.clock.setFixedTime(new Date(`${now}T10:00:00`));
    await page.goto('about:blank');
    await page.goto(url + '#cert');
  };
  await page.goto(url);
  await page.evaluate(([term, t1, t2]) => {
    localStorage.clear();
    const cls = (id: string, name: string, s: string) => ({ classes: [{ id, name, students: [s, 'باسم'], team: {} }] });
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: cls('b', 'فصل ب', 'سعد'), g4: cls('a', 'فصل أ', 'أحمد <b>') } }));
    localStorage.setItem('stars', JSON.stringify({ events: ['a', 'b'].flatMap((k) => [t1, t2].map((t) => ({ t, k, s: k === 'a' ? 'أحمد <b>' : 'سعد', d: 1, p: 1 }))) }));
    localStorage.setItem('record', JSON.stringify({ v: 1, terms: [term], cur: 't' }));
  }, [term, at('2026-10-05'), at('2026-10-12')] as const);

  const week = page.locator('.fit .cert svg');
  // الأسبوع يتبع التاريخ: الثلاثاء، ثم الخميس (الأسبوع نفسه وقد اكتمل)، ثم الأحد التالي بلا درجات بعد
  await open('2026-10-06');
  await page.getByRole('button', { name: 'الرابع الابتدائي (أ)' }).click();
  await expect(week).toHaveAttribute('aria-label', 'شهادة نجم الأسبوع السابع: أحمد <b>، رابع أ');
  await expect(week.locator('.cname')).toHaveText('أحمد <b>');
  await open('2026-10-15');
  await page.getByRole('button', { name: 'الرابع الابتدائي (أ)' }).click();
  await expect(week).toHaveAttribute('aria-label', /الأسبوع الثامن/);
  await open('2026-10-18');
  await expect(page.locator('.fit .cert')).toHaveCount(0);
  await page.getByRole('button', { name: 'اعرض الأسبوع الذي قبله' }).click();
  await expect(week).toHaveAttribute('aria-label', /الأسبوع الثامن: سعد، ثاني ب/);

  // المعلم يحدد من تُطبع شهادته: يضيف ويحذف، ثم يعود إلى نجوم الأسبوع
  const who = page.getByLabel('الطلاب الذين تُطبع شهاداتهم');
  const all = page.getByRole('button', { name: /^اطبع كل الفصول/ });
  await expect(who.getByRole('checkbox', { name: 'سعد' })).toBeChecked();
  await expect(all).toHaveText('اطبع كل الفصول (٢)');
  await who.getByRole('checkbox', { name: 'باسم' }).check();
  await who.getByRole('checkbox', { name: 'سعد' }).uncheck();
  await expect(week).toHaveAttribute('aria-label', /: باسم، ثاني ب/);
  await page.evaluate(() => (window.print = () => {}));
  await all.click();
  await expect(page.locator('.print .cname')).toHaveText(['باسم', 'أحمد <b>']);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await who.getByRole('button', { name: 'لا أحد' }).click();
  await expect(page.getByRole('button', { name: /^اطبع هذا الفصل/ })).toBeDisabled();
  await who.getByRole('button', { name: 'كل الفصل' }).click();
  await expect(page.locator('.fit .cert')).toHaveCount(2);
  await who.getByRole('button', { name: 'نجوم الأسبوع' }).click();
  await expect(week).toHaveAttribute('aria-label', /: سعد، ثاني ب/);

  // فصل وحيد اسمه اسم الصف: لا يتكرر «ثاني ثاني»، ومع فصل آخر يبقى الاسم للتمييز
  const rename = async (names: string[]) => {
    await page.evaluate((names) => {
      const f = JSON.parse(localStorage.getItem('classes')!);
      const one = f.grades.g2.classes[0];
      f.grades.g2.classes = names.map((name, i) => ({ ...one, id: i ? 'z' + i : one.id, name }));
      localStorage.setItem('classes', JSON.stringify(f));
    }, names);
    await open('2026-10-15');
  };
  await rename(['ثاني']);
  await expect(week).toHaveAttribute('aria-label', /: سعد، ثاني$/);
  await expect(page.getByRole('button', { name: 'الثاني الابتدائي', exact: true })).toBeVisible();
  await rename(['ثاني أ']);
  await expect(week).toHaveAttribute('aria-label', /: سعد، ثاني أ$/);
  await rename(['ثاني', 'أول']);
  await expect(week).toHaveAttribute('aria-label', /: سعد، ثاني ثاني$/);
  await rename(['فصل ب']);

  // لكل صف شكله، ويبقى بعد الإغلاق
  await page.getByRole('button', { name: 'غيّر الشكل' }).click();
  // لا كتابة بلون متدرّج في أي شكل: بعض الطابعات تقصّ حروفها
  expect(await page.locator('.shapes svg text').count()).toBeGreaterThan(50);
  await expect(page.locator('.shapes svg text[fill^="url"], .fit .cert svg text[fill^="url"]')).toHaveCount(0);
  const shapes = page.getByLabel('أشكال الشهادة').getByRole('button');
  await expect(shapes).toHaveCount(16);
  for (const b of await shapes.all()) await expect(b.locator('.cert > *').first()).toBeVisible();
  expect(await page.getByLabel('أشكال الشهادة').innerText()).not.toMatch(/[0-9]/);
  await expect(shapes.and(page.locator('[aria-pressed=true]'))).toHaveText(/التاج والنجمة$/);
  await shapes.filter({ hasText: 'أصدقاء الرياضيات' }).click();
  await open('2026-10-13');
  await page.getByRole('button', { name: 'غيّر الشكل' }).click();
  await expect(shapes.and(page.locator('[aria-pressed=true]'))).toHaveText(/أصدقاء الرياضيات$/);
  await page.getByRole('button', { name: 'الرابع الابتدائي (أ)' }).click();
  await expect(shapes.and(page.locator('[aria-pressed=true]'))).toHaveText(/الوثيقة الملكية$/);

  await page.getByLabel('رقم الأسبوع').fill('١٥');
  await page.getByLabel('رقم الأسبوع').press('Enter');
  await expect(week).toHaveAttribute('aria-label', /الأسبوع الخامس عشر/);
});

test('ملف كشف جاهز: يرتبط بالفصول من الأسماء، ودرجاته هي المعتمدة، والفصل الدراسي الثاني يفتح يوم يبدأ', async ({ page }) => {
  const cls = (id: string, name: string, students: string[]) => ({ id, name, students, team: {} });
  const file = {
    kind: 'math-lessons-stars', sheet: true, stars: { events: [] },
    classes: { grades: { g4: { classes: [cls('x', 'فصل أ', ['أنور إياس', 'عبدالله علي', 'غريب'])] } } },
    record: {
      v: 1, cur: 't1',
      terms: [{ ...term, id: 't1' }, { id: 't2', name: 'الفصل الدراسي الثاني', year: '', p: [{ from: '2027-01-17', to: '2027-04-01' }, { from: '2027-04-04', to: '2027-07-01' }] }],
      flat: { 't1|0|x|أنور إياس': 40, 't1|0|x|عبدالله علي': 40 }, exam: { 't1|0|x|أنور إياس': 12, 't1|0|x|عبدالله علي': 17 }, closed: { 't1|0|x': '2026-10-29' }, off: { '2026-11-22': 1 },
    },
  };
  await page.clock.setFixedTime(new Date('2026-12-27T10:00:00'));
  await page.goto(url);
  await page.evaluate((c) => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g4: { classes: [c] } } }));
    localStorage.setItem('record', JSON.stringify({ v: 1, exam: { 't1|0|mine|انور اياس': 3 } }));
  }, cls('mine', 'فصل أ', ['انور اياس', 'عبد الله علي']));
  await page.goto('about:blank');
  await page.goto(url);
  await page.getByRole('button', { name: 'الإعدادات' }).click();
  await page.getByLabel('استرجع نسخة').setInputFiles({ name: 'k.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await expect(page.getByRole('alert')).toContainText('لم أجدها في فصولك: غريب.');
  const rec = await page.evaluate(() => JSON.parse(localStorage.getItem('record')!));
  expect(rec.exam).toEqual({ 't1|0|mine|انور اياس': 12, 't1|0|mine|عبد الله علي': 17 });
  expect([rec.closed, rec.cur, rec.terms.length]).toEqual([{ 't1|0|mine': '2026-10-29' }, 't1', 2]);
  await page.getByRole('button', { name: 'الكشف', exact: true }).click();
  await expect(page.getByLabel('تحريري انور اياس، الفترة الأولى')).toHaveValue('١٢');
  await expect(page.locator('.fit')).toContainText('٥٢');
  await page.clock.setFixedTime(new Date('2027-01-17T10:00:00'));
  await page.goto('about:blank');
  await page.goto(url);
  await expect(page.locator('.fit')).toContainText('الفصل الدراسي الثاني');
  await expect(page.getByLabel('تحريري انور اياس، الفترة الأولى')).toHaveValue('');
});

test('الكشف المشفّر في الموقع: لا تفتحه إلا معرّفات فصول صاحبه، ومن سواه لا يتغير كشفه', async ({ page }) => {
  const box = await seal('درجات', [['aaa', 'bbb', 'ccc'], ['aaa', 'bbb', 'ccd']], 1000);
  expect(await unseal(box, ['zzz', 'ccc', 'aaa', 'bbb'])).toBe('درجات');
  expect(await unseal(box, ['aaa', 'bbb', 'zzz', 'yyy'])).toBeNull();
  expect(await unseal(box, ['aaa', 'bbb'])).toBeNull();
  expect(JSON.stringify(box)).not.toContain('aaa');
  await page.goto(url);
  await page.evaluate(() => {
    localStorage.clear();
    const cls = (id: string) => ({ id, name: 'فصل ' + id, students: ['سعد', 'باسم'], team: {} });
    localStorage.setItem('classes', JSON.stringify({ grades: { g4: { classes: [cls('a'), cls('b'), cls('c')] } } }));
  });
  await page.reload();
  await page.waitForTimeout(1500);
  await expect(page.getByText('أُضيفت درجات الفصل الأول')).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('record') ?? '{}').exam ?? {}))).toEqual([]);
});

test('الشهادة النهائية: أربعة مستويات من مجموع الفترتين، والمعلم يغيّر المستوى ويختار من تُطبع له', async ({ page }) => {
  expect([120, 115, 114.5, 110, 109, 105, 104, 50].map((n) => levelOf(n))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  // العبارات مدح فقط، لا درجة فيها، ولا تتكرر بين المستويات
  const words = ([0, 1, 2, 3] as const).flatMap((l) => [0, 1, 2].map((i) => finalWords(l, i).join(' ')));
  expect(new Set(words).size).toBe(12);
  expect(words.join(' ')).not.toMatch(/درج|مسائل|مسألة|دروس|[٠-٩]/);
  const names = ['أنور', 'بدر', 'تامر', 'ثامر', 'جابر'];
  const marks = [[60, 60], [55, 55], [53, 53], [50, 50]];
  const exam: Record<string, number> = { 't|0|a|جابر': 18 };
  const flat: Record<string, number> = { 't|0|a|جابر': 40, 't|1|a|جابر': 40 };
  marks.forEach((m, i) => m.forEach((v, p) => { exam[`t|${p}|a|${names[i]}`] = v - 40; flat[`t|${p}|a|${names[i]}`] = 40; }));
  const d = data({ exam, flat, closed: { 't|0|a': '2026-10-29', 't|1|a': '2026-12-20' } });
  await page.goto(url);
  await page.evaluate(([d, names]) => {
    localStorage.clear();
    localStorage.setItem('record', JSON.stringify(d));
    localStorage.setItem('classes', JSON.stringify({ version: 2, grades: { g4: { name: 'الصف الرابع', classes: [{ id: 'a', name: 'أ', students: names }] } } }));
  }, [d, names] as const);
  const open = async () => {
    await page.reload();
    await page.getByRole('button', { name: 'التقارير' }).click();
    await page.getByRole('button', { name: 'الشهادات النهائية' }).click();
  };
  await open();
  const certs = page.locator('.fit .cert svg');
  const labels = () => certs.evaluateAll((l) => l.map((x) => x.getAttribute('aria-label')));
  await expect(certs).toHaveCount(4);
  expect(await labels()).toEqual(['شهادة تفوّق: أنور، رابع أ', 'شهادة تميّز: بدر، رابع أ', 'شهادة تألّق: تامر، رابع أ', 'شهادة اجتهاد: ثامر، رابع أ']);
  await expect(page.locator('.fit .cert svg text[fill^="url"]')).toHaveCount(0);
  // الميداليات من أربع للتفوّق إلى واحدة للاجتهاد
  expect(await certs.evaluateAll((l) => l.map((x) => x.querySelectorAll('.medal').length))).toEqual([4, 3, 2, 1]);
  await expect(page.getByText(/^بلا شهادة/)).toContainText('جابر');
  // لا كتابة تخرج عن الورقة، ولا رقم غربي
  expect(await page.locator('.fit').innerText()).not.toMatch(/[0-9]/);

  // الدرجة لا تُكتب في الشهادة
  expect(await certs.allTextContents().then((t) => t.join(' '))).not.toMatch(/١٢٠|١١٠|١٠٦|١٠٠/);
  await page.getByLabel('مستوى ثامر').selectOption({ label: 'تألّق' });
  await page.getByRole('checkbox', { name: 'أنور' }).uncheck();
  expect(await labels()).toEqual(['شهادة تميّز: بدر، رابع أ', 'شهادة تألّق: تامر، رابع أ', 'شهادة تألّق: ثامر، رابع أ']);
  await page.evaluate(() => (window.print = () => {}));
  await page.getByRole('button', { name: 'اطبع كل الفصول (٣)' }).click();
  await expect(page.locator('.print .cname')).toHaveText(['بدر', 'تامر', 'ثامر']);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  // شكل لمستوى واحد أو لكل المستويات، من كل الأشكال، والكلام والميداليات تبقى للمستوى
  await page.getByRole('button', { name: 'غيّر الشكل' }).click();
  const looks = page.getByLabel('أشكال الشهادة النهائية');
  const pick = (name: RegExp) => looks.getByRole('button', { name }).click();
  await expect(looks.locator('.cert')).toHaveCount(19);
  await expect(looks.locator('svg text[fill^="url"]')).toHaveCount(0);
  // بلا بقايا نجم الأسبوع، وميداليات في كل شكل
  expect((await looks.locator('svg').allTextContents()).join(' ')).not.toContain('نجم الأسبوع');
  expect(await looks.locator('svg').evaluateAll((l) => l.map((x) => x.querySelectorAll('.medal').length))).toEqual(Array(19).fill(4));
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('record')!).finals.look);
  await looks.getByRole('button', { name: 'تميّز', exact: true }).click();
  await pick(/القوس الأندلسي$/);
  expect(await saved()).toEqual({ 'g4|1': 'arch' });
  await expect(certs.first()).toContainText('شهادة تميز');
  expect(await certs.first().evaluate((x) => x.querySelectorAll('.medal').length)).toBe(3);
  await looks.getByRole('button', { name: 'كل المستويات' }).click();
  await pick(/الكأس$/);
  expect(await saved()).toEqual({ 'g4|1': 'lv0', 'g4|2': 'lv0', 'g4|3': 'lv0' });
  await looks.getByRole('button', { name: 'أرجع الأشكال الأصلية' }).click();
  expect(await saved()).toEqual({});
  // المستوى المختار يبقى، والعودة إلى مستوى الدرجة تمسحه
  await open();
  await expect(page.getByLabel('مستوى ثامر')).toHaveValue('2');
  await page.getByLabel('مستوى ثامر').selectOption({ label: 'اجتهاد' });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('record')!).finals.level)).toEqual({});
});

test('نجم الأسبوع داخل الكشف: أفضل الطلاب يظهرون واحدًا واحدًا بلا درجات، والفصول تُعدَّل من الإعدادات', async ({ page }) => {
  const errors = await open(page);
  // الأحد ٢٧ ديسمبر: أسبوعه من الخميس ٢٤
  await page.evaluate((t) => {
    const k = JSON.parse(localStorage.getItem('classes')!).grades.g4.classes[0].id;
    const e = (i: number, s: string, d: number) => ({ t: t + i, k, s, d, ...(d > 0 ? { p: 1 } : {}) });
    localStorage.setItem('stars', JSON.stringify({ events: [e(1, 'خالد', 1), e(2, 'خالد', 1), e(3, 'باسم', 1), e(4, 'باسم', 1), e(5, 'أحمد', 1), e(6, 'أحمد', -1), e(7, 'أحمد', -1), e(8, 'أحمد', -1)] }));
  }, at('2026-12-27') - 3600_000);
  await page.goto(url + '#week');
  await page.reload();
  // الأعمدة مخفية حتى يضغط المعلم، ولا درجة ولا قائمة طلاب في الصفحة
  const pod = page.locator('.podium');
  await expect(pod.locator('.pstep')).toHaveCount(2);
  await expect(pod.locator('.pwho.hidden')).toHaveCount(2);
  await expect(page.locator('main')).not.toContainText('خالد');
  await pod.getByRole('button', { name: 'ابدأ من المركز الأخير' }).click();
  await expect(pod.locator('.pwho.hidden')).toHaveCount(1);
  await pod.getByRole('button', { name: 'أظهر التالي' }).click();
  await expect(pod.locator('.pwho.hidden')).toHaveCount(0);
  await expect(pod.locator('.pstep.p1')).toHaveCount(2); // متعادلان على المركز الأول
  await expect(pod).not.toContainText('أحمد'); // ثلاثة إكسات
  expect((await pod.locator('.pwho').allInnerTexts()).sort()).toEqual(['باسم', 'خالد']);
  for (const x of ['المجموع', 'العجلة', 'سجل']) await expect(page.locator('main')).not.toContainText(x);
  expect(await page.locator('body').innerText()).not.toMatch(/[0-9]/);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.week.png' });
  // الفصول من الإعدادات، وإغلاقها يرجع إلى الكشف
  await page.getByRole('button', { name: 'الإعدادات' }).click();
  await page.getByRole('button', { name: 'تعديل الفصول' }).click();
  const names = page.frameLocator('.board');
  await expect(names.locator('textarea')).toHaveValue(/خالد/);
  await names.locator('.modal .btn.primary').last().click();
  await expect(page.locator('.board')).toHaveCount(0);
  await page.getByRole('button', { name: 'نجم الأسبوع', exact: true }).click();
  await page.getByRole('button', { name: 'شهاداتهم' }).click();
  await expect(page.getByRole('button', { name: 'شهادات نجم الأسبوع' })).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 375, height: 700 });
  await page.getByRole('button', { name: 'نجم الأسبوع', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(errors).toEqual([]);
});

test('فصل دراسي مكرر يصير واحدًا ولا تضيع درجة، وإن اختلفت الدرجتان بقي الاثنان', () => {
  const t = (id: string, from: string): Term => ({ id, name: 'الفصل الدراسي الثاني', year: '١٤٤٨هـ', p: [{ from, to: '2027-04-01' }, { from: '2027-04-04', to: '2027-07-01' }] });
  const d = data({ terms: [term, t('mkabc', '2027-01-10'), t('t2', '2027-01-17')], cur: 'mkabc', exam: { 't|0|a|باسم': 17, 'mkabc|0|a|باسم': 12, 't2|0|a|خالد': 15 }, flat: { 'mkabc|0|a|باسم': 38 }, closed: { 'mkabc|0|a': '2027-03-01' } });
  const one = oneOfEach(d);
  expect(one.terms.map((x) => x.id)).toEqual(['t', 't2']);
  expect(one.terms[1].p[0].from).toBe('2027-01-17');
  expect(one.cur).toBe('t2');
  expect(one.exam).toEqual({ 't|0|a|باسم': 17, 't2|0|a|باسم': 12, 't2|0|a|خالد': 15 });
  expect(one.flat).toEqual({ 't2|0|a|باسم': 38 });
  expect(one.closed).toEqual({ 't2|0|a': '2027-03-01' });
  const two = data({ ...d, exam: { 'mkabc|0|a|باسم': 12, 't2|0|a|باسم': 15 } });
  expect(oneOfEach(two)).toEqual(two);
});

test('المهام: ورقة عمل ومطوية بدرجتها، وتُرصد بعد أيام، وتدخل في درجة أسبوعها', async ({ page }) => {
  const errors = await open(page);
  await page.getByRole('button', { name: 'المهام', exact: true }).click();
  await page.getByLabel('موضوع المهمة').fill('الكسور');
  await page.getByLabel('من كم درجة').fill('10');
  await page.getByRole('button', { name: 'أعطها للفصل' }).click();
  const box = (s: string) => page.getByLabel(`ورقة عمل: الكسور ${s}`, { exact: true });
  await box('باسم').fill('٧');
  await box('باسم').press('Enter');
  await box('خالد').fill('11');
  await box('خالد').blur();
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('record')!).items.filter((i: { kind: string }) => i.kind === 'task').map((i: { title: string; out: number; m: object }) => [i.title, i.out, i.m]));
  expect(await saved()).toEqual([['ورقة عمل: الكسور', 10, { باسم: 7 }]]); // ١١ من ١٠ لا تُحفظ
  await page.getByRole('button', { name: 'الدرجة كاملة لمن لم تُكتب درجته' }).click();
  await expect(box('باسم')).toHaveValue('٧');
  await expect(box('أحمد')).toHaveValue('١٠');
  await page.getByRole('button', { name: 'أعطِ مهمة جديدة' }).click();
  await page.getByRole('button', { name: 'مطوية' }).click();
  await page.getByLabel('من كم درجة').fill('5');
  await page.getByRole('button', { name: 'أعطها للفصل' }).click();
  await expect(page.locator('.tasks .b:not(.main)')).toHaveCount(2);
  await expect(page.getByLabel('مطوية باسم', { exact: true })).toHaveValue('');
  // المهمة نفسها تظهر في الرصد اليومي
  await page.getByRole('button', { name: 'الرصد اليومي' }).click();
  await expect(box('باسم')).toHaveValue('٧');
  await expect(page.getByRole('button', { name: 'ملء الشاشة' })).toBeVisible();
  expect(await page.locator('body').innerText()).not.toMatch(/[0-9]/);
  expect(errors).toEqual([]);
});

test('رابط صفحة نجم الأسبوع القديم ينتقل إلى الكشف', async ({ page }) => {
  await open(page);
  await page.goto(url.replace('record.html', 'stars.html'));
  await expect(page).toHaveURL(/record\.html#week$/);
  await expect(page.getByLabel('الأسبوع', { exact: true })).toBeVisible();
});

test('الفصلان الدراسيان لا يختلطان: الكشف ينتقل للثاني وحده، ولكل فصل أسابيعه ودروسه', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date('2027-01-26T09:00:00'));
  const t2: Term = { id: 't2', name: 'الثاني', year: '', p: [{ from: '2027-01-17', to: '2027-04-01' }, { from: '2027-04-04', to: '2027-07-01' }] };
  const d = data({ terms: [term, t2], exam: { 't|0|a|باسم': 17 }, flat: { 't|0|a|باسم': 40 }, closed: { 't|0|a': '2026-10-29' } });
  const ev = ['2026-12-28', '2027-01-05', '2027-01-19', '2027-01-25'].map((x) => ({ t: at(x), k: 'a', s: 'باسم', d: 1, p: 1 }));
  await page.goto(url);
  await page.evaluate(([d, ev]) => {
    localStorage.clear();
    localStorage.setItem('record', JSON.stringify(d));
    localStorage.setItem('stars', JSON.stringify({ events: ev }));
    localStorage.setItem('classes', JSON.stringify({ version: 2, grades: { g4: { name: 'الصف الرابع', classes: [{ id: 'a', name: 'أ', students: ['باسم', 'خالد'] }] } } }));
  }, [d, ev] as const);
  await page.reload();
  const terms = page.getByRole('group', { name: 'الفصل الدراسي' });
  await expect(terms.getByRole('button', { name: 'الثاني' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'نجم الأسبوع', exact: true }).click();
  const opts = () => page.getByLabel('الأسبوع', { exact: true }).locator('option').allTextContents();
  expect(await opts()).toHaveLength(2);
  // الفصل الأول: أسابيعه ودرجاته كما هي، بلا تسجيل في أسبوع مضى
  await terms.getByRole('button', { name: 'الأول' }).click();
  expect(await opts()).toHaveLength(2);
  expect((await opts()).join()).not.toContain('هذا الأسبوع');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('record')!).exam)).toEqual({ 't|0|a|باسم': 17 });
  await page.reload();
  await expect(terms.getByRole('button', { name: 'الثاني' })).toHaveAttribute('aria-pressed', 'true'); // كل فتح على الفصل الحالي، بلا تحويل
  // قائمة الدروس: تفتح على الفصل الحالي وحدها ما دام له دروس
  const index = url.replace('record.html', 'index.html');
  await page.goto(index + '#g4');
  const sec = page.locator('section#g4');
  await expect(sec.locator('.terms a[aria-current]')).toHaveText('الفصل الدراسي الثاني');
  await expect(sec.locator('a.lesson:visible').first()).toContainText('٧-٠');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.index.png' });
  await sec.getByRole('link', { name: 'الفصل الدراسي الأول' }).click();
  await expect(sec.locator('a.lesson:visible').first()).toContainText('١-١');
  await page.evaluate(() => { location.hash = '#g2'; });
  const g2 = page.locator('section#g2');
  await expect(g2.locator('.terms a[aria-current]')).toHaveText('الفصل الدراسي الثاني');
  await expect(g2.locator('a.lesson:visible').first()).toContainText('٧-٠');
  await expect(g2.locator('a.lesson:visible', { hasText: '٦-' })).toHaveCount(0);
  await g2.getByRole('link', { name: 'الفصل الدراسي الأول' }).click();
  await expect(g2.locator('a.lesson:visible').first()).toContainText('١-١');
  expect(errors).toEqual([]);
});

test('المهارات الحياتية: كشف منفصل من ٤٠ و٦٠، ودرس المهارات يكتب فيه لا في الرياضيات', async ({ page }) => {
  const errors = await open(page);
  // درجة من درس المهارات
  await page.goto(url.replace('record.html', 'g4-life-1-home-pharmacy.html'));
  await page.evaluate(() => {
    const r = JSON.parse(localStorage.getItem('classes')!);
    r.grades.g4.last = 'a';
    localStorage.setItem('classes', JSON.stringify(r));
  });
  await page.reload();
  await page.locator('.v2dots').click();
  await page.getByRole('menuitem', { name: 'نجم الأسبوع', exact: true }).click();
  await page.locator('.sbox').getByRole('button', { name: 'هذا الأسبوع' }).click();
  await page.locator('.sbox [aria-label="درجة لـخالد"]').click();
  const keys = await page.evaluate(() => JSON.parse(localStorage.getItem('stars')!).events.map((e: { k: string; s: string }) => `${e.k} ${e.s}`));
  expect(keys).toEqual(['a أحمد', 'a أحمد', 'a~life خالد']);

  await page.goto(url);
  const subject = page.getByRole('group', { name: 'المادة' });
  await page.getByRole('button', { name: 'نجم الأسبوع', exact: true }).click();
  await subject.getByRole('button', { name: 'المهارات الحياتية' }).click();
  // لا نجم أسبوع ولا شهادات هنا، والكشف يظهر مباشرة
  await expect(page.getByRole('button', { name: 'نجم الأسبوع', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'أعطِ الكل درجة، الفترة الثانية' }).click();
  await page.getByRole('button', { name: 'أعطِ الكل', exact: true }).click();
  const exam = page.getByLabel('تحريري أحمد، الفترة الثانية');
  await exam.fill('61');
  await exam.press('Enter');
  await expect(exam).toHaveClass(/bad/);
  await exam.fill('55');
  await exam.press('Enter');
  await expect(row(page, 'أحمد').locator('.tot').nth(1)).toHaveText('٩٥');
  await page.getByRole('button', { name: /زِد الجميع/ }).last().click();
  await page.getByLabel('كم تزيد في الاختبار؟').fill('10');
  await page.locator('.cellbox').getByRole('button', { name: 'زِد الجميع' }).click();
  await expect(exam).toHaveValue('٦٠');
  await expect(row(page, 'أحمد').locator('.tot').nth(1)).toHaveText('١٠٠');
  await page.getByRole('button', { name: 'التقارير' }).click();
  await expect(page.getByRole('button', { name: 'الشهادات النهائية' })).toHaveCount(0);
  await expect(page.locator('.screen .rep').first()).toContainText('١٠٠');
  // السجل كاملًا: كشف المهارات بلا غلاف
  await page.evaluate(() => { window.print = () => {}; });
  await page.getByRole('button', { name: 'الكشف', exact: true }).click();
  await page.getByRole('button', { name: 'اطبع السجل كاملًا' }).click();
  await expect(page.locator('.print .paper')).toHaveCount(1);
  await expect(page.locator('.print .cover')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  // الرياضيات لم تتغير
  await subject.getByRole('button', { name: 'الرياضيات' }).click();
  await page.getByRole('button', { name: 'الكشف', exact: true }).click();
  await expect(page.getByLabel('تحريري أحمد، الفترة الثانية')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'سجّل الفترة الثانية' })).toBeEnabled();
  expect(errors).toEqual([]);
});

test('نسخة احتياطية من جهاز آخر: درجات المهارات تنتقل إلى الفصل نفسه ولو اختلف معرّفه', async ({ page }) => {
  await open(page);
  const text = await page.evaluate(() => {
    const names = ['أحمد', 'باسم', 'خالد'];
    return JSON.stringify({
      kind: 'math-lessons-stars', at: 1,
      classes: { grades: { g4: { classes: [{ id: 'old', name: 'أ', students: names, team: {} }] } } },
      stars: { events: [{ t: 5, k: 'old~life', s: 'باسم', d: 1, p: 1 }] },
      record: { ...JSON.parse(localStorage.getItem('record') ?? '{"v":1}'), exam: { 't1|0|old~life|باسم': 50 } },
    });
  });
  await page.getByRole('button', { name: 'الإعدادات' }).click();
  await page.locator('input[type=file][accept*=json]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('stars')!).events.some((e: { k: string }) => e.k === 'a~life')).catch(() => false)).toBe(true); // الصفحة تُفتح من جديد بعد الاسترجاع
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('record')!).exam['t1|0|a~life|باسم']).catch(() => 0)).toBe(50);
});

test('حساب الفترة: المهام ٢٠ والمشاركة بمستواه من ١٠ والواجبات ٥ والحضور ٥، أولًا بأول', () => {
  const t2: Term = { id: 't2', name: 'الثاني', year: '', p: [{ from: '2027-01-17', to: '2027-04-01' }, { from: '2027-04-04', to: '2027-07-01' }] };
  const item = (kind: 'hw' | 'task', day: string, out: number, m: Record<string, number>) => ({ id: day + kind, k: 'a', day, kind, title: '', out, m });
  const turn = (s: string, day: string, p: number, i = 0): StarEvent => ({ t: at(day, i), k: 'a', s, d: 1, p, w: 'turn' });
  const names = ['متوسط', 'قليل', 'هادئ'];
  const ev = [
    ...[1, 1, 1, 1, 1, 0, 0, 0].map((p, i) => turn('متوسط', '2027-01-18', p, i)), // ٥ من ٨
    { t: at('2027-01-19'), k: 'a', s: 'متوسط', d: 0 as const }, // غياب بلا عذر
    { t: at('2027-01-20'), k: 'a', s: 'متوسط', d: -1 as const },
    turn('قليل', '2027-01-25', 0.5),
  ];
  const run = (items: RecordData['items'], grade?: string, over: Partial<RecordData> = {}) => {
    const d = data({ terms: [t2], items, ...over });
    return period(d, indexOf(d, ev, 'a'), names, t2, 0, '2027-01-27', grade);
  };
  const p = run([item('task', '2027-01-18', 5, { متوسط: 4, قليل: 5 }), item('task', '2027-01-25', 5, { متوسط: 3 }), item('hw', '2027-01-20', 1, { متوسط: 0 }), item('hw', '2027-01-25', 1, {})]);
  expect(p.shares!.reduce((a, x) => a + x[1], 0)).toBe(40);
  expect(p.rows['متوسط'].level!.parts).toEqual([14, 6.5, 2.5, 4]);
  expect(p.rows['متوسط'].work).toBe(27);
  expect(p.rows['متوسط'].flat!.reduce((a, b) => a + b, 0)).toBe(27); // المربعات العشرة في الورقة
  expect(p.rows['قليل'].level!.parts).toEqual([20, 5, 5, 5]);
  // لم يأخذ فرصة ولا مهمة: لا يُحسب عليه
  expect(p.rows['هادئ'].level!.parts).toEqual([null, null, 5, 5]);
  expect(p.rows['هادئ'].work).toBe(40);
  // الثاني بلا واجبات
  const g2 = run([item('task', '2027-01-18', 10, { متوسط: 8 })], 'g2');
  expect(g2.shares!.map((x) => x[1])).toEqual([25, 10, 5]);
  expect(g2.rows['متوسط'].level!.parts).toEqual([20, 6.5, 4]);
  // بعذر لا ينقص، وما بعد التسجيل لا يدخل
  const shut = run([item('task', '2027-01-25', 5, { متوسط: 0 })], 'g4', { closed: { 't2|0|a': '2027-01-20' }, exc: { 'a|متوسط|2027-01-19': 1 } });
  expect(shut.rows['متوسط'].level!.parts).toEqual([null, 6.5, null, 4.5]);
});

test('إكس بسببه من الرصد اليومي، وتقرير الطالب يكتب كل شيء بتاريخه', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.clock.setFixedTime(new Date('2027-01-25T09:00:00'));
  await page.goto(url);
  await page.evaluate(() => {
    const at = (d: string) => new Date(`${d}T10:00:00`).getTime();
    localStorage.setItem('classes', JSON.stringify({ grades: { g4: { classes: [{ id: 'k1', name: 'أ', students: ['بدر', 'تامر'], team: {} }] } } }));
    localStorage.setItem('stars', JSON.stringify({ events: [{ t: at('2027-01-18'), k: 'k1', s: 'بدر', d: 1, p: 1, w: 'turn' }, { t: at('2027-01-19'), k: 'k1', s: 'بدر', d: -1 }, { t: at('2027-01-20'), k: 'k1', s: 'بدر', d: 0 }] }));
    localStorage.setItem('record', JSON.stringify({ v: 1, cur: 't2', saved: at('2027-01-25'), terms: [{ id: 't2', name: 'الفصل الدراسي الثاني', year: '١٤٤٨هـ', p: [{ from: '2027-01-17', to: '2027-04-01' }, { from: '2027-04-04', to: '2027-07-01' }] }], items: [{ id: 'h', k: 'k1', day: '2027-01-21', kind: 'hw', title: 'ص ٣٠', out: 1, m: { بدر: 0 } }, { id: 't', k: 'k1', day: '2027-01-21', kind: 'task', title: 'مطوية', out: 5, m: { بدر: 4 } }] }));
  });
  await page.reload();
  await page.getByRole('button', { name: 'الرصد اليومي' }).click();
  await page.getByRole('button', { name: 'زد الإكسات لـبدر' }).click();
  await page.locator('.whybox').getByRole('button', { name: 'كلام أثناء الشرح' }).click();
  const why = page.locator('.daily .why');
  await expect(why).toHaveText('كلام أثناء الشرح');
  // تعديل السبب يبقي الإكس واحدًا
  await why.click();
  await page.getByLabel('اكتب السبب').fill('أخذ قلم زميله');
  await page.keyboard.press('Enter');
  await expect(why).toHaveText(['أخذ قلم زميله']);
  // الكشف بشكل الفصل الأول: عشرة مربعات، ولمس المربع يفتح التفصيل
  await page.getByRole('button', { name: 'الكشف', exact: true }).click();
  const sheet = page.locator('.screen .sheet');
  await expect(sheet).toContainText('المهام الأدائية والمشاركة والتفاعل');
  await expect(sheet.locator('tbody tr').first().locator('.cell')).toHaveCount(20);
  await sheet.locator('tbody tr').first().locator('.cell button').first().click();
  await expect(page.locator('.cellbox')).toContainText('إكس ٢٥/١: أخذ قلم زميله');
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await page.getByRole('button', { name: 'التقارير' }).click();
  await page.getByRole('button', { name: 'أعمال السنة بالتفصيل' }).click();
  await expect(sheet).toContainText('الحضور والانضباط');
  await expect(sheet.locator('tbody tr').first().locator('.cell')).toHaveCount(8);
  await page.getByRole('button', { name: 'تقرير طالب' }).click();
  const log = page.locator('.screen .slogs');
  await expect(log.locator('tbody tr')).toHaveCount(6);
  await expect(log.locator('tr.x')).toHaveCount(2);
  await expect(log.locator('tr.x').first()).toContainText('لم يُكتب السبب');
  await expect(log.locator('tr.x').last()).toContainText('أخذ قلم زميله');
  await expect(log.locator('tr', { hasText: 'ص ٣٠' })).toContainText('لم يحلّه');
  await expect(log.locator('tr', { hasText: 'مطوية' })).toContainText('٤ من ٥');
  await expect(page.locator('.screen .sbox', { hasText: 'الإكسات وأسبابها' })).toContainText('٢٥/١: أخذ قلم زميله');
  await page.getByRole('button', { name: 'التفصيل بالتواريخ' }).click();
  await expect(log).toHaveCount(0);
  expect(errors).toEqual([]);
});
