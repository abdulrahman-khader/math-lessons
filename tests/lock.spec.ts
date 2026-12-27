import { expect, test } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

test('قفل الموقع: كلمة السر تفتح الصفحة ويتذكرها الجهاز، والخاطئة لا تفتح، وبلا كلمة سر لا يُنشر شيء', async ({ page }, info) => {
  const from = info.outputPath('from');
  const to = info.outputPath('to');
  fs.mkdirSync(from, { recursive: true });
  fs.writeFileSync(path.join(from, 'a.html'), '<!doctype html><title>درس</title><body><h2 id="x"></h2><script type="module">document.getElementById("x").textContent = "نص سري " + location.hash</script></body>');
  fs.writeFileSync(path.join(from, 'x.js'), '1');
  const env = (p: string) => ({ ...process.env, SITE_PASSWORD: p });
  expect(spawnSync('node', ['scripts/lock.mjs', from, to], { env: env('') }).status).toBe(1);
  expect(fs.existsSync(to)).toBe(false);
  execFileSync('node', ['scripts/lock.mjs', from, to], { env: env('قمر باب تفاح') });
  expect(fs.readdirSync(to).sort()).toEqual(['a.bin', 'a.html', 'x.js']);
  for (const f of ['a.bin', 'a.html']) expect(fs.readFileSync(path.join(to, f), 'utf8')).not.toContain('سري');
  const srv = http
    .createServer((q, r) => {
      const f = path.join(to, q.url!.split('?')[0]);
      if (!fs.existsSync(f)) return void r.writeHead(404).end();
      r.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'application/octet-stream').end(fs.readFileSync(f));
    })
    .listen(0);
  try {
    const url = `http://localhost:${(srv.address() as AddressInfo).port}/a.html#remote=1`;
    await page.goto(url);
    await page.getByLabel('كلمة السر').fill('كلمة غلط');
    await page.getByRole('button', { name: 'افتح' }).click();
    await expect(page.getByRole('alert')).toHaveText('كلمة السر غير صحيحة.');
    await page.getByLabel('كلمة السر').fill('قمر باب تفاح');
    await page.getByRole('button', { name: 'افتح' }).click();
    await expect(page.locator('h2')).toHaveText('نص سري #remote=1');
    await page.reload();
    await expect(page.locator('h2')).toHaveText('نص سري #remote=1');
  } finally {
    srv.close();
  }
});
