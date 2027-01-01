import { test, expect, type Page } from '@playwright/test';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { tally, hadTurn, topRows, weekStart, type StarEvent, rankRows } from '../src/engine/stars';

// نجم الأسبوع: حساب الأسبوع والرتب، ثم اللوحة والعجلة في درس واحد من الصف الثاني
const dist = path.resolve(process.cwd(), 'dist');
const file = readdirSync(dist).find((f) => f.startsWith('g2-') && f.endsWith('.html'))!;

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();

test('الأسبوع يبدأ يوم الخميس منتصف الليل', () => {
  // ٢٢ أكتوبر ٢٠٢٦ خميس
  const thu = at(2026, 10, 22, 0);
  expect(weekStart(at(2026, 10, 22, 0))).toBe(thu);
  expect(weekStart(at(2026, 10, 24))).toBe(thu); // السبت
  expect(weekStart(at(2026, 10, 28, 23))).toBe(thu); // الأربعاء آخر الليل
  expect(weekStart(at(2026, 10, 29, 0))).toBe(at(2026, 10, 29, 0)); // الخميس التالي أسبوع جديد
  expect(weekStart(at(2026, 10, 21, 23))).toBe(at(2026, 10, 15, 0)); // الأربعاء قبله من الأسبوع الماضي
});

test('المجموع = النجوم − الأغلاط، والتعادل يتقدّم فيه الأقل أغلاطًا، ونجوم الأسبوع حتى الخامس', () => {
  const from = at(2026, 10, 22, 0);
  const ev: StarEvent[] = [];
  const give = (s: string, stars: number, mistakes: number) => {
    for (let i = 0; i < stars; i++) ev.push({ t: from + 1000 + i, k: 'a', s, d: 1 });
    for (let i = 0; i < mistakes; i++) ev.push({ t: from + 2000 + i, k: 'a', s, d: -1 });
  };
  give('سعد', 9, 1); // ٨
  give('علي', 8, 1); // ٧
  give('فهد', 8, 2); // ٦، أغلاط ٢
  give('خالد', 6, 0); // ٦، أغلاط ٠: يسبق فهد
  give('عمر', 5, 0); // ٥
  give('زياد', 5, 0); // ٥: متعادل مع عمر في الخامس
  give('بدر', 4, 0); // ٤: خارج النجوم
  give('ريان', 7, 0); // ٧ بلا أغلاط: يسبق علي، والمتعادلان بعده لا يتركان فجوة
  give('ماجد', 1, 3); // لا ينزل تحت الصفر
  ev.push({ t: from - 1, k: 'a', s: 'بدر', d: 1 }); // الأسبوع الماضي لا يُحسب
  ev.push({ t: from + 5000, k: 'b', s: 'بدر', d: 1 }); // فصل آخر لا يُحسب
  const rows = tally(ev, 'a', ['سعد', 'علي', 'فهد', 'خالد', 'عمر', 'زياد', 'بدر', 'ماجد', 'ريان', 'سلطان'], from);
  const by = Object.fromEntries(rows.map((r) => [r.name, r]));
  expect(by['ماجد'].total).toBe(0);
  expect(by['بدر'].stars).toBe(4);
  expect(topRows(rows).map((r) => [r.name, r.rank])).toEqual([
    ['سعد', 1],
    ['ريان', 2],
    ['علي', 3],
    ['خالد', 4],
    ['فهد', 5],
  ]);
  // تعادل في الثاني: يكتمل الخمسة عند الرابع، فلا يدخل فهد الخامس
  give('سلطان', 7, 0);
  const names = ['سعد', 'علي', 'فهد', 'خالد', 'عمر', 'زياد', 'بدر', 'ماجد', 'ريان', 'سلطان'];
  const tied = topRows(tally(ev, 'a', names, from));
  expect(tied.map((r) => [r.name, r.rank])).toEqual([
    ['سعد', 1],
    ['ريان', 2],
    ['سلطان', 2],
    ['علي', 3],
    ['خالد', 4],
  ]);
  // طالبان في الأول وستة في الثاني: ثمانية نجوم فقط، ولا أحد في الثالث
  const ev2: StarEvent[] = [];
  const add = (s: string, n: number) => {
    for (let i = 0; i < n; i++) ev2.push({ t: from + 1000 + i, k: 'a', s, d: 1 });
  };
  ['سعد', 'علي'].forEach((s) => add(s, 9));
  ['فهد', 'خالد', 'عمر', 'زياد', 'بدر', 'ماجد'].forEach((s) => add(s, 5));
  add('ريان', 3);
  const eight = topRows(tally(ev2, 'a', names, from));
  expect(eight).toHaveLength(8);
  expect(eight.filter((r) => r.rank === 1)).toHaveLength(2);
  expect(eight.filter((r) => r.rank === 2)).toHaveLength(6);
});

