import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { HOLIDAYS, PLAN, WEEKS } from '../src/engine/plan-data';

// الجدول والخطة: توزيع الدروس على الحصص، والإجازات، والتكملة، ولوحة اليوم. الجدول هنا تجريبي
const file = (f: string) => pathToFileURL(path.resolve(process.cwd(), 'dist', f)).href;
const cells = [
  ...[[0, 1], [1, 4], [2, 4], [3, 1], [3, 6], [4, 5]].map(([d, n]) => ({ d, n, c: 'g2:0', sub: 'g2' })),
  ...[[0, 5], [1, 3], [2, 6], [2, 7], [3, 3], [4, 4]].map(([d, n]) => ({ d, n, c: 'g4:0', sub: 'g4' })),
  ...[[0, 6], [1, 5], [2, 3], [3, 5], [4, 1]].map(([d, n]) => ({ d, n, c: 'g4:1', sub: 'g4' })),
  { d: 0, n: 3, c: 'g4:0', sub: 'f4' },
  { d: 1, n: 2, c: 'g4:1', sub: 'f4' },
];
const times = [['٧:٠٠', '٧:٤٠'], ['٧:٤٠', '٨:٢٠'], ['٨:٢٠', '٩:٠٠'], ['٩:٣٠', '١٠:١٠'], ['١٠:١٠', '١٠:٥٠'], ['١٠:٥٠', '١١:٣٠'], ['١١:٣٠', '١:١٠']];

async function open(page: Page, at: string, f = 'plan.html') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date(at));
  await page.goto(file(f));
  await page.evaluate((table) => {
    localStorage.clear();
    const k = (id: string, name: string) => ({ id, name, students: ['باسم'], team: {} });
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { classes: [k('a', 'فصل ١')] }, g4: { classes: [k('b', 'رابع أ'), k('c', 'رابع ب')] } } }));
    localStorage.setItem('plan', JSON.stringify({ v: 1, table, adj: {} }));
  }, { cells, times });
  await page.reload();
  return errors;
}

test('بيانات الخطة: سبعة عشر أسبوعًا لكل مادة، ولا أسبوع داخل إجازة، ولا درس مكرر', () => {
  for (const s of ['g2', 'g4', 'f4'] as const) expect(PLAN[s]).toHaveLength(17);
  expect(WEEKS).toHaveLength(19);
  for (const w of WEEKS) {
    expect(new Date(w + 'T12:00').getDay()).toBe(0);
    expect(HOLIDAYS.some((h) => h.from <= w && w <= h.to) ? w : '').toBe(w === '2027-02-21' ? w : ''); // أسبوع التأسيس وحده يبدأ بإجازة
  }
  for (const s of ['g2', 'g4'] as const) {
    const ids = PLAN[s].flat().map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  }
  // صفحات الكتابين تتزايد بترتيب الخطة
  for (const k of ['g2', 'g4'] as const) {
    const pages = PLAN[k].flat().flatMap((x) => x.page ?? []);
    expect(pages).toEqual([...pages].sort((a, b) => a - b));
  }
  const lessons = (k: 'g2' | 'g4') => PLAN[k].flat().filter((x) => x.kind === 'lesson');
  expect(lessons('g2')).toHaveLength(53);
  expect(lessons('g4').filter((x) => !x.explore)).toHaveLength(46);
  expect(lessons('g4').filter((x) => x.explore)).toHaveLength(9);
});

