import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { clock, num } from '../digits';
import { isMuted } from '../sound';
import { useRemoteWidget } from './Primary';

/* ---------- مقطع فكرة الدرس: مشهد متحرك قصير يُرسم من الزمن t ---------- */

/** مساحة الرسم داخل المقطع؛ المشهد يُكتب بهذه الإحداثيات ويتّسع مع الشاشة */
export const CLIP_W = 1400;
export const CLIP_H = 520;

export const ease = (x: number) => {
  x = Math.max(0, Math.min(1, x));
  return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
};
/** صفر قبل a، واحد بعد b، وانتقال ناعم بينهما */
export const tw = (t: number, a: number, b: number) => ease((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** شفافية عنصر يظهر عند a ويختفي عند b */
export const fade = (t: number, a: number, b = Infinity, f = 0.5) => Math.min(tw(t, a, a + f), 1 - tw(t, b - f, b));

/** قطاع دائري: الزوايا بالدرجات باتجاه عقارب الساعة من الأعلى */
export function sector(cx: number, cy: number, a0: number, a1: number, r: number) {
  if (r < 1) return '';
  const p = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${cx + r * Math.sin(a)},${cy - r * Math.cos(a)}`;
  };
  return `M${cx},${cy} L${p(a0)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)} Z`;
}

/** طالب: رأس وكتفان، مركزه (x, y) */
export function Person({ x, y, s = 1, fill, label, labelOpacity = 1 }: { x: number; y: number; s?: number; fill: string; label?: string; labelOpacity?: number }) {
  if (s < 0.02) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-30,40 Q-30,4 0,4 Q30,4 30,40 Z" fill={fill} stroke="var(--ink)" strokeWidth={3} />
      <circle cy={-20} r={20} fill={fill} stroke="var(--ink)" strokeWidth={3} />
      {label && (
        <text y={80} fontSize={26} textAnchor="middle" opacity={labelOpacity}>
          {label}
        </text>
      )}
    </g>
  );
}

/** بطاقة نص داخل المشهد */
export function ClipCard({ x, y, w, h, op = 1, color = 'var(--hl)', children }: { x: number; y: number; w: number; h: number; op?: number; color?: string; children: ReactNode }) {
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={22} fill="var(--paper)" stroke={color} strokeWidth={4} />
      {children}
    </g>
  );
}

/** كسر عمودي داخل SVG */
export function SvgFrac({ x, y, n, d, size = 44, color = 'var(--ink)' }: { x: number; y: number; n: number; d: number; size?: number; color?: string }) {
  return (
    <g>
      <text x={x} y={y - size * 0.2} fontSize={size} textAnchor="middle" fill={color}>
        {num(n)}
      </text>
      <rect x={x - size * 0.4} y={y - 2} width={size * 0.8} height={4} fill={color} />
      <text x={x} y={y + size * 0.85} fontSize={size} textAnchor="middle" fill={color}>
        {num(d)}
      </text>
    </g>
  );
}

/** عنوان افتتاحي يظهر في أول المقطع ثم يختفي عند until */
export function ClipTitle({ t, title, q, until = 4.2, size = 80 }: { t: number; title: string; q: string; until?: number; size?: number }) {
  const op = 1 - tw(t, until - 0.5, until);
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      <text x={CLIP_W / 2} y={200} fontSize={size} textAnchor="middle" fill="var(--rule)" style={{ fontFamily: 'var(--display)' }}>
        {title}
      </text>
      {/^[٠-٩+−×÷=\s]+$/.test(q) ? (
        // جملة عددية: كل جزء في مكانه، فلا يقلب سفاري ترتيبها ولا تتداخل أرقامها
        <SvgEq x={CLIP_W / 2} y={310} size={44} parts={q.split(/\s+/).filter(Boolean)} />
      ) : (
        <text x={CLIP_W / 2} y={310} fontSize={40} textAnchor="middle" direction="rtl">
          {q}
        </text>
      )}
    </g>
  );
}

export type EqPart = number | string | { v: number | string; color?: string; box?: boolean; op?: number };

/**
 * جملة عددية تُقرأ من اليمين كما في الكتاب: ١٠ − ٣ = ٧.
 * كل جزء يوضع في مكانه بنفسه، فلا يغيّر اتجاه النص ترتيب الأعداد.
 * show: كم جزءًا يظهر (من اليمين)، للإظهار التدريجي.
 */
export function SvgEq({ x, y, parts, size = 64, show = Infinity, color = 'var(--ink)' }: { x: number; y: number; parts: EqPart[]; size?: number; show?: number; color?: string }) {
  const items = parts.map((p) => {
    const o = typeof p === 'object' ? p : { v: p };
    const s = typeof o.v === 'number' ? num(o.v) : o.v;
    const w = o.box ? size * 1.25 : /[٠-٩]/.test(s) ? s.length * size * 0.58 : size * 0.7;
    return { ...o, s, w };
  });
  const gap = size * 0.28;
  const total = items.reduce((a, it) => a + it.w, 0) + gap * (items.length - 1);
  let edge = x + total / 2; // يبدأ من اليمين
  return (
    <g>
      {items.map((it, i) => {
        const cx = edge - it.w / 2;
        edge -= it.w + gap;
        const op = Math.max(0, Math.min(1, show - i)) * (it.op ?? 1);
        if (op <= 0.01) return null;
        return (
          <g key={i} opacity={op}>
            {it.box && <rect x={cx - it.w / 2} y={y - size * 0.95} width={it.w} height={size * 1.25} rx={10} fill="var(--paper)" stroke={it.color ?? 'var(--hl)'} strokeWidth={4} />}
            <text x={cx} y={y} fontSize={size} textAnchor="middle" fill={it.color ?? color}>
              {it.s}
            </text>
          </g>
        );
      })}
    </g>
  );
}

const widths = new Map<string, number>();
let ruler: CanvasRenderingContext2D | null = null;
/** عرض النص بخط المقطع، بمقاس ١٠٠ */
function textWidth(s: string) {
  const family = getComputedStyle(document.querySelector('.clip-scene') ?? document.body).getPropertyValue('--body').trim() || 'sans-serif';
  const key = `${document.fonts.status}|${family}|${s}`;
  let w = widths.get(key);
  if (w === undefined) {
    ruler ??= document.createElement('canvas').getContext('2d')!;
    ruler.font = `800 100px ${family}`;
    ruler.direction = 'rtl';
    w = ruler.measureText(s).width;
    widths.set(key, w);
  }
  return w;
}

/**
 * سطر فيه كلام وأعداد وإشارات: «نجمع: ٨١ + ٢٧٠ = ٣٥١»، متوسط عند x.
 * كل عدد وكل إشارة في نص مستقل من اليمين، لأن سفاري يراكب الأعداد إذا كانت المعادلة نصًّا واحدًا داخل SVG.
 */
export function SvgLine({ x, y, size = 40, fill, op, children }: { x: number; y: number; size?: number; fill?: string; op?: number; children: string }) {
  const parts: { s: string; word: boolean; tight?: boolean }[] = [];
  for (const s of children.trim().split(/\s+/)) {
    const word = !/[٠-٩+−×÷=<>≤≥△؟✓]/.test(s);
    const last = parts[parts.length - 1];
    if (word && last?.word) last.s += ` ${s}`; // الكلمات المتتالية تبقى نصًّا واحدًا
    else {
      // علامة الترقيم بعد العدد في نص مستقل ملاصق له، للسبب نفسه
      const m = /^(.*[٠-٩])([:،؛؟])$/.exec(s);
      parts.push({ s: m ? m[1] : s, word });
      if (m) parts.push({ s: m[2], word: false, tight: true });
    }
  }
  const gaps = parts.map((p, i) => (i === 0 ? 0 : size * (p.tight ? 0.04 : 0.28)));
  const ws = parts.map((p) => (textWidth(p.s) * size) / 100);
  let edge = x + ([...ws, ...gaps].reduce((a, b) => a + b, 0)) / 2;
  return (
    <g opacity={op}>
      {parts.map((p, i) => {
        edge -= gaps[i];
        const cx = edge - ws[i] / 2;
        edge -= ws[i];
        return (
          <text key={i} x={cx} y={y} fontSize={size} textAnchor="middle" direction="rtl" fill={fill}>
            {p.s}
          </text>
        );
      })}
    </g>
  );
}

/** مكعب مربع؛ crossed يشطبه بخط مائل */
export function Cube({ x, y, s = 44, color, op = 1, crossed = 0 }: { x: number; y: number; s?: number; color: string; op?: number; crossed?: number }) {
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={6} fill={color} stroke="var(--ink)" strokeWidth={2.5} />
      {crossed > 0 && <line x1={x - s * 0.6} y1={y + s * 0.6} x2={x - s * 0.6 + s * 1.2 * crossed} y2={y + s * 0.6 - s * 1.2 * crossed} stroke="var(--bad)" strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
}

/** **كلمة** تُبرز في النص المرافق */
export const rich = (s: string) => s.split('**').map((p, i) => (i % 2 ? <b key={i}>{p}</b> : <Fragment key={i}>{p}</Fragment>));
const plain = (s: string) => s.replace(/\*\*/g, '');
const mmss = (s: number) => clock(Math.floor(s));

/** صوت جملة واحدة من النص المرافق: الملف ومدته بالثواني (يولّدهما scripts/voice.mjs) */
export interface VoiceLine {
  src: string;
  d: number;
}

/*
 * عنصر صوت واحد لكل الصفحة: Safari على الآيباد لا يسمح بتشغيل الصوت إلا بعد لمسة،
 * فيُفتح هذا العنصر مرة واحدة مع أول لمسة، ويبقى مفتوحًا حتى لو شُغّل المقطع بعدها من الجوال.
 */
let shared: HTMLAudioElement | null = null;
/** ملف WAV صامت فارغ لفتح عنصر الصوت */
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
function voiceAudio() {
  if (shared) return shared;
  shared = new Audio();
  shared.preload = 'auto';
  // يُشغَّل صوت صامت قصير ثم يُوقف، إلا إذا بدأ المقطع صوته في أثناء ذلك (أول ضغطة تكون غالبًا زر التشغيل نفسه)
  const unlock = () => {
    const a = shared!;
    if (a.src) return;
    a.src = SILENT;
    a.play()
      .catch(() => {})
      .finally(() => {
        if (a.src === SILENT) a.pause();
      });
  };
  // لوحة المفاتيح أو جهاز التقليب يكفيان أيضًا، فلا يلزم لمس السبورة قبل تشغيل المقطع من الجوال
  const once = () => {
    document.removeEventListener('pointerdown', once, true);
    document.removeEventListener('keydown', once, true);
    unlock();
  };
  document.addEventListener('pointerdown', once, true);
  document.addEventListener('keydown', once, true);
  return shared;
}

/* ---------- تنزيل الأصوات في الخلفية ---------- */

/** أصوات نزلت: مسار الملف ← عنوانه في الذاكرة، فتُقرأ بلا انتظار */
const ready = new Map<string, string>();
const asked = new Set<string>();
const queue: string[] = [];
let busy = 0;
const voiceSrc = (src: string) => ready.get(src) ?? src;

function pump() {
  while (busy < 4 && queue.length) {
    const src = queue.shift()!;
    busy++;
    fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => void ready.set(src, URL.createObjectURL(b)))
      // لم ينزل: يُطلب من مكانه حين يُقرأ
      .catch(() => {})
      .finally(() => {
        busy--;
        pump();
      });
  }
}

/** ينزّل أصوات الدرس بعد أن يفتح، بترتيب الشرائح */
export function preloadVoices(lines: (VoiceLine | null)[]) {
  // المفتوح من ملف على الجهاز لا يحتاج تنزيلًا (والمتصفح يمنع fetch فيه)
  if (typeof window === 'undefined' || !location.protocol.startsWith('http')) return;
  for (const l of lines) {
    if (!l || l.src.startsWith('data:') || asked.has(l.src)) continue;
    asked.add(l.src);
    queue.push(l.src);
  }
  if (document.readyState === 'complete') setTimeout(pump, 300);
  else window.addEventListener('load', () => setTimeout(pump, 300), { once: true });
}

/** أطول انتظار لصوت لم ينزل بعد (بالملّي ثانية)، ثم يكمل العرض بالنص */
const LOAD_WAIT = 5000;

export interface ClipTalk {
  line: number;
  talking: boolean;
  now: number;
}

/**
 * يقرأ ملف صوت قصيرًا (كلمة عدّ مثلًا) بعنصر الصوت المشترك، وينتهي الوعد حين ينتهي.
 * إن كان الصوت مكتومًا أو منعه المتصفح انتظر مدة الملف تقريبًا، فيبقى الإيقاع نفسه.
 */
export function speak(src: string, d = 0.8): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.webdriver) return Promise.resolve();
  const wait = () => new Promise<void>((r) => setTimeout(r, d * 1000));
  if (isMuted()) return wait();
  const a = voiceAudio();
  return new Promise<void>((r) => {
    let done = false;
    const fin = () => {
      if (done) return;
      done = true;
      a.removeEventListener('ended', fin);
      r();
    };
    a.addEventListener('ended', fin);
    let started = false;
    a.src = voiceSrc(src);
    // المدة تُحسب من بدء الصوت، فلا يسكت فم المتكلم قبل صوته إن تأخر التنزيل
    a.play()
      .then(() => {
        started = true;
        setTimeout(fin, d * 1000 + 600);
      })
      .catch(() => wait().then(fin));
    setTimeout(() => !started && fin(), d * 1000 + LOAD_WAIT);
  });
}
/** يوقف أي صوت قصير يُقرأ */
export const hush = () => shared?.pause();

export interface ClipProps {
  /** المدة بالثواني */
  duration: number;
  /** النص المرافق: [بداية بالثواني، نص]. **كلمة** تُبرز. */
  captions: [number, string][];
  /** المشهد عند اللحظة t، بإحداثيات CLIP_W × CLIP_H. talk: الجملة الحالية وهل صوتها يُقرأ الآن (لتحريك فم المتكلم)، وnow ساعة تتقدم ولو توقف t ينتظر الصوت */
  scene: (t: number, talk: ClipTalk) => ReactNode;
  /** صوت كل جملة من captions بالترتيب (null = بلا صوت) */
  voice?: (VoiceLine | null)[];
}

/**
 * لا يبدأ إلا إذا شغّله المعلم (من السبورة أو الجوال)، ويتوقف إذا غادر الشريحة.
 * أزرار التشغيل والإيقاف تظهر أيضًا في الجوال.
 */
export function Clip({ duration, captions, scene, voice }: ClipProps) {
  const root = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  // يعيد الرسم كل إطار ولو توقف t ينتظر نهاية الجملة، فيبقى فم المتكلم يتحرك
  const [, setTick] = useState(0);
  const playingRef = useRef(false);
  playingRef.current = playing;
  const tRef = useRef(0);
  tRef.current = t;
  /** الجملة المحمَّلة في عنصر الصوت الآن (-١ = لا شيء) */
  const spoken = useRef(-1);
  const askedAt = useRef(0);
  const audio = voice?.length ? voiceAudio() : null;
  /** ما دام صوت جملة يُقرأ، لا يتقدم المقطع إلى الجملة التالية حتى ينتهي */
  const speaking = () =>
    !!audio && spoken.current >= 0 && !audio.paused && !audio.ended && !audio.error && (audio.readyState > 2 || performance.now() - askedAt.current < LOAD_WAIT);
  useEffect(() => {
    if (voice) preloadVoices(voice);
  }, [voice]);

  // لا يبدأ إلا بضغطة من المعلم، ويتوقف إذا غادر الشريحة
  useEffect(() => {
    const sec = root.current?.closest('section.slide');
    if (!sec) return;
    const mo = new MutationObserver(() => !sec.classList.contains('active') && setPlaying(false));
    mo.observe(sec, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      let next = Math.min(duration, tRef.current + (now - last) / 1000);
      if (speaking()) next = Math.min(next, (captions[spoken.current + 1]?.[0] ?? duration) - 0.001);
      last = now;
      setT(next);
      setTick((k) => k + 1);
      if (next >= duration) setPlaying(false);
      else raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, duration]);

  let ci = 0;
  captions.forEach(([s], i) => t >= s && (ci = i));

  // صوت الجملة الحالية: يبدأ مع ظهورها، ويتوقف مع الإيقاف
  useEffect(() => {
    if (!audio) return;
    const line = voice?.[ci];
    if (!playing || !line || isMuted()) {
      audio.pause();
      if (!line) spoken.current = -1;
      return;
    }
    const offset = tRef.current - captions[ci][0];
    if (spoken.current !== ci) {
      spoken.current = ci;
      askedAt.current = performance.now();
      audio.src = voiceSrc(line.src);
      if (offset > 0.3 && offset < line.d) audio.currentTime = offset;
      if (offset >= line.d) return;
    }
    if (audio.paused && !audio.ended) {
      const src = audio.src;
      audio.play().catch(() => {
        // منعه المتصفح (لم تُلمس الصفحة بعد): يُعاد مع أول لمسة أو مفتاح والمقطع ما زال يعمل
        const retry = () => {
          document.removeEventListener('pointerdown', retry, true);
          document.removeEventListener('keydown', retry, true);
          if (audio.src === src && playingRef.current && audio.paused) audio.play().catch(() => {});
        };
        document.addEventListener('pointerdown', retry, true);
        document.addEventListener('keydown', retry, true);
      });
    }
  }, [playing, ci]);
  // عند مغادرة الشريحة أو إزالة المقطع
  useEffect(() => () => audio?.pause(), []);

  const toggle = () => {
    if (!playing && tRef.current >= duration) setT(0);
    setPlaying(!playing);
  };
  const restart = () => {
    spoken.current = -1;
    setT(0);
    setPlaying(true);
  };
  const seek = (v: number) => {
    spoken.current = -1;
    audio?.pause();
    setT(Math.max(0, Math.min(duration, v)));
  };

  const cap = captions[ci]?.[1] ?? '';
  const line = voice?.[ci];
  const talk: ClipTalk = {
    line: ci,
    // بالصوت: ما دام يُقرأ. بلا صوت أو مكتومًا: أول ثانيتين من الجملة تقريبًا
    talking: playing && (audio && line && !isMuted() ? speaking() : t - captions[ci][0] < (line?.d ?? 2)),
    now: typeof performance !== 'undefined' ? performance.now() / 1000 : 0,
  };
  const ended = t >= duration;

  useRemoteWidget(
    () => ({
      title: 'مقطع فكرة الدرس',
      info: plain(cap) || (ended ? 'انتهى المقطع' : ''),
      steppers: [],
      buttons: [
        { key: 'play', label: playing ? 'إيقاف المقطع' : ended ? 'إعادة المقطع' : 'تشغيل المقطع', on: true },
        { key: 'restart', label: 'من البداية' },
      ],
    }),
    (k) => (k === 'play' ? toggle() : k === 'restart' && restart()),
    [playing, ci, ended],
  );

  return (
    <div className="clip" ref={root}>
      <div className="clip-scene">
        <svg viewBox={`0 0 ${CLIP_W} ${CLIP_H}`} aria-hidden="true">
          {scene(t, talk)}
        </svg>
        {!playing && t === 0 && (
          <button className="clip-big" aria-label="تشغيل المقطع" onClick={(e) => (e.currentTarget.blur(), toggle())}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5 L8 19 L19 12 Z" fill="currentColor" />
            </svg>
          </button>
        )}
      </div>
      <div className="clip-cap" key={ci}>
        <span>{rich(cap)}</span>
      </div>
      <div className="clip-bar">
        <button className="btn primary" onClick={(e) => (e.currentTarget.blur(), toggle())}>
          {playing ? 'إيقاف' : ended ? 'إعادة' : 'تشغيل'}
        </button>
        <button className="btn" onClick={(e) => (e.currentTarget.blur(), restart())}>
          من البداية
        </button>
        <div
          className="clip-track"
          role="slider"
          aria-label="موضع المقطع"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={Math.round(t)}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            seek(((r.right - e.clientX) / r.width) * duration);
          }}
        >
          <div className="clip-fill" style={{ inlineSize: `${(t / duration) * 100}%` }} />
        </div>
        <span className="clip-time">
          {mmss(t)} / {mmss(duration)}
        </span>
      </div>
    </div>
  );
}