async function openWithClass(page: Page, errors: string[]) {
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(pathToFileURL(path.join(dist, file)).href);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { last: 'k1', classes: [{ id: 'k1', name: 'الفصل الأول', students: ['محمد', 'أحمد', 'خالد'], team: {} }] } } }));
  });
  await page.reload();
  await expect(page.locator('#stage')).toBeVisible();
}

/** أداة من رأس الدرس: في التصميم الجديد داخل قائمة ⋯ */
async function openTool(page: Page, name: string) {
  if (await page.locator('.v2dots').count()) {
    await page.locator('.v2dots').click();
    await page.getByRole('menuitem', { name, exact: true }).click();
  } else await page.getByRole('button', { name }).click();
}

const card = (page: Page, name: string) => page.locator('.scard', { has: page.locator('.sname', { hasText: new RegExp(`^${name}$`) }) });

test('لوحة النجوم: نجمة وغلطة ومجموع وتراجع، وتبقى بعد إعادة الفتح', async ({ page }) => {
  const errors: string[] = [];
  await openWithClass(page, errors);
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  // الأعداد مخفية حتى يُظهرها المعلم
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('؟');
  await expect(card(page, 'محمد').locator('.scount')).toHaveCount(0);
  await box.getByRole('button', { name: 'إظهار الدرجات' }).click();
  const star = (n: string) => box.locator(`[aria-label="درجة لـ${n}"]`);
  const miss = (n: string) => box.locator(`[aria-label="إكس على ${n}"]`);
  for (let i = 0; i < 3; i++) await star('محمد').click();
  await miss('محمد').click();
  // لا يُسجَّل إكس بلا سبب: سبب جاهز، أو يكتبه المعلم
  const why = page.locator('.whybox');
  await expect(why.getByRole('button', { name: 'سجّل' })).toBeDisabled();
  await why.getByRole('button', { name: 'إلغاء' }).click();
  await expect(card(page, 'محمد').locator('.scount')).toContainText('✖ ٠');
  await miss('محمد').click();
  await why.getByLabel('اكتب السبب').fill('رمى الورق 2');
  await why.getByRole('button', { name: 'سجّل' }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stars')!).events.at(-1).why)).toBe('رمى الورق ٢');
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('٢');
  await expect(card(page, 'محمد').locator('.scount')).toContainText('٣');
  await miss('أحمد').click();
  await why.getByRole('button', { name: 'إزعاج الفصل' }).click();
  await expect(card(page, 'أحمد').locator('.stot')).toHaveText('٠');
  await box.getByRole('button', { name: /تراجع عن آخر ضغطة: إكس على أحمد/ }).click();
  await expect(card(page, 'أحمد').locator('.scount')).toContainText('✖ ٠');
  await page.reload();
  await openTool(page, 'نجم الأسبوع');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('؟'); // تعود مخفية عند كل فتح
  await box.getByRole('button', { name: 'إظهار الدرجات' }).click();
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('٢');
  // الترتيب حتى الآن: منصة هذا الأسبوع في أي يوم
  await box.getByRole('button', { name: 'الترتيب حتى الآن' }).click();
  await box.getByRole('button', { name: 'أظهر الكل' }).click();
  await expect(page.locator('.p1 .pwho b')).toHaveText('محمد');
  await expect(page.locator('.pwho')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('النجمة والغلطة تُعلنان على الشاشة باسم الطالب', async ({ page }) => {
  const errors: string[] = [];
  await openWithClass(page, errors);
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.locator('[aria-label="إكس على أحمد"]').click();
  await page.locator('.whys button').first().click();
  await expect(page.locator('.cheer.bad .cheer-name')).toHaveText('أحمد');
  await expect(page.locator('.cheer.bad .cheer-msg')).toHaveCount(0); // الاسم وحده، بلا كلمة «غلطة»
  await box.locator('[aria-label="درجة لـخالد"]').click();
  await expect(page.locator('.cheer.bad')).toHaveCount(0);
  await box.locator('[aria-label="درجة لـخالد"]').click();
  await expect(page.locator('.cheer-name')).toHaveText('خالد');
  await expect(page.locator('.cheer-week')).toHaveCount(0); // بلا عدد النجوم
  await expect(page.locator('.cheer')).toHaveCount(0, { timeout: 5000 });
  expect(errors).toEqual([]);
});

test('منصة نجوم الأسبوع الماضي مرتّبة، وتُكشف من المركز الأخير إلى الأول', async ({ page }) => {
  const errors: string[] = [];
  await openWithClass(page, errors);
  await page.evaluate(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() - 4 + 7) % 7) - 3); // الاثنين الماضي
    const t = d.getTime() + 10 * 3600e3;
    const ev = [
      ...Array.from({ length: 3 }, (_, i) => ({ t: t + i, k: 'k1', s: 'خالد', d: 1 })),
      ...Array.from({ length: 5 }, (_, i) => ({ t: t + 10 + i, k: 'k1', s: 'أحمد', d: 1 })),
      { t: t + 20, k: 'k1', s: 'أحمد', d: -1 },
    ];
    localStorage.setItem('stars', JSON.stringify({ events: ev }));
  });
  await page.reload();
  await openTool(page, 'نجم الأسبوع');
  await page.locator('.sbox').getByRole('button', { name: 'نجوم الأسبوع الماضي' }).click();
  // مخفية في البداية
  await expect(page.locator('.pstep.on')).toHaveCount(0);
  await expect(page.locator('.p1 .pwho b')).toHaveText('؟');
  await page.getByRole('button', { name: 'ابدأ من المركز الأخير' }).click();
  await expect(page.locator('.p2 .pwho b')).toHaveText('خالد');
  await expect(page.locator('.p1 .pwho b')).toHaveText('؟');
  await page.keyboard.press('Space');
  await expect(page.locator('.p1 .pwho b')).toHaveText('أحمد');
  await expect(page.getByRole('button', { name: 'أظهر التالي' })).toBeDisabled();
  await expect(page.locator('.p3 .pwho')).toHaveCount(0); // محمد بلا نجوم لا يدخل
  expect(errors).toEqual([]);
});