test('الأسبوع: درس لكل حصة، والتكملة تؤخر فصلًا واحدًا، والإجازة بلا حصص', async ({ page }) => {
  const errors = await open(page, '2027-01-18T07:00:00');
  await expect(page.getByRole('heading', { level: 2 })).toContainText('الأسبوع ١');
  const at = (day: string, n: number) => page.locator('.pweek tbody tr', { hasText: day }).locator('td').nth(n - 1);
  await expect(at('الأحد', 1)).toContainText('التهيئة');
  await expect(at('الاثنين', 4)).toContainText('النقود (ريال');
  await expect(at('الاثنين', 4)).toContainText('٧-١، ص ١٠');
  await expect(at('الأحد', 5).locator('b')).toHaveText('الرابع أ'); // لا «الرابع رابع أ»
  // حصتا اليوم الواحد درسهما واحد، وفصلا الرابع على الدرس نفسه كل يوم
  for (const n of [1, 6]) await expect(at('الأربعاء', n)).toContainText('١٠٠ ريال');
  await expect(at('الخميس', 5)).toContainText('١٠٠ ريال'); // الحصة الزائدة يتكرر فيها الدرس
  await expect(page.locator('.pweek')).not.toContainText('مراجعة');
  const title = (day: string, n: number) => at(day, n).locator('.pcell > :nth-child(2)').innerText();
  for (const [day, a, b] of [['الأحد', 5, 6], ['الاثنين', 3, 5], ['الثلاثاء', 6, 3], ['الثلاثاء', 7, 3], ['الأربعاء', 3, 5], ['الخميس', 4, 1]] as const) expect(await title(day, a)).toBe(await title(day, b));
  await expect(at('الأحد', 3)).toContainText('الصيدلية المنزلية');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.week.png', fullPage: true });
  // الثاني لم يكمل درس الاثنين: يتأخر ما بعده، والرابع كما هو
  await at('الاثنين', 4).getByRole('button', { name: 'نكمله الحصة القادمة' }).click();
  await expect(at('الثلاثاء', 4)).toContainText('تكملة');
  for (const n of [1, 6]) await expect(at('الأربعاء', n)).toContainText('عد النقود');
  await expect(at('الخميس', 5)).toContainText('١٠٠ ريال');
  await expect(at('الثلاثاء', 6)).toContainText('القسمة مع باق');
  await page.reload();
  await expect(at('الثلاثاء', 4)).toContainText('تكملة');
  await at('الاثنين', 4).getByRole('button', { name: 'تراجع عن التكملة' }).click();
  await expect(at('الثلاثاء', 4)).toContainText('عد النقود');
  // درس الرابع لم يكتمل: يتأخر الفصلان معًا
  await at('الثلاثاء', 3).getByRole('button', { name: 'نكمله الحصة القادمة' }).click();
  for (const n of [3, 5]) await expect(at('الأربعاء', n)).toContainText('تكملة');
  await at('الثلاثاء', 6).getByRole('button', { name: 'تراجع عن التكملة' }).click();
  for (const n of [3, 5]) await expect(at('الأربعاء', n)).not.toContainText('تكملة');
  // الحصة الزائدة يبدأ فيها درس الأسبوع التالي
  await at('الخميس', 5).getByRole('button', { name: 'ابدأ الدرس التالي' }).click();
  await expect(at('الخميس', 5)).toContainText('ترتيب الأعمال اليومية');
  const next = page.getByRole('button', { name: 'الأسبوع التالي' });
  await next.click();
  await expect(at('الأحد', 1)).toContainText('الوقت بالساعات الكاملة');
  for (let i = 0; i < 4; i++) await next.click();
  await expect(at('الأحد', 1)).toHaveText('إجازة يوم التأسيس');
  await expect(at('الاثنين', 1)).toHaveText('إجازة يوم التأسيس');
  await expect(at('الثلاثاء', 4)).toContainText('التهيئة');
  await next.click();
  // المهارات فاتتها حصة الإجازة، فتلحق في الأسابيع التي يمتد فيها درس واحد
  await expect(at('الأحد', 3)).toContainText('آداب التعامل');
  await next.click();
  await next.click();
  await expect(at('الأحد', 3)).toContainText('ترشيد استهلاك الكهرباء');
  expect(await page.locator('body').innerText()).not.toMatch(/[0-9]/);
  await page.setViewportSize({ width: 375, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.phone.png' });
  expect(errors).toEqual([]);
});

test('خطة الفصل كلها لكل مادة، والجدول يُعدَّل من الصفحة', async ({ page }) => {
  const errors = await open(page, '2027-02-15T07:00:00');
  await page.getByRole('link', { name: 'الخطة', exact: true }).click();
  await expect(page.locator('.pterm .card:not(.hol)')).toHaveCount(19);
  await expect(page.locator('.pterm .hol')).toHaveCount(2);
  await expect(page.locator('.pterm .now')).toContainText('الأسبوع ٥');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.term.png', fullPage: true });
  await page.getByRole('button', { name: 'رياضيات الرابع' }).click();
  await expect(page.locator('.pterm')).toContainText('القسمة مع باق');
  await expect(page.locator('.note')).toHaveCount(0); // الحصص تكفي الخطة كلها، مع الإجازات
  for (const t of ['رياضيات الثاني', 'المهارات الحياتية للرابع']) {
    await page.getByRole('button', { name: t }).click();
    await expect(page.locator('.note')).toHaveCount(0);
  }
  await page.getByRole('link', { name: 'الجدول', exact: true }).click();
  await page.getByRole('button', { name: 'عدّل الجدول' }).click();
  await page.getByLabel('الأحد، الحصة ٢', { exact: true }).selectOption({ label: 'الرابع ب' });
  await page.getByLabel('بداية الحصة ٢', { exact: true }).fill('9:10');
  await expect(page.getByLabel('بداية الحصة ٢', { exact: true })).toHaveValue('٩:١٠');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.edit.png' });
  await page.getByRole('button', { name: 'رجوع للجدول' }).click();
  await expect(page.locator('.pweek tbody tr').first().locator('td').nth(1)).toContainText('الرابع ب');
  expect(errors).toEqual([]);
});

test('لوحة اليوم في الصفحة الأولى: حصص اليوم، وبعد آخر حصة اليوم التالي، وبلا جدول تدل عليه', async ({ page }) => {
  const errors = await open(page, '2027-01-18T09:00:00', 'index.html');
  const box = page.locator('#today');
  await expect(page.locator('#picker')).toBeVisible();
  await expect(box).toBeHidden();
  await page.getByRole('link', { name: 'مهام اليوم' }).click();
  await expect(box.locator('h2')).toContainText('اليوم الاثنين ١٨ يناير');
  await expect(box.locator('.trow')).toHaveCount(4);
  await expect(box.locator('.trow').nth(2)).toContainText('النقود');
  await expect(box).toContainText('الإجازة القادمة: إجازة يوم التأسيس');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.today.png' });
  expect(await box.innerText()).not.toMatch(/[0-9]/);
  await page.setViewportSize({ width: 375, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.evaluate(() => (location.hash = '#g4'));
  await expect(box).toBeHidden();
  await page.evaluate(() => (location.hash = '#day'));
  await expect(box).toBeVisible();
  await page.clock.setFixedTime(new Date('2027-01-18T14:00:00'));
  await page.reload();
  await expect(box.locator('h2')).toContainText('غدًا الثلاثاء ١٩ يناير');
  await page.clock.setFixedTime(new Date('2027-02-26T14:00:00'));
  await page.reload();
  await expect(box.locator('h2')).toContainText('الأحد ١٤ مارس');
  await expect(box).toContainText('إجازة عيد الفطر حتى ١٣ مارس');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(box).toContainText('اكتب جدولك');
  expect(errors).toEqual([]);
});
