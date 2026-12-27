/**
 * قفل الموقع بكلمة سر: node scripts/lock.mjs <من> <إلى>
 * كل صفحة تُنشر مشفّرة في ملف ‎.bin‎، ومكانها صفحة صغيرة تطلب كلمة السر وتفتحها في المتصفح.
 * كلمة السر في SITE_PASSWORD (سر في إعدادات المستودع يكتبه المعلم)، ولا تُطبع ولا تُحفظ في أي ملف.
 * بلا كلمة سر يتوقف النشر، فلا يُنشر الموقع مفتوحًا بالخطأ.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const [from, to] = process.argv.slice(2);
const pass = (process.env.SITE_PASSWORD ?? '').trim();
if (!from || !to) throw new Error('node scripts/lock.mjs <من> <إلى>');
if (pass.length < 8) {
  console.error('كلمة سر الموقع غير موجودة أو أقصر من ٨ أحرف: لن يُنشر شيء.');
  process.exit(1);
}
// ثابت بين مرات النشر، ليبقى الجهاز الذي فتح الموقع مفتوحًا. ليس سرًّا
const SALT = 'bXRoLWxlc3NvbnMtbG9jay0x';
const ITER = 600000;
const key = crypto.pbkdf2Sync(pass.normalize('NFC'), Buffer.from(SALT, 'base64'), ITER, 32, 'sha256');

const shell = (bin, title) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
html,body{margin:0;height:100%}
body{display:grid;place-items:center;background:#eef1f5;color:#1f2a37;font:500 18px/1.8 system-ui,sans-serif}
form{box-sizing:border-box;width:min(92vw,380px);padding:28px;border-radius:18px;background:#fff;border:1px solid #d5dde6;display:grid;gap:14px}
h1{margin:0;font-size:24px}
label{display:grid;gap:6px}
input,button{box-sizing:border-box;width:100%;min-height:52px;border-radius:12px;font:inherit}
input{padding:0 14px;border:1px solid #9aa8b8;background:#fff;color:inherit}
button{border:0;background:#1f4f82;color:#fff;font-weight:700;cursor:pointer}
button:disabled{opacity:.6}
p{margin:0;color:#a3261a}
[hidden]{display:none}
</style>
</head>
<body>
<form id="f" hidden>
<h1>الموقع خاص</h1>
<label>كلمة السر<input id="p" type="password" autocomplete="current-password" required></label>
<button id="b">افتح</button>
<p id="m" role="alert"></p>
</form>
<script>
(async()=>{
const S='site-key',f=document.getElementById('f'),p=document.getElementById('p'),b=document.getElementById('b'),m=document.getElementById('m');
const dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const get=()=>{try{return localStorage.getItem(S)}catch(e){return null}};
const load=()=>fetch(${JSON.stringify(bin)}).then(r=>{if(!r.ok)throw Error('net');return r.arrayBuffer()});
let file=load();file.catch(()=>{});
const open=async raw=>{
  const d=new Uint8Array(await file);
  const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  let z;try{z=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},k,d.slice(12))}catch(e){return null}
  return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
};
const show=html=>{document.open();document.write(html);document.close()};
const ask=t=>{f.hidden=false;m.textContent=t||'';b.disabled=false;b.textContent='افتح';p.focus()};
const NET='تعذّر تحميل الصفحة. تأكد من الإنترنت ثم حاول مرة أخرى.';
const old=get();
if(old){try{const h=await open(dec(old));if(h)return show(h);ask()}catch(e){ask(NET)}}else ask();
f.onsubmit=async e=>{
  e.preventDefault();b.disabled=true;b.textContent='لحظة…';m.textContent='';
  try{
    const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(p.value.trim().normalize('NFC')),'PBKDF2',false,['deriveBits']);
    const raw=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:dec('${SALT}'),iterations:${ITER}},base,256));
    const h=await open(raw);
    if(!h){p.select();return ask('كلمة السر غير صحيحة.')}
    try{localStorage.setItem(S,btoa(String.fromCharCode(...raw)))}catch(e){}
    show(h);
  }catch(e){file=load();file.catch(()=>{});ask(NET)}
};
})();
</script>
</body>
</html>
`;

fs.rmSync(to, { recursive: true, force: true });
fs.mkdirSync(to, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(from)) {
  if (f === '.commit') continue;
  const src = path.join(from, f);
  if (!f.endsWith('.html')) {
    fs.cpSync(src, path.join(to, f), { recursive: true });
    continue;
  }
  const html = fs.readFileSync(src);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([iv, c.update(zlib.gzipSync(html, { level: 9 })), c.final(), c.getAuthTag()]);
  const name = f.replace(/\.html$/, '.bin');
  fs.writeFileSync(path.join(to, name), body);
  const v = crypto.createHash('sha256').update(body).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(to, f), shell(`${name}?v=${v}`, 'الموقع خاص'));
  n++;
}
// لا يُنشر شيء مفتوح: كل صفحة يجب أن تكون صفحة القفل
for (const f of fs.readdirSync(to)) if (f.endsWith('.html') && !fs.readFileSync(path.join(to, f), 'utf8').includes('id="f" hidden')) throw new Error('صفحة غير مقفلة: ' + f);
console.log(`✓ قُفلت ${n} صفحة`);