test('العجلة على شاشة الفصل: الاسم الفائز كبير، وتُغلق بلمسة خارجها', async ({ page }) => {
  const errors: string[] = [];
  await openWithClass(page, errors);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTool(page, 'عجلة الأسماء');
  const wheel = page.getByRole('dialog', { name: 'عجلة الأسماء' });
  await expect(wheel.locator('.wname')).toHaveText('؟');
  await wheel.getByRole('button', { name: 'أدِر العجلة' }).click();
  await expect(wheel.locator('.wname.done')).toBeVisible();
  expect(['محمد', 'أحمد', 'خالد']).toContain(await wheel.locator('.wname').textContent());
  await wheel.click({ position: { x: 5, y: 5 } });
  await expect(wheel).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('المنصة: عمود لكل طالب، والمتعادلون بالمركز نفسه، وأول خمسة مع من تعادل معهم', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(dist, file)).href);
  const names = ['سعد', 'علي', 'فهد', 'خالد', 'عمر', 'زياد', 'بدر', 'ماجد', 'ريان'];
  await page.evaluate((names) => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { last: 'k1', classes: [{ id: 'k1', name: 'الفصل الأول', students: names, team: {} }] } } }));
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() - 4 + 7) % 7) - 3); // من الأسبوع الماضي
    const t = d.getTime() + 10 * 3600e3;
    const ev: { t: number; k: string; s: string; d: number }[] = [];
    const add = (s: string, n: number) => {
      for (let i = 0; i < n; i++) ev.push({ t: t + ev.length, k: 'k1', s, d: 1 });
    };
    names.slice(0, 2).forEach((s) => add(s, 9)); // طالبان في الأول
    names.slice(2, 8).forEach((s) => add(s, 5)); // ستة في الثاني
    add(names[8], 3); // الثالث: لا يظهر
    localStorage.setItem('stars', JSON.stringify({ events: ev }));
  }, names);
  await page.reload();
  await openTool(page, 'نجم الأسبوع');
  await page.locator('.sbox').getByRole('button', { name: 'نجوم الأسبوع الماضي' }).click();
  await expect(page.locator('.pstep')).toHaveCount(8);
  await page.getByRole('button', { name: 'ابدأ من المركز الأخير' }).click();
  await expect(page.locator('.pstep.on')).toHaveCount(1);
  await page.getByRole('button', { name: 'أظهر الكل' }).click();
  await expect(page.locator('.pstep.p1.on')).toHaveCount(2);
  await expect(page.locator('.pstep.p2.on')).toHaveCount(6);
  await expect(page.locator('.pstep.p3')).toHaveCount(0);
  await expect(page.locator('.pwho b', { hasText: 'ريان' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('صفحة نجم الأسبوع من قائمة الدروس: الصف والفصل والنجوم دون فتح درس', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(dist, 'index.html')).href);
  await expect(page.locator('header a')).toHaveText(['الفصول', 'مهام اليوم', 'الجدول', 'الخطة', 'الكشف']);
  await expect(page.locator('#picker .grade b')).toHaveText([/الثاني/, /الرابع/, 'المهارات الحياتية']);
  await page.goto(pathToFileURL(path.join(dist, 'stars.html')).href + '#board');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { last: 'k1', classes: [{ id: 'k1', name: 'الفصل الأول', students: ['محمد', 'أحمد'], team: {} }] }, g4: { classes: [{ id: 'k4', name: 'رابع أ', students: ['سعد'], team: {} }] } } }));
  });
  await page.reload();
  await page.getByRole('button', { name: 'الصف الثاني' }).click();
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('؟');
  await box.locator('[aria-label="درجة لـمحمد"]').click();
  await expect(page.locator('.cheer-name')).toHaveText('محمد');
  await box.getByRole('button', { name: 'إظهار الدرجات' }).click();
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('١');
  // الصف الرابع: فصله الوحيد يُختار تلقائيًا
  await page.getByRole('button', { name: 'الصف الرابع' }).click();
  await expect(card(page, 'سعد')).toBeVisible();
  // النجمة نفسها تظهر في درس من الصف الثاني
  await page.goto(pathToFileURL(path.join(dist, file)).href);
  await openTool(page, 'نجم الأسبوع');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.getByRole('button', { name: 'إظهار الدرجات' }).click();
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('١');
  expect(errors).toEqual([]);
});

