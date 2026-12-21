// بناء النشر في GitHub: يبدأ من دروس آخر نشر (محفوظة في ذاكرة GitHub المؤقتة) ويبني ما تغيّر فقط،
// فينتهي في ثوانٍ حين يتغيّر درس واحد. يبني كل الدروس إن تغيّر المحرك أو لم توجد نسخة سابقة.
// dist/.commit: آخر commit بُنيت منه الدروس.
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { findLessons, root } from './lessons.mjs';

const stamp = path.join(root, 'dist', '.commit');
const sh = (cmd) => execSync(cmd, { cwd: root, encoding: 'utf8' }).trim();
const build = (args) => {
  const r = spawnSync('node', ['scripts/build.mjs', ...args], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

/** الدروس التي تغيّرت منذ النسخة السابقة، أو null إن لزم بناء كل شيء */
function changedLessons() {
  if (!existsSync(stamp)) return null;
  let files;
  try {
    files = sh(`git diff --name-only ${readFileSync(stamp, 'utf8').trim()} HEAD`).split('\n').filter(Boolean);
  } catch {
    return null;
  }
  const every = findLessons();
  const lessons = new Set();
  for (const f of files) {
    if (/\.md$/.test(f) || /^(shots|\.impeccable|\.claude|tests)\//.test(f)) continue;
    const l = every.find((x) => f.startsWith(`lessons/${x}/`));
    // ملف خارج الدروس (المحرك، الإعدادات) أو درس حُذف: كل شيء من جديد
    if (!l) return null;
    lessons.add(l);
  }
  return [...lessons];
}

const lessons = changedLessons();
if (!lessons) {
  console.log('بناء كل الدروس');
  build([]);
} else if (lessons.length) {
  console.log(`بناء ما تغيّر فقط (${lessons.length}): ${lessons.join('، ')}`);
  build(lessons.map((l) => `=${l}`));
} else console.log('لا دروس تغيّرت: النسخة السابقة كما هي');
writeFileSync(stamp, sh('git rev-parse HEAD'));
