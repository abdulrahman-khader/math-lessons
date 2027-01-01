// يبني كل درس (أو الدروس المطابقة لوسيط سطر الأوامر) إلى ملف HTML واحد في dist/، وأصواته في dist/audio/،
// ثم يكتب dist/index.html: فهرس الدروس الذي تنشره GitHub Pages.
// الاستعمال: npm run build                 ← كل الدروس
//            npm run build -- 3-4 6-2      ← الدروس التي يحتوي مسارها على أحد هذه
//            npm run build -- =g4/ch3/3-4-line-graphs   ← هذا الدرس بالضبط
// تُبنى عدة دروس في الوقت نفسه (BUILD_JOBS، الافتراضي نصف أنوية الجهاز).
import { build } from 'vite';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { availableParallelism } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { root, findLessons, pickLessons, outName, readMeta } from './lessons.mjs';
import { lessonConfig, starsConfig } from '../vite.config.mjs';

const dist = path.join(root, 'dist');
mkdirSync(dist, { recursive: true });

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const argv = process.argv.slice(2);
const every = findLessons();
const picks = argv.filter((a) => !a.startsWith('--'));
const chosen = picks.length ? [...new Set(picks.flatMap((a) => (a.startsWith('=') ? every.filter((l) => l === a.slice(1)) : pickLessons(a))))] : every;