test('سجل الأسابيع: كل الأسابيع محفوظة ولا يُحذف منها شيء، ونسخة احتياطية تُسترجع', async ({ page }) => {
  const errors: string[] = [];
  await openWithClass(page, errors);
  // نجوم قبل ٣٠ أسبوعًا وقبل أسبوعين، لطالب حُذف اسمه من الفصل بعد ذلك
  await page.evaluate(() => {
    const w = 7 * 86400000;
    const now = Date.now();
    const ev = [
      ...Array.from({ length: 3 }, (_, i) => ({ t: now - 30 * w + i, k: 'k1', s: 'محمد', d: 1 })),
      ...Array.from({ length: 2 }, (_, i) => ({ t: now - 2 * w + i, k: 'k1', s: 'سالم', d: 1 })),
    ];
    localStorage.setItem('stars', JSON.stringify({ events: ev }));
  });
  await page.reload();
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  // نجمة جديدة هذا الأسبوع لا تحذف الأسابيع القديمة
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.locator('[aria-label="درجة لـأحمد"]').click();
  await expect(page.locator('.cheer')).toHaveCount(0, { timeout: 6000 });
  await box.getByRole('button', { name: 'سجل الأسابيع' }).click();
  await expect(box.locator('.sweeks li')).toHaveCount(2);
  await expect(box.locator('.sweeks li').last()).toContainText('محمد');
  await expect(box.locator('.sweeks li').first()).toContainText('سالم');
  await expect(box.locator('.scounts')).toContainText('محمد');
  // كل طلاب الفصل في الأسبوع، لا الفائزون فقط
  await expect(box.locator('.sweeks li').first().locator('.srest')).toContainText('أحمد');
  await expect(box.locator('.scounts tr')).toHaveCount(4);
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('stars')!).events.length);
  expect(kept).toBe(6);
  // أسبوع من السجل يُفتح على منصته
  await box.locator('.sweeks li').last().locator('button').click();
  await box.getByRole('button', { name: 'أظهر الكل' }).click();
  await expect(page.locator('.p1 .pwho b')).toHaveText('محمد');
  // النسخة الاحتياطية تُنزَّل، وتُسترجع على جهاز فارغ
  await box.getByRole('button', { name: 'كل الأسابيع' }).click();
  const dl = page.waitForEvent('download');
  await box.getByRole('button', { name: 'تنزيل نسخة احتياطية' }).click();
  const file = await (await dl).path();
  await page.evaluate(() => localStorage.removeItem('stars'));
  await page.reload();
  await openTool(page, 'نجم الأسبوع');
  await box.getByRole('button', { name: 'سجل الأسابيع' }).click();
  await box.locator('input[type=file]').setInputFiles(file!);
  await expect(box).toContainText('استُرجع ٦ ضغطات');
  await page.waitForLoadState('load');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('stars') ?? '{"events":[]}').events.length)).toBe(6);
  expect(errors).toEqual([]);
});

test('من أخذ ٣ أغلاط لا يدخل نجوم الأسبوع، والغياب يفصل بين المتعادلين فقط', () => {
  const from = at(2026, 10, 22, 0);
  const ev: StarEvent[] = [];
  const give = (s: string, stars: number, mistakes = 0, absences = 0) => {
    for (let i = 0; i < stars; i++) ev.push({ t: from + 1000 + i, k: 'a', s, d: 1 });
    for (let i = 0; i < mistakes; i++) ev.push({ t: from + 2000 + i, k: 'a', s, d: -1 });
    for (let i = 0; i < absences; i++) ev.push({ t: from + 3000 + i, k: 'a', s, d: 0 });
  };
  give('سعد', 12, 3); // ٩، لكن ٣ أغلاط: محروم
  give('علي', 6, 0, 2); // ٦ وغاب يومين
  give('فهد', 6); // ٦ ولم يغب: يسبق عليًّا
  give('خالد', 9, 0, 3); // ٩: الغياب لا ينقص مجموعه
  const rows = tally(ev, 'a', ['سعد', 'علي', 'فهد', 'خالد'], from);
  const by = Object.fromEntries(rows.map((r) => [r.name, r]));
  expect(by['سعد'].barred).toBe(true);
  expect(by['خالد'].total).toBe(9);
  expect(topRows(rows).map((r) => [r.name, r.rank])).toEqual([
    ['خالد', 1],
    ['فهد', 2],
    ['علي', 3],
  ]);
});

