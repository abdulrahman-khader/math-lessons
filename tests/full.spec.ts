import { test, expect } from '@playwright/test';
import http from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

// ملء الشاشة يبقى مع التنقل بين صفحات الموقع (يحتاج خادمًا: صفحات file:// لا ترى بعضها)
const dist = path.resolve(process.cwd(), 'dist');
let server: http.Server;
let base = '';
test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const f = path.join(dist, decodeURIComponent(new URL(req.url!, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!existsSync(f)) return void res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' });
    createReadStream(f).pipe(res);
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});
test.afterAll(() => server.close());

test('التنقل لا يخرج من ملء الشاشة، والرابط يتبع الصفحة المفتوحة', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const full = () => page.evaluate(() => !!document.fullscreenElement);
  await page.goto(base);
  // بلا ملء الشاشة: انتقال عادي
  await page.getByRole('link', { name: 'الخطة' }).click();
  await expect(page).toHaveURL(/plan\.html#term$/);
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('link', { name: 'الفصول' }).click();
  await page.getByRole('button', { name: 'ملء الشاشة' }).click();
  await expect.poll(full).toBe(true);
  // قسم في الصفحة نفسها، ثم صفحة أخرى
  await page.getByRole('link', { name: 'مهام اليوم' }).click();
  await expect(page.locator('#today')).toBeVisible();
  await page.getByRole('link', { name: 'الكشف' }).click();
  const f = page.frameLocator('iframe');
  await expect(f.getByRole('heading', { name: 'كشف المتابعة' })).toBeVisible();
  await expect(page).toHaveURL(/record\.html$/);
  expect(await full()).toBe(true);
  await page.evaluate(() => { document.querySelector('iframe')!.contentWindow!.location.href = 'plan.html#week'; });
  await f.getByRole('link', { name: 'الفصول' }).click();
  await f.locator('.grade').nth(2).click();
  await f.locator('a.lesson:visible').first().click();
  await expect(f.locator('#stage')).toBeVisible();
  await expect(page).toHaveURL(/g4-life-1/);
  expect(await full()).toBe(true);
  // مفتاح F داخل الدرس يخرج من ملء الشاشة، والدرس يبقى مفتوحًا
  await page.keyboard.press('f');
  await expect.poll(full).toBe(false);
  await expect(f.locator('#stage')).toBeVisible();
  await page.reload();
  await expect(page.locator('#stage')).toBeVisible();
  expect(errors).toEqual([]);
});

test('ملء الشاشة من الدرس: الرجوع إلى الدروس يبقى مملوءًا ويوقف الدرس السابق', async ({ page }) => {
  await page.goto(base + 'g4-life-1-home-pharmacy.html');
  await expect(page.locator('#stage')).toBeVisible();
  await page.keyboard.press('f');
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  await page.locator('.v2dots').click();
  await page.getByRole('menuitem', { name: 'الرئيسية', exact: true }).click();
  await expect(page.frameLocator('iframe').locator('.grade').first()).toBeVisible();
  await expect(page.locator('#stage')).toHaveCount(0);
  expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(true);
});