async function buildOne(lesson) {
  const tmp = path.join(root, '.lesson-build', lesson.replace(/\//g, '_'));
  await build({ ...lessonConfig(lesson, tmp), logLevel: 'warn' });
  const m = readMeta(lesson);
  // العنوان الحقيقي من البداية، لا بعد تشغيل السكربت: للمفضلة ونتائج البحث ومعاينات الروابط
  const html = readFileSync(path.join(tmp, 'index.html'), 'utf8').replace('<title>درس</title>', `<title>${esc(`${m.shortTitle} ${m.code}`)}</title>`);
  const out = path.join(dist, outName(lesson));
  writeFileSync(out, html);
  console.log(`✓ ${lesson} → dist/${outName(lesson)} (${(statSync(out).size / 1024).toFixed(0)} KB)`);
}
// عدة عمليات بناء معًا (كل عملية Node تعمل على نواة واحدة تقريبًا)، ثم صفحة النجوم والفهرس هنا
const part = argv.includes('--part');
const jobs = Number(process.env.BUILD_JOBS) || Math.max(2, availableParallelism() - 1);
if (part || chosen.length < 4 || jobs < 2) {
  for (const l of chosen) await buildOne(l);
} else {
  const chunks = Array.from({ length: Math.min(jobs, chosen.length) }, (_, i) => chosen.filter((_, j) => j % jobs === i));
  const codes = await Promise.all(
    chunks.map(
      (c) =>
        new Promise((done) => {
          const p = spawn(process.execPath, [fileURLToPath(import.meta.url), '--part', ...c.map((l) => `=${l}`)], { stdio: 'inherit' });
          p.on('exit', done);
        }),
    ),
  );
  if (codes.some((c) => c !== 0)) process.exit(1);
}
if (part) process.exit(0);
/** درس من كتاب المهارات الحياتية والأسرية */
function isLife(m) {
  return m.subject.startsWith('المهارات');
}
/** صف ورقم درس ← ملفه، لدروس الفصل الثاني: منه تعرف الخطة أي درس له عرض جاهز */
function lessonMap() {
  const map = {};
  const homes = {};
  for (const l of findLessons()) {
    const m = readMeta(l);
    if (!/الجزء الثاني/.test(m.source) || !existsSync(path.join(dist, outName(l)))) continue;
    if (m.home) homes[outName(l)] = { subject: m.subject, shortTitle: m.shortTitle, home: m.home };
    // المهارات الحياتية بلا أرقام دروس: تعرفها الخطة بعنوانها
    if (isLife(m)) map[`f4|${m.shortTitle}`] = outName(l);
    // التهيئة والاختبار بلا رقم درس: r7 وt7 كما في plan-data.ts
    else if (/^(تهيئة|اختبار) الفصل/.test(m.shortTitle)) map[`${l.split('/')[0]}|${m.shortTitle.startsWith('تهيئة') ? 'r' : 't'}${l.match(/ch(\d+)/)[1]}`] = outName(l);
    else map[`${l.split('/')[0]}|${m.code}${m.shortTitle.startsWith('استكشاف') ? '|استكشاف' : ''}`] = outName(l);
  }
  return `<script>window.LESSONS=${JSON.stringify(map)};window.HOMES=${JSON.stringify(homes)}</script>`;
}
// لوحة «اليوم» في الصفحة الأولى: سكربت صغير بلا React يُضمَّن في الفهرس
const todayJs = await (async () => {
  const r = await build({ configFile: false, root, logLevel: 'warn', publicDir: false, build: { write: false, lib: { entry: path.join(root, 'src/engine/today.ts'), name: 'today', formats: ['iife'] } } });
  return [r].flat()[0].output[0].code.replace(/<\/script/g, '<\\/script');
})();
// كشف المتابعة من قائمة الدروس، وstars.html شاشة نجم الأسبوع التي يفتحها الكشف داخله
for (const page of ['stars', 'record', 'plan']) {
  const tmp = path.join(root, '.lesson-build', '_' + page);
  await build(starsConfig(tmp, page));
  const html = readFileSync(path.join(tmp, `${page}.html`), 'utf8');
  writeFileSync(path.join(dist, `${page}.html`), page === 'plan' ? html.replace('<head>', () => `<head>${lessonMap()}`) : html);
  console.log(`✓ dist/${page}.html`);
}
rmSync(path.join(root, '.lesson-build'), { recursive: true, force: true });

// أصوات لم يعد أي درس يستعملها
{
  const dir = path.join(dist, 'audio');
  const used = new Set();
  for (const f of readdirSync(dist)) if (f.endsWith('.html')) for (const m of readFileSync(path.join(dist, f), 'utf8').matchAll(/audio\/([0-9a-f]{16}\.mp3)/g)) used.add(m[1]);
  if (existsSync(dir)) for (const f of readdirSync(dir)) if (!used.has(f)) rmSync(path.join(dir, f));
}

// PeerJS للتحكم من الجوال: ملف مستقل يُحمَّل عند الحاجة فقط (انظر src/engine/remote.ts)
copyFileSync(path.join(root, 'node_modules', 'peerjs', 'dist', 'peerjs.min.js'), path.join(dist, 'peerjs.min.js'));


/* ---------- فهرس الدروس: مجموعة لكل صف، بترتيب مجلدات lessons/ (g1، g2، …) ---------- */

/** خط من Fontsource مضمَّن (woff2 فقط) ليطابق خط الدروس ويعمل دون اتصال */
function fontCss(pkg, file) {
  const dir = path.join(root, 'node_modules', '@fontsource', pkg);
  return readFileSync(path.join(dir, file), 'utf8')
    .replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, '')
    .replace(/url\(\.\/files\/([^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(path.join(dir, 'files', f)).toString('base64')})`);
}
const fonts = [
  ['noto-naskh-arabic', 'arabic-500.css'],
  ['noto-naskh-arabic', 'arabic-600.css'],
  ['noto-naskh-arabic', 'arabic-700.css'],
]
  .map(([p, f]) => fontCss(p, f))
  .join('\n');

/** لون لكل صف بترتيبه، من ألوان أقسام التصميم الجديد */
const COLORS = { g2: '#43751c', g4: '#1554b8', f4: '#8a5a00' };
/** الصفوف التي يدرّسها المعلم الآن؛ دروس غيرها تبقى ملفاتها ولا تظهر في الصفحة الأولى */
const SHOWN = ['g2', 'g4', 'f4'];
const built = findLessons().filter((l) => existsSync(path.join(dist, outName(l))));
/** مجلد الصف (g2، g4) ← اسمه، وفصوله بالترتيب، ودروس كل فصل */
const grades = new Map();
for (const l of built) {
  const m = readMeta(l);
  const id = isLife(m) ? 'f4' : l.split('/')[0];
  if (!SHOWN.includes(id)) continue;
  if (!grades.has(id)) grades.set(id, { name: id === 'f4' ? 'المهارات الحياتية' : m.grade, sub: id === 'f4' ? 'الصف الرابع' : m.subject, count: 0, terms: [new Map(), new Map()], color: COLORS[id] });
  const g = grades.get(id);
  g.count++;
  // الفصل الدراسي من مصدر الدرس: «الجزء الثاني» من الكتاب هو الفصل الثاني
  const chapters = g.terms[/الجزء الثاني/.test(m.source) ? 1 : 0];
  if (!chapters.has(m.chapter)) chapters.set(m.chapter, []);
  chapters.get(m.chapter).push(
    `<a class="lesson" href="${outName(l)}"><span class="num">${esc(m.code)}</span><span class="t"><b>${esc(m.shortTitle)}</b><small>${esc(m.source.replace(/\s*·\s*/g, '، '))}</small></span></a>`,
  );
}

const arDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
/** ١ درس، ٢ درسان، ٣–١٠ دروس، ١١ فأكثر درسًا */
const lessonsCount = (n) => (n === 1 ? 'درس واحد' : n === 2 ? 'درسان' : n <= 10 ? `${arDigits(n)} دروس` : `${arDigits(n)} درسًا`);

// الصفحة الأولى: بطاقة لكل صف. الضغط عليها يفتح #g4 مثلًا فتظهر فصول ذلك الصف ودروسه
const picker = [...grades]
  .map(([id, g]) => `<a class="tile grade" href="#${id}" style="--c:${g.color}"><b>${esc(g.name)}</b><small>${esc(g.sub)}</small></a>`)
  .join('\n');
const sections = [...grades].map(
  ([id, g]) =>
    `<section id="${id}" class="lessons" hidden style="--c:${g.color}">\n<a class="back" href="#">الفصول</a>\n<h2>${esc(g.name)}</h2>\n` +
    `<nav class="terms" aria-label="الفصل الدراسي"><a href="#${id}/1">الفصل الدراسي الأول</a><a href="#${id}/2">الفصل الدراسي الثاني</a></nav>\n` +
    g.terms
      .map(
        (chapters, i) =>
          `<div data-term="${i + 1}" data-n="${chapters.size}" hidden>\n` +
          ([...chapters].map(([ch, links]) => `<h3>${esc(ch)}</h3>\n<div class="grid">\n${links.join('\n')}\n</div>`).join('\n') || '<p class="none">لا دروس هنا بعد.</p>') +
          '\n</div>',
      )
      .join('\n') +
    `\n</section>`,
);

// شكل التصميم الجديد: أبيض، حبر داكن، خط النسخ، شريط رأس فاتح بخط تحته، وبطاقات رمادية بشريط ملوّن على حافتها
writeFileSync(
  path.join(dist, 'index.html'),
  `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>دروس الرياضيات التفاعلية</title>
<style>
${fonts}
:root { --ink: #0b1226; --muted: #4a5568; --band: #eceff4; --band-line: #c3c8d1; --tile: #f5f6f8; --gold: #a87000;
  --body: "Noto Naskh Arabic", "Geeza Pro", serif; color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; background: #fff; color: var(--ink); font-family: var(--body); font-size: 18px; line-height: 1.7; }
header { position: sticky; inset-block-start: 0; z-index: 2; background: #fff; padding: 30px max(12px, env(safe-area-inset-right, 0px)) 0; }
/* الشريط نازل عن حافة الشاشة، فلا يلتصق بأعلاها في ملء الشاشة */
header .in { max-width: 1040px; margin-inline: auto; padding: 8px; border-radius: 20px; background: var(--ink); }
header nav { display: flex; gap: 8px; }
header a { flex: 1; display: grid; place-items: center; min-height: 56px; padding: 8px 10px 4px; border-radius: 12px; color: #fff; font-size: 1.3rem; font-weight: 700; text-align: center; line-height: 1.3; }
header a:hover { background: #26304a; }
header a[aria-current] { background: #fff; color: var(--ink); }
header a:focus-visible { outline-color: #ffd166; }
header button { flex: none; display: grid; place-items: center; width: 56px; border: 0; border-radius: 12px; background: none; color: #fff; cursor: pointer; }
header button:hover { background: #26304a; }
header button:focus-visible { outline-color: #ffd166; }
header button svg { width: 26px; height: 26px; }
@media (max-width: 900px) { header button { display: none !important; } }
main { max-width: 1064px; margin-inline: auto; padding: 28px 12px 48px; }
section { scroll-margin-block-start: 130px; }
[hidden] { display: none !important; }
a { color: inherit; text-decoration: none; }
a:focus-visible { outline: 4px solid var(--ink); outline-offset: 3px; }
/* البطاقة الواحدة: رمادية فاتحة، وشريط سميك بلونها على حافتها، كأقسام غلاف الدرس */
.tile { position: relative; display: flex; flex-direction: column; justify-content: center; gap: 2px; padding-block: 18px; padding-inline: 34px 20px; border-radius: 16px; background: var(--tile); }
.tile::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: 12px; border-start-start-radius: 16px; border-end-start-radius: 16px; background: var(--c, var(--ink)); }
.tile:hover { background: #eceef2; }
.tile b { font-weight: 700; line-height: 1.5; }
.tile small { color: var(--muted); font-weight: 600; font-size: 1rem; }
#today { margin-block-end: 28px; }
#today h2 { margin: 0 0 10px; font-size: 1.6rem; }
#today h2 small { margin-inline-start: 12px; color: var(--muted); font-size: 1rem; font-weight: 600; }
.tlist { display: grid; gap: 8px; }
.trow { display: grid; grid-template-columns: 36px 64px 104px 1fr auto; align-items: center; gap: 12px; padding: 10px 16px; border-radius: 14px; background: var(--kt, var(--tile)); }
.trow[data-c="g2:0"] { --k: #43751c; --kt: #edf6e4; }
.trow[data-c="g4:0"] { --k: #1554b8; --kt: #e6eefb; }
.trow[data-c="g4:1"] { --k: #b93a12; --kt: #fdece5; }
.trow b { color: var(--k); font-weight: 700; }
.trow .tn { font-size: 1.3rem; font-weight: 700; }
.trow .acts { display: flex; gap: 8px; }
.trow .go, .trow button { padding: 6px 16px 2px; border: 2px solid var(--k); border-radius: 999px; background: #fff; color: var(--k); font: inherit; font-weight: 700; cursor: pointer; }
.trow .go { background: var(--k); color: #fff; }
.trow .go, .trow button { white-space: nowrap; }
.trow .tt, .trow small { color: var(--muted); font-weight: 600; }
.trow .tw { font-weight: 600; }
.trow small { margin-inline-start: 10px; font-size: .95rem; }
.toff { margin: 10px 0 0; color: var(--muted); font-weight: 600; }
@media (max-width: 900px) { header { padding-block-start: 12px; } }
@media (max-width: 560px) { header nav { gap: 2px; } header a { padding-inline: 2px; font-size: 1rem; } .trow { grid-template-columns: 24px 52px 1fr; } .trow .acts { grid-column: 1 / -1 !important; } .trow .tw, .trow .acts { grid-column: 3; } }
#picker h2 { margin: 0 0 14px; font-size: 1.6rem; }
.grades { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; }
.grade { min-height: 140px; }
.grade b { font-size: 2rem; }
.back { display: inline-flex; align-items: center; gap: 8px; height: 44px; margin-block-end: 12px; padding: 0 18px; border-radius: 999px; background: var(--band); font-weight: 700; }
.back::before { content: "→"; }
.back:hover { background: #e1e5ec; }
.terms { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 12px; }
.terms a { padding: 8px 22px; border-radius: 999px; background: var(--band); font-weight: 700; }
.terms a[aria-current] { background: var(--ink); color: #fff; }
.none { margin: 26px 0; color: var(--muted); font-weight: 600; }
.lessons h2 { margin: 0; font-size: 2rem; line-height: 1.5; }
h3 { margin: 26px 0 10px; color: var(--muted); font-size: 1.15rem; font-weight: 700; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 12px; }
.lesson { display: flex; align-items: center; gap: 16px; padding: 12px 16px; border-radius: 16px; background: var(--tile); }
.lesson:hover { background: #eceef2; }
.num { flex: none; display: grid; place-items: center; min-width: 64px; height: 48px; padding: 6px 12px 0; border-radius: 999px; background: var(--c); color: #fff; font-size: 1.35rem; font-weight: 700; line-height: 1; }
.t { display: flex; flex-direction: column; min-width: 0; }
.t b { font-size: 1.3rem; font-weight: 700; line-height: 1.5; }
.t small { color: var(--muted); font-weight: 600; font-size: .95rem; }
</style>
</head>
<body>
<header><nav class="in" aria-label="أقسام الموقع">
<a href="#" data-v="">الفصول</a>
<a href="#day" data-v="day">مهام اليوم</a>
<a href="plan.html#week">الجدول</a>
<a href="plan.html#term">الخطة</a>
<a href="record.html">الكشف</a>
<button id="full" aria-label="ملء الشاشة" title="ملء الشاشة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
</nav></header>
<main>
<section id="today" hidden aria-label="مهام اليوم"><p class="none">لا حصص هنا بعد. اكتب جدولك من <a href="plan.html#table">الجدول</a>.</p></section>
<div id="picker">
<h2>الفصول</h2>
<div class="grades">
${picker}
</div>
</div>
${sections.join('\n')}
</main>
<script>
// بداية الفصل الدراسي الثاني من إعدادات الكشف إن وُجدت
function secondStarted() {
  let from = '2027-01-17';
  try {
    const t = JSON.parse(localStorage.getItem('record')).terms.map((x) => x.p[0].from).sort();
    if (t[1]) from = t[1];
  } catch {}
  return Date.now() >= new Date(from + 'T00:00').getTime();
}
// يعرض دروس الصف الذي في الرابط (#g4، أو #g4/2 لدروس الفصل الثاني)، أو بطاقات الصفوف إن لم يكن فيه صف. زر الرجوع في المتصفح يعمل لأن الصف في الرابط
function show() {
  const [id, want] = decodeURIComponent(location.hash.slice(1)).split('/');
  let found = false;
  for (const s of document.querySelectorAll('section.lessons')) {
    s.hidden = s.id !== id;
    if (s.id !== id) continue;
    found = true;
    // بلا اختيار: الفصل الذي نحن فيه، إن كانت له دروس
    const has = (t) => s.querySelector('[data-term="' + t + '"]').dataset.n !== '0';
    const term = want || (has(2) && (secondStarted() || !has(1)) ? '2' : '1');
    for (const x of s.querySelectorAll('[data-term]')) x.hidden = x.dataset.term !== term;
    for (const a of s.querySelectorAll('.terms a')) a.hash === '#' + id + '/' + term ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  }
  const day = id === 'day';
  document.getElementById('picker').hidden = found || day;
  document.getElementById('today').hidden = !day;
  for (const a of document.querySelectorAll('header a[data-v]')) (a.dataset.v === 'day') === day ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  window.scrollTo(0, 0);
}
addEventListener('hashchange', show);
show();
</script>
${lessonMap()}
<script>${todayJs}</script>
</body>
</html>
`,
);
console.log(`✓ dist/index.html (${built.length} درس في ${grades.size} صف)`);