test('نسخ أسماء النجوم: اسم الفصل ثم نجوم الأسبوع بترتيبهم، بلا أرقام', async ({ page }) => {
  const errors: string[] = [];
  await openWithClass(page, errors);
  // الحافظة غير متاحة في صفحة الملف أثناء الفحص: نلتقط ما يُنسخ
  await page.evaluate(() => {
    const w = window as unknown as { __copied: string };
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => void (w.__copied = t) }, configurable: true });
  });
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  for (let i = 0; i < 2; i++) await box.locator('[aria-label="درجة لـخالد"]').click();
  await box.locator('[aria-label="درجة لـمحمد"]').click();
  await box.getByRole('button', { name: 'نسخ نجوم الأسبوع' }).click();
  await expect(box.getByRole('button', { name: 'نُسخ ✓' })).toBeVisible();
  const text = await page.evaluate(() => (window as unknown as { __copied: string }).__copied);
  expect(text).toBe('الفصل الأول\nخالد\nمحمد');
  expect(errors).toEqual([]);
});

test('من أخذ ٣ أغلاط تظهر بطاقته بعلامة الحرمان بعد «إظهار النجوم»', async ({ page }) => {
  const errors: string[] = [];
  await openWithClass(page, errors);
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  for (let i = 0; i < 3; i++) {
    await box.locator('[aria-label="إكس على أحمد"]').click();
    await page.locator('.whys button').first().click();
  }
  await expect(card(page, 'أحمد')).not.toHaveClass(/barred/); // مخفية حتى يُظهرها المعلم
  await box.getByRole('button', { name: 'إظهار الدرجات' }).click();
  await expect(card(page, 'أحمد')).toHaveClass(/barred/);
  await expect(card(page, 'أحمد')).toContainText('لا يدخل نجم الأسبوع');
  expect(errors).toEqual([]);
});

test('الدرجات: الصحيحة درجة والناقصة نصف ومن لم يجاوب صفر، والغياب بلا عذر ينقص، والمتعادلون معًا', () => {
  const t = new Date(2026, 7, 24, 9).getTime();
  const e = (s: string, d: 1 | -1 | 0, p?: number, w?: 'turn' | 'group', i = 0) => ({ t: t + i, k: 'a', s, d, ...(p === undefined ? {} : { p }), ...(w ? { w } : {}) });
  const ev = [e('أ', 1, 1, 'turn'), e('أ', 1, 1, 'group', 1), e('ب', 1, 0.5, 'turn'), e('ب', 1, 1, 'group', 1), e('ج', 1, 0, 'turn'), e('د', 1, 1, undefined, 0), e('د', 1, 1, undefined, 1), e('د', 1, 1, undefined, 2), e('د', -1, undefined, undefined, 3), e('هـ', 1, 1), e('هـ', 0, undefined, undefined, 1)];
  const r = rankRows(tally(ev, 'a', ['أ', 'ب', 'ج', 'د', 'هـ'], weekStart(t)));
  const of = (n: string) => r.find((x) => x.name === n)!;
  expect(['أ', 'ب', 'ج', 'د', 'هـ'].map((n) => of(n).total)).toEqual([2, 1.5, 0, 2, 0]);
  // «د» عليه إكس، ومجموعه كمجموع «أ»: المركز نفسه
  expect([of('أ').rank, of('د').rank, of('ب').rank]).toEqual([1, 1, 2]);
});

test('دور العجلة يكمل طوال الأسبوع: من خرج اسمه لا يعود حتى يأخذ الباقون دورهم، والغائب يبقى دوره', () => {
  const now = new Date(2026, 7, 24, 9).getTime(); // الاثنين
  const day = 86400000;
  const all = ['أ', 'ب', 'ج'];
  const p = (s: string, d = 0) => ({ t: now - d * day, k: 'a', s });
  expect(hadTurn([p('أ', 1), p('ب')], 'a', all, now)).toEqual(['أ', 'ب']);
  // «ج» غائب: بدأت جولة ثانية للحاضرين، وحين يرجع هو وحده من بقي دوره
  expect(hadTurn([p('أ', 1), p('ب')], 'a', ['أ', 'ب'], now)).toEqual([]);
  expect(hadTurn([p('أ', 1), p('ب'), p('أ')], 'a', all, now)).toEqual(['أ', 'ب']);
  // أسبوع جديد (من الخميس): الكل من جديد
  expect(hadTurn([p('أ', 5), p('ب', 6)], 'a', all, now)).toEqual([]);
});

test('العجلة مع الفرق: تتناوب الفرق، ولا يتكرر طالب حتى يأخذ الكل دورهم', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(pathToFileURL(path.join(dist, file)).href);
  const team: Record<string, number> = { أ1: 0, أ2: 0, أ3: 0, ب1: 1, ب2: 1 };
  await page.evaluate((team) => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { last: 'k1', classes: [{ id: 'k1', name: 'ف', students: Object.keys(team), team } ] } } }));
  }, team);
  await page.reload();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTool(page, 'عجلة الأسماء');
  const wheel = page.getByRole('dialog', { name: 'عجلة الأسماء' });
  const picks: string[] = [];
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    await expect(wheel.locator('.wname.done')).toBeVisible();
    picks.push((await wheel.locator('.wname').textContent())!);
  }
  // كل جولة فيها اسم من كل فريق ما دام فيه من لم يأخذ دوره، ولا اسم يتكرر
  for (let r = 0; r < 2; r++) expect(new Set(picks.slice(r * 2, r * 2 + 2).map((n) => team[n])).size).toBe(2);
  expect(new Set(picks).size).toBe(5);
  // بدأت جولة جديدة، والعجلة تُغلق وحدها وتعود إلى الدرس
  await expect(wheel).toHaveCount(0, { timeout: 5000 });
  expect(errors).toEqual([]);
});

