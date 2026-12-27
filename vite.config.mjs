import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const root = path.dirname(fileURLToPath(import.meta.url));
/** رقم البناء: يقارن به الجوال والآيباد نسختيهما في التحكم من الجوال */
const BUILD = String(Date.now());

/** خطوط Fontsource تضم woff2 وwoff احتياطيًا؛ كل المتصفحات المستهدفة تقرأ woff2، فنحذف woff ليصغر الملف المضمَّن */
const woff2Only = {
  name: 'woff2-only',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('@fontsource') && id.endsWith('.css')) return code.replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, '');
  },
};

/**
 * الأصوات ملفات مستقلة في dist/audio/ لا داخل الدرس، فيفتح الدرس بلا انتظارها وتُنزَّل بعده (preloadVoices في Clip.tsx).
 * اسم الملف من محتواه: الصوت المتغيّر اسمه جديد، والمشترك بين الدروس ملف واحد.
 */
const voiceFiles = {
  name: 'voice-files',
  enforce: 'pre',
  apply: 'build',
  load(id) {
    if (!id.endsWith('.mp3')) return;
    const data = readFileSync(id);
    const name = `${createHash('sha1').update(data).digest('hex').slice(0, 16)}.mp3`;
    const dir = path.join(root, 'dist', 'audio');
    const file = path.join(dir, name);
    if (!existsSync(file)) {
      // عدة عمليات بناء تكتب معًا: يُكتب جانبًا ثم يُسمّى، فلا يُرى ملف ناقص
      mkdirSync(dir, { recursive: true });
      const tmp = `${file}.${process.pid}`;
      writeFileSync(tmp, data);
      renameSync(tmp, file);
    }
    return `export default ${JSON.stringify(`audio/${name}`)};`;
  },
};

/**
 * إعداد بناء درس واحد.
 * @param {string} lessonDir مسار الدرس داخل lessons/، مثل g4/ch3/3-4-line-graphs
 * @param {string} [outDir]
 * @returns {import('vite').InlineConfig}
 */
export function lessonConfig(lessonDir, outDir) {
  return {
    root,
    configFile: false,
    plugins: [woff2Only, voiceFiles, react(), viteSingleFile()],
    define: { __BUILD__: JSON.stringify(BUILD) },
    resolve: {
      alias: {
        '@engine': path.join(root, 'src/engine'),
        '@lesson': path.join(root, 'lessons', lessonDir, 'lesson.tsx'),
      },
    },
    build: {
      // السبورات الذكية في المدارس كثيرًا ما تعمل بنسخ قديمة من Chrome
      target: ['chrome87', 'safari14', 'firefox78', 'edge88'],
      cssTarget: ['chrome87', 'safari14'],
      outDir: outDir ?? path.join(root, '.lesson-build'),
      emptyOutDir: true,
      reportCompressedSize: false,
    },
    logLevel: 'warn',
  };
}

/**
 * صفحة بلا درس: نجم الأسبوع (stars.html) أو كشف المتابعة (record.html).
 * @param {string} outDir
 * @param {string} [page]
 * @returns {import('vite').InlineConfig}
 */
export function starsConfig(outDir, page = 'stars') {
  const c = lessonConfig('g4/ch3/3-4-line-graphs', outDir);
  return { ...c, build: { ...c.build, rollupOptions: { input: path.join(root, `${page}.html`) } } };
}

export default defineConfig(lessonConfig(process.env.LESSON ?? 'g4/ch3/3-4-line-graphs'));