test('العجلة مع الفرق وطالب بلا فريق: يغيب فريق من خرج اسمه، ومن بلا فريق يبقى حتى يخرج اسمه', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(pathToFileURL(path.join(dist, file)).href);
  const team: Record<string, number> = { أ1: 0, أ2: 0, ب1: 1, ب2: 1 };
  await page.evaluate((team) => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { last: 'k1', classes: [{ id: 'k1', name: 'ف', students: [...Object.keys(team), 'جديد'], team } ] } } }));
  }, team);
  await page.reload();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTool(page, 'عجلة الأسماء');
  const wheel = page.getByRole('dialog', { name: 'عجلة الأسماء' });
  await expect(wheel).toHaveAttribute('data-left', '5');
  await page.keyboard.press('Space');
  await expect(wheel.locator('.wname.done')).toBeVisible();
  const first = (await wheel.locator('.wname').textContent())!;
  // خرج اسم من فريق: يغيب فريقه كله (اثنان)، وإلا يخرج «جديد» وحده
  await expect(wheel).toHaveAttribute('data-left', first === 'جديد' ? '4' : '3');
  expect(errors).toEqual([]);
});

test('الصوت: نقرات العجلة وفانفار النجمة تُعزف', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    const O = window.AudioContext;
    const made: AudioContext[] = [];
    let notes = 0;
    w.__made = made;
    w.__notes = () => notes;
    w.AudioContext = class extends O {
      constructor() {
        super();
        made.push(this);
      }
      createOscillator() {
        if (this.state === 'running') notes++;
        return super.createOscillator();
      }
    };
  });
  const errors: string[] = [];
  await openWithClass(page, errors);
  const notes = () => page.evaluate(() => (window as unknown as { __notes: () => number }).__notes());
  const state = () => page.evaluate(() => (window as unknown as { __made: AudioContext[] }).__made.map((a) => a.state));
  await openTool(page, 'عجلة الأسماء');
  await page.keyboard.press('Space');
  await page.waitForTimeout(1500);
  expect(await state()).toEqual(['running']);
  expect(await notes()).toBeGreaterThan(0); // نقرات الدوران
  await expect(page.locator('.wname.done')).toBeVisible({ timeout: 6000 });
  await expect(page.locator('.wheel2')).toHaveCount(0, { timeout: 5000 });
  const before = await notes();
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.locator('[aria-label="درجة لـأحمد"]').click();
  await page.waitForTimeout(300);
  expect((await notes()) - before).toBeGreaterThan(5); // فانفار النجمة
  expect(errors).toEqual([]);
});

test('نسخ كل الفصول بضغطة: النجوم من اللوحة، والأسماء من تعديل الفصول، ولا يظهر الصف الخامس ولا الثالث المتوسط', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(pathToFileURL(path.join(dist, 'stars.html')).href + '#board');
  await page.evaluate(() => {
    localStorage.clear();
    const k = (id: string, name: string, students: string[]) => ({ id, name, students, team: {} });
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { last: 'a', classes: [k('a', 'فصل ١', ['محمد', 'أحمد'])] }, g4: { classes: [k('b', 'فصل ١', ['سعد', 'فهد']), k('c', 'فصل ٢', [])] } } }));
  });
  await page.reload();
  await page.evaluate(() => {
    const w = window as unknown as { __copied: string };
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => void (w.__copied = t) }, configurable: true });
  });
  const copied = () => page.evaluate(() => (window as unknown as { __copied: string }).__copied);
  await expect(page.locator('.spick').getByText('الصف الخامس')).toHaveCount(0);
  await expect(page.locator('.spick').getByText('الصف الثالث المتوسط')).toHaveCount(0);
  const box = page.locator('.sbox');
  await page.getByRole('button', { name: 'الصف الرابع' }).click();
  await page.locator('.spick').getByRole('button', { name: 'فصل ١' }).click();
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.getByRole('button', { name: 'نسخ نجوم كل الفصول' }).click();
  await expect(box.getByRole('button', { name: 'لا نجوم بعد' })).toBeVisible();
  await box.locator('[aria-label="درجة لـسعد"]').click();
  await page.getByRole('button', { name: 'الصف الثاني' }).click();
  await box.locator('[aria-label="درجة لـأحمد"]').click();
  await box.getByRole('button', { name: 'نسخ نجوم كل الفصول' }).click();
  await expect(box.getByRole('button', { name: 'نُسخ ✓' })).toBeVisible();
  expect(await copied()).toBe('الصف الثاني - فصل ١\nأحمد\n\nالصف الرابع - فصل ١\nسعد');
  await page.getByRole('button', { name: 'تعديل الفصول' }).click();
  const cls = page.locator('.cbox');
  await cls.getByRole('button', { name: 'نسخ أسماء الفصل' }).click();
  await expect(cls.getByRole('button', { name: 'نُسخ ✓' })).toBeVisible();
  expect(await copied()).toBe('محمد\nأحمد');
  await cls.getByRole('button', { name: 'نسخ أسماء كل الفصول' }).click();
  await expect.poll(copied).toBe('الصف الثاني - فصل ١\nمحمد\nأحمد\n\nالصف الرابع - فصل ١\nسعد\nفهد');
});

test('لوحة النجوم: ضغطة تعطي من نجمة إلى أربع، والتراجع يلغيها كلها', async ({ page }) => {
  await openWithClass(page, []);
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.getByRole('button', { name: 'إظهار الدرجات' }).click();
  await box.locator('[aria-label="درجة لـمحمد"]').click();
  await expect(page.locator('.cheer .cheer-pt')).toHaveText('+١');
  await expect(page.locator('.cheer')).toHaveCount(0, { timeout: 6000 });
  await box.locator('.skedit .btn', { hasText: '٣' }).click();
  await box.locator('[aria-label="٣ درجات لـمحمد"]').click();
  await expect(page.locator('.cheer .cheer-pt')).toHaveText('+٣');
  await expect(page.locator('.cheer')).toHaveCount(0, { timeout: 6000 });
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('٤');
  // الغلطة تبقى واحدة مهما كان عدد النجوم
  await box.locator('[aria-label="إكس على أحمد"]').click();
  await page.locator('.whys button').first().click();
  await expect(card(page, 'أحمد').locator('.scount')).toContainText('✖ ١');
  await box.locator('.sundo').click();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await box.getByRole('button', { name: 'تراجع عن آخر ضغطة: ٣ درجات لـمحمد' }).click();
  await expect(card(page, 'محمد').locator('.stot')).toHaveText('١');
});

test('سجل الطالب: كل أسبوع وحده، ثم أيام الأسبوع، ومجموع النجوم والأغلاط', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  // الثلاثاء ١٥ ديسمبر ٢٠٢٦
  await page.clock.setFixedTime(new Date(2026, 11, 15, 10));
  await page.goto(pathToFileURL(path.join(dist, 'stars.html')).href + '#board');
  await page.evaluate(
    ([sun, mon, old]) => {
      localStorage.clear();
      localStorage.setItem('classes', JSON.stringify({ grades: { g4: { last: 'a', classes: [{ id: 'a', name: 'فصل ١', students: ['سعد', 'فهد'], team: {} }] } } }));
      const e = (t: number, s: string, d: number) => ({ t, k: 'a', s, d });
      const events = [e(old, 'سعد', 1), e(old + 1, 'سعد', 1), e(old + 2, 'سعد', -1), e(sun, 'سعد', 1), e(sun + 1, 'سعد', 1), e(sun + 2, 'سعد', 1), { ...e(mon, 'سعد', 1), g: 'الصقور' }, e(mon + 1, 'سعد', -1), e(mon + 2, 'فهد', 1)];
      localStorage.setItem('stars', JSON.stringify({ events }));
    },
    [at(2026, 12, 13), at(2026, 12, 14), at(2026, 12, 8)],
  );
  await page.reload();
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'سجل الطالب' }).last().click();
  await box.locator('.skids').getByRole('button', { name: 'سعد' }).click();
  const row = box.locator('.skid .skrow');
  await expect(row).toHaveCount(2);
  await expect(row.nth(0).locator('.scount')).toHaveText(/٤\s*✖ ١/);
  await expect(row.nth(1).locator('.scount')).toHaveText(/٢\s*✖ ١/);
  await expect(box.locator('.sksum .scount')).toHaveText(/٦\s*✖ ٢/);
  await expect(row.nth(0)).toContainText('المجموعة: الصقور');
  await expect(row.nth(1)).not.toContainText('المجموعة');
  await row.nth(0).click();
  // الخميس والأحد والاثنين والثلاثاء؛ الأربعاء لم يأتِ، والجمعة والسبت بلا نجوم
  await expect(row.locator('b')).toHaveText(['الخميس ١٠/١٢', 'الأحد ١٣/١٢', 'الاثنين ١٤/١٢', 'الثلاثاء ١٥/١٢']);
  await expect(row.nth(1).locator('.scount')).toHaveText(/٣\s*✖ ٠/);
  await expect(row.nth(2).locator('.scount')).toHaveText(/١\s*✖ ١/);
  await expect(row.nth(1)).not.toContainText('المجموعة');
  await expect(row.nth(2)).toContainText('المجموعة: الصقور');
  await expect(box.locator('.sksum')).toContainText('المجموع ٣');
  // الضغط على اسم الطالب في اللوحة يفتح سجله
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.locator('.scard button.sname', { hasText: 'فهد' }).click();
  await expect(box.locator('.sksum .scount')).toHaveText(/١\s*✖ ٠/);
});

test('سجل الطالب: إضافة عدد من النجوم ليوم، ومسح غلطة، والتراجع', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.clock.setFixedTime(new Date(2026, 11, 15, 10));
  await page.goto(pathToFileURL(path.join(dist, 'stars.html')).href + '#board');
  await page.evaluate((mon) => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g4: { last: 'a', classes: [{ id: 'a', name: 'فصل ١', students: ['سعد', 'فهد'], team: {} }] } } }));
    const e = (t: number, s: string, d: number) => ({ t, k: 'a', s, d });
    localStorage.setItem('stars', JSON.stringify({ events: [{ ...e(mon, 'سعد', 1), g: 'الصقور' }, e(mon + 1, 'سعد', -1), e(mon + 2, 'فهد', -1)] }));
  }, at(2026, 12, 14));
  await page.reload();
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('stars')!).events as StarEvent[]);
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'سجل الطالب' }).last().click();
  await box.locator('.skids').getByRole('button', { name: 'سعد' }).click();
  await box.locator('.skid .skrow').first().click();
  const mon = box.locator('.skrow', { hasText: 'الاثنين' });
  const today = box.locator('.skrow', { hasText: 'الثلاثاء' });
  // العدد من ١ إلى ٤ فقط، والإعلان يرسم العدد نفسه من النجوم
  await expect(box.locator('.skedit > .btn')).toHaveText(['١', '٢', '٣', '٤']);
  await box.locator('.skedit > .btn', { hasText: '٤' }).click();
  await mon.getByRole('button', { name: 'أضف ٤ درجات' }).click();
  await expect(page.locator('.cheer .cheer-pt')).toHaveText('+٤');
  await expect(page.locator('.cheer')).toContainText('٤ درجات');
  await expect(page.locator('.cheer-name')).toHaveText('سعد');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.cheer4.png' });
  await expect(page.locator('.cheer')).toHaveCount(0, { timeout: 6000 });
  await expect(mon.locator('.scount')).toHaveText(/٥\s*✖ ١/);
  const put = (await saved()).filter((e) => e.w === 'log');
  expect(put.map((e) => e.g)).toEqual(Array(4).fill('الصقور'));
  expect(new Set(put.map((e) => e.t)).size).toBe(4);
  // التراجع يعيد العدد كما كان
  await box.getByRole('button', { name: 'تراجع' }).click();
  await expect(mon.locator('.scount')).toHaveText(/١\s*✖ ١/);
  // مسح الغلطة من ذلك اليوم لهذا الطالب وحده، ثم التراجع عنه
  await mon.getByRole('button', { name: 'امسح إكسًا' }).click();
  await expect(mon.locator('.scount')).toHaveText(/١\s*✖ ٠/);
  await expect(mon.getByRole('button', { name: 'امسح إكسًا' })).toBeDisabled();
  expect((await saved()).filter((e) => e.d < 0).map((e) => e.s)).toEqual(['فهد']);
  await box.getByRole('button', { name: 'تراجع' }).click();
  await expect(mon.locator('.scount')).toHaveText(/١\s*✖ ١/);
  await box.locator('.skedit > .btn', { hasText: '٢' }).click();
  await today.getByRole('button', { name: 'أضف درجتين' }).click();
  await expect(page.locator('.cheer .cheer-pt')).toHaveText('+٢');
  await expect(page.locator('.cheer')).toContainText('درجتان');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '.cheer2.png' });
  await expect(page.locator('.cheer')).toHaveCount(0, { timeout: 6000 });
  await expect(today.locator('.scount')).toHaveText(/٢\s*✖ ٠/);
  await expect(box.locator('.sksum .scount')).toHaveText(/٣\s*✖ ١/);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});

test('النجمة في الدرس تُسجَّل ومعها اسم مجموعة الطالب، ومن بلا مجموعة تُسجَّل بدونها', async ({ page }) => {
  await page.goto(pathToFileURL(path.join(dist, file)).href);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('classes', JSON.stringify({ grades: { g2: { last: 'a', classes: [{ id: 'a', name: 'فصل ١', students: ['سعد', 'فهد'], team: { سعد: 1 } }] } } }));
  });
  await page.reload();
  await openTool(page, 'نجم الأسبوع');
  const box = page.locator('.sbox');
  await box.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await box.locator('[aria-label="درجة لـسعد"]').click();
  await box.locator('[aria-label="درجة لـفهد"]').click();
  const groups = await page.evaluate(() => JSON.parse(localStorage.getItem('stars')!).events.map((e: StarEvent) => [e.s, e.g ?? '']));
  expect(groups).toEqual([['سعد', 'النخيل'], ['فهد', '']]);
});
