import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Checkbox } from '@base-ui/react/checkbox';
import { Collapsible } from '@base-ui/react/collapsible';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Drawer } from '@base-ui/react/drawer';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { SECTION_NAMES } from './sections';
import { clock, digits, duration, num } from './digits';
import { mark, newId, parseNum, taskName, TASKS, type RecordCmd } from './record';
import { CopyHome } from './components/Homework';
import { WhyBox } from './components/Why';
import { NumBox } from './components/NumBox';
import { PRESETS, SCALE_MAX, SCALE_MIN, SCALE_STEP } from './components/Timer';
import { copyText, MAX_MISTAKES, rankingText, rankRows, topRows } from './stars';
import { BUILD, remoteLink, type LinkStatus, type RemoteCmd, type RemoteState, type WheelMode } from './remote';
import { IconBoard, IconMark, IconNextRtl, IconPrevRtl, IconReset, IconTimer } from './components/icons';
import { RemoteChartCard } from './components/RemoteChartCard';
import { RemoteFamilyCard } from './components/RemoteFamilyCard';
import { RemoteWidgetCard } from './components/RemoteWidgetCard';

/*
 * شاشة التحكم على الجوال.
 * صفحة إعداد قبل الحصة (الفصل، وقت انتهاء الحصة، الفرق وتوزيع الطلاب)، ثم صفحة الدرس:
 * المعلومات في الأعلى، وفي الأسفل قرب الإبهام صف الأدوات (كل أداة تفتح لوحة خاصة بها) وشريط الأسهم.
 */

/** مواضع المؤقت على الشاشة: صفوف من الأعلى إلى الأسفل، وأعمدة من اليسار إلى اليمين كما تُرى الشاشة */
const SPOTS = [-1, 0, 1].flatMap((ay) => [-1, 0, 1].map((ax) => ({ ax, ay })));
const TEAM_OPTS = [0, 2, 3, 4];

type Sheet = 'teams' | 'wheel' | 'stars' | 'timer' | 'slides' | 'groups' | 'record' | null;

/* ---------- أيقونات الجوال ---------- */
const Svg = ({ children, w = 2 }: { children: ReactNode; w?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
/** سهمان مزدوجان للشريحة: في RTL «التالي» يشير إلى اليسار */
const IconSlideNext = () => (
  <Svg>
    <path d="M12 6l-6 6 6 6M19 6l-6 6 6 6" />
  </Svg>
);
const IconSlidePrev = () => (
  <Svg>
    <path d="M12 6l6 6-6 6M5 6l6 6-6 6" />
  </Svg>
);
/** عجلة جوائز: دائرة مقسومة ومؤشر في الأعلى، لا مقود سيارة */
const IconPrizeWheel = () => (
  <Svg w={1.8}>
    <circle cx="12" cy="13" r="8.5" />
    <path d="M12 13V4.5M12 13l7.4-4.2M12 13l7.4 4.2M12 13v8.5M12 13l-7.4 4.2M12 13L4.6 8.8" />
    <path d="M10.2 2h3.6L12 4.6z" fill="currentColor" />
  </Svg>
);
const IconTeams = () => (
  <Svg w={1.8}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5" />
    <circle cx="17" cy="9" r="2.4" />
    <path d="M16 14c2.4 0 4.1 1.6 4.6 4.2" />
  </Svg>
);
const IconRecord = () => (
  <Svg w={1.8}>
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M9 3h6v3H9zM8.5 13.5l2.5 2.5 4.5-5" />
  </Svg>
);
const IconList = () => (
  <Svg w={1.8}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1" fill="currentColor" />
    <circle cx="4.5" cy="12" r="1" fill="currentColor" />
    <circle cx="4.5" cy="18" r="1" fill="currentColor" />
  </Svg>
);
/** إعداد الحصة: ثلاثة منزلقات */
const IconGear = () => (
  <Svg w={1.8}>
    <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
    <circle cx="16" cy="6" r="2" />
    <circle cx="10" cy="12" r="2" />
    <circle cx="18" cy="18" r="2" />
  </Svg>
);
const IconBulb = () => (
  <Svg w={1.8}>
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
  </Svg>
);

/* ---------- وقت الحصة: يحفظه الجوال لليوم نفسه ---------- */
interface Timing {
  /** وقت انتهاء الحصة «HH:MM» كما اختاره المعلم */
  end: string;
  /** متى ضُغط «ابدأ الدرس» (ملّي ثانية) */
  start: number;
  day: string;
}
const today = () => new Date().toDateString();
function loadTiming(channel: string): Timing | null {
  try {
    const t = JSON.parse(localStorage.getItem(`remote:timing:${channel}`) ?? 'null') as Timing | null;
    return t && t.day === today() ? t : null;
  } catch {
    return null;
  }
}
function saveTiming(channel: string, t: Timing) {
  try {
    localStorage.setItem(`remote:timing:${channel}`, JSON.stringify(t));
  } catch {
    /* تجاهل */
  }
}
/** الحصة دائمًا ٤٠ دقيقة من «ابدأ الدرس» */
const LESSON_MIN = 40;
const lessonEnd = (t: Timing | null) => (t?.start ? t.start + LESSON_MIN * 60000 : null);
/** «٣٧:٠٥» دقائق وثوانٍ بأرقام هندية */
function mmss(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${num(Math.floor(s / 60))}:${num(s % 60).padStart(2, '٠')}`;
}
/** ساعة نهاية الحصة «٩:٤٥» */
function clockAt(ms: number) {
  const d = new Date(ms);
  return `${num(d.getHours() % 12 || 12)}:${num(d.getMinutes()).padStart(2, '٠')}`;
}
/** عدد الدقائق بالتمييز الصحيح: دقيقة، دقيقتين، ٣ دقائق، ١١ دقيقة */
function minutesAr(n: number) {
  if (n === 1) return 'دقيقة';
  if (n === 2) return 'دقيقتين';
  if (n >= 3 && n <= 10) return `${num(n)} دقائق`;
  return `${num(n)} دقيقة`;
}

/** «دقيقتان» في أول الجملة (مرفوعة)، وإلا كما في minutesAr */
const minutesNom = (n: number) => (n === 2 ? 'دقيقتان' : minutesAr(n));

/**
 * بطاقة الوقت: عدّ تنازلي لـ٤٠ دقيقة من «ابدأ الدرس»، والباقي من الفقرة الحالية، ووقت الشريحة حسب الخطة، ثم
 * الوقت الفعلي الذي مضى والباقي حتى نهاية الحصة، والفرق بين الخطة والفعلي: متأخر أو متقدم أو في الوقت.
 * الخطة تُوزَّع على الأربعين دقيقة.
 */
/* ---------- وقت كل فقرة: يحسبه الجوال من انتقال الشرائح، ويحفظه لليوم والدرس ---------- */
interface SecLog {
  day: string;
  lesson: string;
  start: number;
  /** الملّي ثانية التي قضيت في كل فقرة (قبل الفقرة الحالية) */
  ms: number[];
  /** الفقرة الحالية ومتى دخلناها */
  at: number;
  since: number;
}
interface SecFlash {
  name: string;
  actual: number;
  plan: number;
  next: string;
}
/** رقم فقرة الشريحة i في sections (آخر فقرة تبدأ قبلها) */
function secOf(sections: { first: number }[], i: number) {
  let k = 0;
  sections.forEach((s, j) => {
    if (s.first <= i) k = j;
  });
  return k;
}
/** دقائق الخطة لكل فقرة، مقيسة على الوقت المتاح فعلًا */
function secPlan(sections: { first: number }[], mins: number[], k: number) {
  const out = sections.map(() => 0);
  mins.forEach((m, i) => (out[secOf(sections, i)] += m * k));
  return out;
}
function loadSecLog(channel: string): SecLog | null {
  try {
    return JSON.parse(localStorage.getItem(`remote:secs:${channel}`) ?? 'null') as SecLog | null;
  } catch {
    return null;
  }
}
function saveSecLog(channel: string, l: SecLog) {
  try {
    localStorage.setItem(`remote:secs:${channel}`, JSON.stringify(l));
  } catch {
    /* تجاهل */
  }
}
/** معامل الخطة: الوقت المتاح فعلًا ÷ مجموع دقائق الخطة */
function planScale(timing: Timing | null, mins: number[]) {
  const planTotal = mins.reduce((a, b) => a + b, 0) || 1;
  const end = lessonEnd(timing);
  const live = !!end;
  return live ? (end! - timing!.start) / 60000 / planTotal : 1;
}
/** «متأخر دقيقتين» أو «متقدم ٣ دقائق» أو «في الوقت» */
function diffAr(actual: number, plan: number) {
  const d = Math.round(actual - plan);
  return d > 0 ? `متأخر ${minutesAr(d)}` : d < 0 ? `متقدم ${minutesAr(-d)}` : 'في الوقت';
}

/** حساب الفقرات: الخطة والفعلي لكل فقرة، والحالية تُحسب حتى الآن */
function SecTable({ sections, plan, log, now, cur }: { sections: { name: string }[]; plan: number[]; log: SecLog; now: number; cur: number }) {
  return (
    <details className="r2secs">
      <summary>حساب الفقرات</summary>
      <table>
        <thead>
          <tr>
            <th>الفقرة</th>
            <th>الخطة</th>
            <th>الفعلي</th>
            <th>الفرق</th>
          </tr>
        </thead>
        <tbody>
          {sections.map((s, i) => {
            const ms = (log.ms[i] ?? 0) + (i === log.at ? now - log.since : 0);
            const a = ms / 60000;
            const seen = ms > 15000;
            const d = Math.round(a - plan[i]);
            return (
              <tr key={i} className={i === cur ? 'cur' : ''}>
                <td>{s.name}</td>
                <td>{num(Math.max(1, Math.round(plan[i])))} د</td>
                <td>{seen ? `${num(Math.round(a))} د` : '—'}</td>
                <td className={seen && i !== cur ? (d > 0 ? 'late' : d < 0 ? 'early' : '') : ''}>{seen && i !== cur ? (d > 0 ? `+${num(d)}` : d < 0 ? `−${num(-d)}` : '٠') : ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </details>
  );
}

function TimeCard({ timing, mins, cur, sections, log, flash, onFlash }: { timing: Timing | null; mins: number[]; cur: number; sections: { name: string; first: number }[]; log: SecLog | null; flash: SecFlash | null; onFlash: () => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const planTotal = mins.reduce((a, b) => a + b, 0) || 1;
  const before = mins.slice(0, cur).reduce((a, b) => a + b, 0);
  const end = lessonEnd(timing);
  const live = !!end;
  // الدقائق المتاحة فعلًا، والخطة مقيسة عليها
  const period = live ? (end! - timing!.start) / 60000 : planTotal;
  const k = period / planTotal;
  const slide = Math.max(1, Math.round(mins[cur] * k));
  const planStart = before * k;
  const planEnd = (before + mins[cur]) * k;
  const actual = live ? (now - timing!.start) / 60000 : 0;
  const left = live ? Math.max(0, Math.round((end! - now) / 60000)) : 0;
  const late = live ? Math.round(actual - planEnd) : 0;
  const early = live ? Math.round(planStart - actual) : 0;
  const state = !live ? '' : late > 0 ? 'late' : early > 0 ? 'early' : 'ok';
  const plans = secPlan(sections, mins, k);
  const si = secOf(sections, cur);
  const secNow = log ? (log.ms[si] ?? 0) + (log.at === si ? now - log.since : 0) : 0;
  return (
    <div className={'r2clock' + (state ? ' ' + state : '')}>
      {flash && (
        <button className={'r2flash' + (flash.actual - flash.plan >= 0.5 ? ' late' : flash.plan - flash.actual >= 0.5 ? ' early' : '')} onClick={onFlash} aria-label="إغلاق">
          <b>
            انتهت «{flash.name}» في {flash.actual < 0.5 ? 'أقل من دقيقة' : minutesAr(Math.round(flash.actual))}
          </b>
          <span>
            الخطة {minutesAr(Math.max(1, Math.round(flash.plan)))}، {diffAr(flash.actual, flash.plan)}
          </span>
        </button>
      )}
      {live && (
        <div className={'r2count' + (end! - now <= 5 * 60000 ? ' low' : '')} aria-label="الباقي من الحصة">
          <small>باقٍ من الحصة</small>
          <b>{mmss(end! - now)}</b>
        </div>
      )}
      {live && log && sections.length > 1 && (() => {
        const secLeft = plans[si] * 60000 - secNow;
        return (
          <div className={'r2trow r2secrow' + (secLeft < 0 ? ' over' : '')}>
            <span>فقرة «{sections[si].name}»</span>
            <b>{secLeft >= 0 ? `باقٍ ${mmss(secLeft)}` : `زاد ${mmss(-secLeft)}`}</b>
          </div>
        );
      })()}
      <div className="r2trow">
        <span>هذه الشريحة: {minutesNom(slide)}</span>
        <small>
          حسب الخطة مضى {num(Math.round(planStart))} من {num(Math.round(period))} د
        </small>
      </div>
      {live ? (
        <>
          <div className="r2trow">
            <span>الوقت الفعلي: مضى {num(Math.round(actual))} د</span>
            <small>
              باقٍ {num(left)} د، تنتهي {clockAt(end!)}
            </small>
          </div>
          <div className="r2tstate">{state === 'late' ? `متأخر ${minutesAr(late)} عن الخطة` : state === 'early' ? `متقدم ${minutesAr(early)} على الخطة` : 'في الوقت حسب الخطة'}</div>
        </>
      ) : (
        <small className="r2thint">يبدأ العدّ (٤٠ دقيقة) حين تضغط «ابدأ الدرس» في صفحة الإعداد</small>
      )}
      {live && log && sections.length > 1 && <SecTable sections={sections} plan={plans} log={log} now={now} cur={si} />}
    </div>
  );
}

/** لوحة تنزلق من الأسفل فوق الدرس (Base UI Drawer): تُسحب إلى الأسفل لتُغلق، أو بزر ✕ */
function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Drawer.Portal>
        <Drawer.Backdrop className="r2back" />
        <Drawer.Viewport className="r2vp">
          <Drawer.Popup className="r2panel" dir="rtl">
            <span className="r2grip" />
            <Drawer.Content className="r2content">
              <header>
                <Drawer.Title className="r2ttl">{title}</Drawer.Title>
                <Drawer.Close className="r2x" aria-label="إغلاق">
                  ✕
                </Drawer.Close>
              </header>
              <div className="r2body">{children}</div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** اختيار واحد من عدة (Base UI ToggleGroup) */
function Segs({ label, value, items, onPick }: { label: string; value: string; items: { v: string; t: string }[]; onPick: (v: string) => void }) {
  return (
    <ToggleGroup className="r2segs" aria-label={label} value={[value]} onValueChange={(v) => v[0] !== undefined && onPick(v[0])}>
      {items.map((it) => (
        <Toggle key={it.v} value={it.v} className="r2seg">
          {it.t}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

/** قسم يُطوى ويُفتح (Base UI Collapsible) */
function Fold({ title, className, children }: { title: ReactNode; className?: string; children: ReactNode }) {
  return (
    <Collapsible.Root className={'r2more' + (className ? ' ' + className : '')}>
      <Collapsible.Trigger className="r2fold">
        <span>{title}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </Collapsible.Trigger>
      <Collapsible.Panel className="r2fpanel">{children}</Collapsible.Panel>
    </Collapsible.Root>
  );
}

/** ترتيب هذا الأسبوع حتى الآن: للمعلم على جواله فقط، لا يظهر على الشاشة */
function RemoteRanking({ list, title }: { list: NonNullable<RemoteState['stars']>['list']; title: string }) {
  const rows = rankRows(list.map(([name, stars, mistakes, absences, , cut, marks]) => ({ name, stars, mistakes, absences, cut, marks: !!marks })));
  const top = topRows(rows);
  const [copied, setCopied] = useState(false);
  if (!top.length) return null;
  const copy = async () => {
    if (await copyText(rankingText(rows, title))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  return (
    <details className="rrank">
      <summary>الترتيب حتى الآن (لك وحدك)</summary>
      <button className="r2btn" onClick={copy}>
        {copied ? 'نُسخ ✓' : 'نسخ نجوم الأسبوع'}
      </button>
      <ol>
        {top.map((r) => (
          <li key={r.name}>
            <b>{num(r.rank)}</b> {r.name} <small>المجموع {num(r.total)}</small>
          </li>
        ))}
      </ol>
    </details>
  );
}

/** نجم الأسبوع: إظهار اللوحة على الشاشة، ونجمة أو إكس لكل طالب؛ الضغط على الاسم يفتح حذف نجمة أو إكس */
function StarsSheet({ stars, klassName, send }: { stars: NonNullable<RemoteState['stars']>; klassName?: string; send: (c: RemoteCmd) => void }) {
  const [whyFor, setWhyFor] = useState<string | null>(null);
  return (
    <>
      {whyFor && <WhyBox name={whyFor} onPick={(why) => (send({ c: 'star', s: whyFor, d: -1, why }), setWhyFor(null))} onClose={() => setWhyFor(null)} />}
      <div className="r2line">
        <span>على الشاشة</span>
        <button className="r2btn" onClick={() => send({ c: 'stars', open: !stars.open })}>
          {stars.open ? 'إخفاء' : 'إظهار'}
        </button>
      </div>
      <Fold title="منصة الأسبوع الماضي">
        <div className="r2row">
          <button className="r2btn" onClick={() => send({ c: 'podium', a: 'open' })}>
            افتح المنصة
          </button>
          <button className="r2btn" onClick={() => send({ c: 'podium', a: 'next' })}>
            أظهر المركز التالي
          </button>
        </div>
      </Fold>
      <RemoteRanking list={stars.list} title={klassName ?? ''} />
      {stars.list.map(([name, st, mi, ab = 0]) => (
        <Collapsible.Root key={name} className="rstar">
          <div className="r2srow">
            <Collapsible.Trigger className="r2name">
              <b>{name}</b>
            </Collapsible.Trigger>
            <span className="r2cnt star">✓{num(st)}</span>
            <span className={'r2cnt bad' + (mi >= MAX_MISTAKES ? ' barred' : '')}>✕{num(mi)}</span>
            <button className="r2sq bad" aria-label={`إكس على ${name}`} onClick={() => setWhyFor(name)}>
              ✕
            </button>
            <button className="r2sq star" aria-label={`درجة لـ${name}`} onClick={() => send({ c: 'star', s: name, d: 1 })}>
              +١
            </button>
          </div>
          <Collapsible.Panel className="r2undo">
            <div>
              <span>درجات هذا الأسبوع: {num(st)}</span>
              <button className="r2sq" aria-label={`احذف درجة من ${name}`} disabled={!st} onClick={() => send({ c: 'starRemove', s: name, d: 1 })}>
                −
              </button>
            </div>
            <div>
              <span>
                الإكسات هذا الأسبوع: {num(mi)}
                {mi >= MAX_MISTAKES && ' (لا يدخل نجم الأسبوع)'}
              </span>
              <button className="r2sq" aria-label={`احذف إكس من ${name}`} disabled={!mi} onClick={() => send({ c: 'starRemove', s: name, d: -1 })}>
                −
              </button>
            </div>
            <div>
              <span>أيام الغياب هذا الأسبوع: {num(ab)}</span>
            </div>
          </Collapsible.Panel>
        </Collapsible.Root>
      ))}
    </>
  );
}

/**
 * الغياب: أسماء طلاب الفصل، ولمس الاسم يسجّله غائبًا اليوم (ولمسه ثانيةً يلغي ذلك).
 * الغائب اليوم لا يدخل العجلة ويبقى دوره حتى يرجع، ولا يأخذ درجة المجموعة، وغيابه بلا عذر ينقص درجة.
 */
/** عدد الغائبين اليوم في الفصل المختار */
const absentCount = (st: RemoteState) => (st.stars?.list ?? []).filter(([, , , , a]) => a).length;

function AbsentList({ stars, send }: { stars: NonNullable<RemoteState['stars']>; send: (c: RemoteCmd) => void }) {
  const away = stars.list.filter(([, , , , a]) => a).length;
  return (
    <>
      <p className="r2note">
        المس اسم الغائب. لا يدخل العجلة اليوم. الغائبون: {num(away)} من {num(stars.list.length)}
      </p>
      <div className="r2absent">
        {stars.list.map(([name, , , , a]) => (
          <button key={name} className={a ? 'on' : ''} aria-pressed={!!a} aria-label={`غائب اليوم: ${name}`} onClick={() => send({ c: 'absent', s: name })}>
            <b>{name}</b>
            <span>{a ? 'غائب' : 'حاضر'}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/** حال الواجب كما في الكشف؛ أول ضغطة تعني «لم يحلّه» لأنه الأكثر استعمالًا */
const HW_STATES: [value: number, text: string, cls: string][] = [[1, 'حلّه', ''], [0, 'لم يحلّه', 'no'], [0.5, 'ناقص', 'mid'], [-1, 'معفى', 'free']];
const OTHER = 'غيرها';
type RecTab = 'absent' | 'hw' | 'task' | 'bonus';
const REC_TABS: { v: RecTab; t: string }[] = [{ v: 'absent', t: 'الغياب' }, { v: 'hw', t: 'الواجب' }, { v: 'task', t: 'المهام' }, { v: 'bonus', t: 'إضافية' }];

/** الكشف: رصد اليوم للفصل المختار، ويُحفظ في كشف جهاز العرض مباشرة */
function RecordSheet({ st, send, tab, onTab }: { st: RemoteState; send: (c: RemoteCmd) => void; tab: RecTab; onTab: (t: RecTab) => void }) {
  const [title, setTitle] = useState('');
  const [taskKind, setTaskKind] = useState<string>(TASKS[0]);
  const [out, setOut] = useState('');
  const [who, setWho] = useState('');
  const [n, setN] = useState('');
  const [why, setWhy] = useState('');
  const [sure, setSure] = useState('');
  const stars = st.stars;
  const rec = st.record;
  if (!stars?.list.length) return <p className="r2note">لا أسماء في هذا الفصل. أضفها من جهاز العرض، ثم اختر الفصل هنا.</p>;
  if (!rec) return <p className="r2note">أعد فتح الدرس على جهاز العرض ليظهر الكشف هنا.</p>;
  const go = (r: RecordCmd) => send({ c: 'record', r });
  const names = stars.list.map(([name]) => name);
  const items = rec.items.filter((i) => i.kind === tab);
  const max = parseNum(out);
  const extra = parseNum(n);
  const away = stars.list.flatMap(([name, , , , a], i) => (a ? [{ name, exc: !!rec.exc[i] }] : []));
  const remove = (id: string, name: string) =>
    sure === id ? (
      <button className="r2btn r2danger" onClick={() => { go({ a: 'drop', id }); setSure(''); }}>احذف «{name}» ودرجاته</button>
    ) : (
      <button className="r2link" onClick={() => setSure(id)}>حذف</button>
    );
  return (
    <>
      <Segs label="الرصد" value={tab} items={REC_TABS} onPick={(v) => onTab(v as RecTab)} />
      {rec.failed && <p className="rwarn">لم تُحفظ آخر درجة: ذاكرة المتصفح على جهاز العرض ممتلئة.</p>}
      {tab === 'absent' && (
        <>
          <AbsentList stars={stars} send={send} />
          {away.map((a) => (
            <div key={a.name} className="r2line">
              <span>{a.name}</span>
              <button className={'r2btn' + (a.exc ? ' on' : '')} aria-pressed={a.exc} aria-label={`غياب ${a.name} بعذر`} onClick={() => go({ a: 'excuse', s: a.name, on: !a.exc })}>
                بعذر
              </button>
            </div>
          ))}
        </>
      )}
      {tab === 'hw' && (
        <>
          {st.homeText && (
            <div className="r2hw">
              <pre>{st.homeText}</pre>
              <CopyHome className="r2btn" text={st.homeText} />
            </div>
          )}
          <p className="r2note">{items.length ? 'المس اسم الطالب لتغيير حاله.' : 'أضف واجب اليوم، فيُكتب لكل الحاضرين «حلّه»، ثم المس من لم يحلّه.'}</p>
          {items.map((i) => (
            <section key={i.id} className="r2item">
              <header>
                <b>{i.title}</b>
                <small>حلّه {num(i.m.filter((v) => v === 1).length)} من {num(names.length)}</small>
                {remove(i.id, i.title)}
              </header>
              <div className="r2absent">
                {names.map((s, x) => {
                  const at = Math.max(0, HW_STATES.findIndex(([v]) => v === i.m[x]));
                  const [, text, cls] = HW_STATES[at];
                  return (
                    <button key={s} className={cls} aria-label={`${i.title} ${s}: ${text}`} onClick={() => go({ a: 'set', id: i.id, s, v: HW_STATES[(at + 1) % HW_STATES.length][0] })}>
                      <b>{s}</b>
                      <span>{text}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
          <button className={'r2btn' + (items.length ? '' : ' r2pri')} onClick={() => go({ a: 'add', id: newId(), kind: 'hw', title: items.length ? `واجب ${num(items.length + 1)}` : 'واجب', out: 1 })}>
            {items.length ? 'أضف واجبًا آخر' : 'أضف واجب اليوم'}
          </button>
        </>
      )}
      {tab === 'task' && (
        <>
          {items.map((i) => (
            <section key={i.id} className="r2item">
              <header>
                <b>{i.title}</b>
                <small>من {mark(i.out)}</small>
                {remove(i.id, i.title)}
              </header>
              <button className="r2btn" onClick={() => go({ a: 'fill', id: i.id })}>الدرجة كاملة لمن لم تُكتب درجته</button>
              {names.map((s, x) => (
                <label key={s} className="r2line">
                  <span>{s}</span>
                  <NumBox value={i.m[x] ?? undefined} max={i.out} group={i.id} label={`${i.title} ${s}`} onSave={(v) => go({ a: 'set', id: i.id, s, ...(v === undefined ? {} : { v }) })} />
                </label>
              ))}
            </section>
          ))}
          <form
            className="r2form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!max) return;
              go({ a: 'add', id: newId(), kind: 'task', title: taskName(taskKind === OTHER ? '' : taskKind, title), out: max });
              setTitle('');
              setOut('');
            }}
          >
            <b>مهمة جديدة للفصل</b>
            <Segs label="نوع المهمة" value={taskKind} items={[...TASKS.map((t) => ({ v: t as string, t: t as string })), { v: OTHER, t: OTHER }]} onPick={(v) => setTaskKind(String(v))} />
            <input aria-label="موضوع المهمة" placeholder={taskKind !== OTHER ? 'الموضوع (اختياري)' : 'اسم المهمة'} value={title} maxLength={45} onChange={(e) => setTitle(digits(e.target.value))} />
            <input aria-label="من كم درجة" placeholder="من كم درجة؟" inputMode="decimal" value={out} onChange={(e) => setOut(digits(e.target.value))} />
            <button className="r2btn r2pri" disabled={!max}>أعطها للفصل</button>
          </form>
        </>
      )}
      {tab === 'bonus' && (
        <>
          <form
            className="r2form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!extra || !names.includes(who)) return;
              go({ a: 'bonus', id: newId(), s: who, n: extra, why });
              setWho('');
              setN('');
              setWhy('');
            }}
          >
            <b>درجة إضافية لطالب</b>
            <select aria-label="الطالب" value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="">اختر الطالب</option>
              {names.map((s) => <option key={s}>{s}</option>)}
            </select>
            <input aria-label="كم درجة" placeholder="كم درجة؟" inputMode="decimal" value={n} onChange={(e) => setN(digits(e.target.value))} />
            <input aria-label="السبب" placeholder="السبب (اختياري)" value={why} maxLength={60} onChange={(e) => setWhy(digits(e.target.value))} />
            <button className="r2btn r2pri" disabled={!extra || !names.includes(who)}>أضف الدرجة</button>
          </form>
          {rec.bonus.map((b) => (
            <div key={b.id} className="r2line">
              <span>{b.s}: +{mark(b.n)} {b.why}</span>
              <button className="r2btn" aria-label={`احذف درجة ${b.s} الإضافية`} onClick={() => go({ a: 'unbonus', id: b.id })}>حذف</button>
            </div>
          ))}
        </>
      )}
    </>
  );
}

/** المؤقت: يعدّ تنازليًا وحده من آخر حالة وصلت من الآيباد */
function TimerSheet({ t, at, send, fixed }: { t: RemoteState['timer']; at: number; send: (c: RemoteCmd) => void; /** التصميم الجديد: المؤقت في رأس الشاشة، فلا مكان ولا حجم يُغيَّر */ fixed?: boolean }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!t.run) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [t.run, at]);
  const left = t.run ? Math.max(0, Math.ceil(t.left - (now - at) / 1000)) : t.left;
  return (
    <div className="rtimer">
      <p className={'r2clock' + (left === 0 && t.show ? ' end' : '')}>{clock(t.show ? left : 0)}</p>
      <div className="rpresets">
        {PRESETS.map((sec) => (
          <button key={sec} className="r2btn" onClick={() => send({ c: 'timer', a: 'start', sec })}>
            {duration(sec)}
          </button>
        ))}
      </div>
      {t.show && (
        <>
          <div className="r2row">
            <button className="r2btn" onClick={() => send({ c: 'timer', a: 'add', sec: -10 })}>
              − ١٠ ث
            </button>
            <button className="r2btn" onClick={() => send({ c: 'timer', a: 'add', sec: 10 })}>
              + ١٠ ث
            </button>
          </div>
          <button className="r2btn r2pri" disabled={t.left === 0} onClick={() => send({ c: 'timer', a: 'toggle' })}>
            {t.run ? 'إيقاف مؤقت' : 'متابعة'}
          </button>
          <div className="r2line">
            <span>على الشاشة</span>
            <button className="r2btn" onClick={() => send({ c: 'timer', a: 'close' })}>
              إغلاق المؤقت
            </button>
          </div>
          {!fixed && (
          <Fold title="مكان المؤقت وحجمه" className="rtview">
            <div className="r2row">
              <button className="r2btn" disabled={(t.view?.s ?? 1) <= SCALE_MIN} onClick={() => send({ c: 'timerView', v: { s: (t.view?.s ?? 1) - SCALE_STEP } })}>
                تصغير −
              </button>
              <button className="r2btn" disabled={(t.view?.s ?? 1) >= SCALE_MAX} onClick={() => send({ c: 'timerView', v: { s: (t.view?.s ?? 1) + SCALE_STEP } })}>
                تكبير +
              </button>
            </div>
            <div className="rspots" role="group" aria-label="مكان المؤقت">
              {SPOTS.map((p) => {
                const on = Math.round(t.view?.ax ?? 0) === p.ax && Math.round(t.view?.ay ?? 0) === p.ay;
                return <button key={`${p.ax}${p.ay}`} className={on ? 'on' : ''} aria-label="ضع المؤقت هنا" onClick={() => send({ c: 'timerView', v: p })} />;
              })}
            </div>
          </Fold>
          )}
        </>
      )}
    </div>
  );
}

/** العجلة: الفصل، ومن خرجوا منها (مطويّة)، وخيار إخراج الاسم بعد ظهوره، والاسم الذي خرج، وزر الإدارة */
/** نهاية الحصة: ترتيب الفرق على الشاشة (بلا درجات)، ودرجة المشاركة التي أخذها كل حاضر مع مجموعته */
function TeamEnd({ st, send }: { st: RemoteState; send: (c: RemoteCmd) => void }) {
  if (st.teams.length < 2) return null;
  return (
    <>
      <button className="r2btn r2pri" onClick={() => send({ c: 'teamPodium', open: !st.teamPodium })}>
        {st.teamPodium ? 'إغلاق ترتيب الفرق' : 'أظهر الفائز على الشاشة'}
      </button>
      {!!st.stars?.list.length && (
        <div className="r2line">
          <span>{st.groupMarks ? 'أخذ كل حاضر درجة المشاركة' : 'درجة المشاركة لكل حاضر: مع أول نقطة لفريق'}</span>
          <button className="r2btn" onClick={() => send({ c: 'groupMarks', on: !st.groupMarks })}>
            {st.groupMarks ? 'إلغاء' : 'أعطها الآن'}
          </button>
        </div>
      )}
    </>
  );
}

function WheelSheet({ st, send }: { st: RemoteState; send: (c: RemoteCmd) => void }) {
  const out = st.wheelOut ?? [];
  const picked = st.stars?.list.find(([n]) => n === st.wheelResult);
  /** من بقي دوره في هذه الجولة، والغائب منهم محفوظ دوره */
  const left = (st.stars?.list ?? []).filter(([n, , , , a]) => !a && !out.includes(n)).map(([n]) => n);
  /* مع الفرق: الإجابة الصحيحة درجة للطالب ونقطة لفريقه معًا */
  const mode = st.teams.length > 0 ? (st.wheelMode ?? 'students') : 'none';
  const teamMode = mode === 'team' && st.teams.length > 1;
  const ti = mode === 'none'
    ? -1
    : teamMode
    ? st.teams.findIndex((t) => t.name === st.wheelResult)
    : picked && st.stars
    ? (st.teamOf?.[st.stars.list.indexOf(picked)] ?? -1)
    : -1;
  const team = ti >= 0 ? st.teams[ti] : undefined;
  const turns = st.wheelTeamTurns ?? [];
  return (
    <>
      {st.teams.length > 0 && (
        <Segs
          label="العجلة والفرق"
          value={mode}
          items={[
            ...(st.teams.length > 1 ? [{ v: 'team', t: 'الفريق كامل' }] : []),
            { v: 'students', t: 'أسماء الطلاب' },
            { v: 'none', t: 'بدون فرق' },
          ]}
          onPick={(v) => send({ c: 'wheelMode', m: v as WheelMode })}
        />
      )}
      {teamMode && turns.length > 0 && (
        <p className="r2note">
          خرجت في هذه الجولة: {turns.map((t) => st.teams[t]?.name).filter(Boolean).join('، ')}
        </p>
      )}
      {!teamMode && !!st.klasses?.length && <KlassPicker st={st} send={send} />}
      {mode === 'students' && !!st.klass && (
        <Segs
          label="من يدخل العجلة"
          value={String(st.wheelTeam ?? -1)}
          items={[{ v: '-1', t: 'الكل' }, ...st.teams.map((t, i) => ({ v: String(i), t: t.name }))]}
          onPick={(v) => send({ c: 'wheelTeam', t: Number(v) })}
        />
      )}
      {mode === 'students' && !!st.wheelRound?.length && (st.wheelTeam ?? -1) < 0 && (
        <p className="r2note">
          أخذت دورها في هذه الجولة: {st.wheelRound.map((t) => st.teams[t]?.name).filter(Boolean).join('، ')}
        </p>
      )}
      {!teamMode && !!st.klass && left.length > 0 && (st.wheelTeam ?? -1) < 0 && (
        <Fold
          className="r2out"
          title={
            <>
              باقي دورهم هذا الأسبوع <small>({num(left.length)})</small>
            </>
          }
        >
          <p className="r2note">{left.join('، ')}</p>
        </Fold>
      )}
      {!teamMode && out.length > 0 && (
        <Fold
          className="r2out"
          title={
            <>
              أخذوا دورهم <small>({num(out.length)})</small>
            </>
          }
        >
          <div className="r2chips">
            {out.map((n) => (
              <button key={n} className="r2chip" aria-label={`أرجِع ${n} إلى العجلة`} onClick={() => send({ c: 'wheelReturn', s: n })}>
                {n} ↩
              </button>
            ))}
          </div>
          <button className="r2link" onClick={() => send({ c: 'wheelRestore' })}>
            أرجِع الكل
          </button>
        </Fold>
      )}
      {!teamMode && !!st.klass && (
        <label className="r2check">
          <Checkbox.Root className="r2box" checked={st.wheelRemove ?? true} onCheckedChange={(on) => send({ c: 'wheelRemove', on })}>
            <Checkbox.Indicator className="r2tick">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8.5l3.2 3.2L13 4.5" />
              </svg>
            </Checkbox.Indicator>
          </Checkbox.Root>
          أخرِج الاسم من العجلة بعد ظهوره
        </label>
      )}
      {st.wheelResult && st.wheelResult !== '—' && (
        <div className="rpicked">
          <small>خرج الآن</small>
          <p className="wres">{st.wheelResult}</p>
          {!teamMode && picked && (
            <small>
              ✓ {num(picked[1])}، ✕ {num(picked[2])}
            </small>
          )}
        </div>
      )}
      {!teamMode && picked && (
        <div className="r2row r2answer" role="group" aria-label={`إجابة ${picked[0]}`}>
          {([[1, 'صحيحة +١'], [0.5, 'ناقصة +٠٫٥']] as const).map(([p, t]) => (
            <button key={p} className={'r2btn' + (st.wheelAnswer === p ? ' on' : '')} aria-pressed={st.wheelAnswer === p} onClick={() => send({ c: 'answer', s: picked[0], p })}>
              {t}
            </button>
          ))}
        </div>
      )}
      <div className="r2row">
        {team && teamMode && (
          <button className="r2btn rsup rtpoint" style={{ '--tc': team.color } as React.CSSProperties} aria-label={`نقطة لفريق ${team.name}`} onClick={() => send({ c: 'score', team: ti, d: 1 })}>
            + نقطة لفريق {team.name}
          </button>
        )}
        <button className="r2btn r2pri r2grow" onClick={() => send({ c: 'spin' })}>
          أدِر العجلة
        </button>
      </div>
      {st.wheel && (
        <button className="r2btn" onClick={() => send({ c: 'wheel', open: false })}>
          إغلاق العجلة
        </button>
      )}
    </>
  );
}

function KlassPicker({ st, send }: { st: RemoteState; send: (c: RemoteCmd) => void }) {
  return <Segs label="الفصل" value={st.klass ?? ''} items={st.klasses!.map((k) => ({ v: k.id, t: k.name }))} onPick={(id) => send({ c: 'klass', id })} />;
}

/** توزيع الطلاب على الفرق: عشوائيًا، أو بنقل طالب بالضغط على اسمه، وعرض الفرق على الشاشة */
function GroupsSheet({ st, send }: { st: RemoteState; send: (c: RemoteCmd) => void }) {
  const list = st.stars?.list ?? [];
  const of = st.teamOf ?? [];
  const n = st.teams.length;
  if (!st.klass || !list.length) return <p className="r2note">لا فصل مختار. أضف الفصل وأسماء طلابه من جهاز العرض، ثم اختره هنا.</p>;
  if (!n) return <p className="r2note">اختر عدد الفرق أولًا.</p>;
  return (
    <>
      <button className="r2btn" onClick={() => send({ c: 'teamsShuffle' })}>
        وزّع عشوائيًّا
      </button>
      {[...st.teams.map((_, i) => i), -1].map((ti) => {
        const names = list.filter((_, j) => (of[j] ?? -1) === ti).map(([nm]) => nm);
        if (ti < 0 && !names.length) return null;
        const t = st.teams[ti];
        return (
          <div key={ti} className="r2group" style={t ? ({ '--tc': t.color } as React.CSSProperties) : undefined}>
            <b>
              {t ? t.name : 'بلا فريق'} <small>{num(names.length)}</small>
            </b>
            <div className="r2chips">
              {names.map((nm) => (
                <button key={nm} className="r2chip" aria-label={`انقل ${nm} إلى الفريق التالي`} onClick={() => send({ c: 'teamMove', s: nm, team: (ti + 1) % n })}>
                  {nm}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <p className="r2note">اضغط اسمًا لنقله إلى الفريق التالي.</p>
      <button className={'r2btn' + (st.teamsShown ? ' on' : '')} onClick={() => send({ c: 'teamsShow', open: !st.teamsShown })}>
        {st.teamsShown ? 'إخفاء الفرق عن الشاشة' : 'اعرض الفرق على الشاشة'}
      </button>
    </>
  );
}

/** صفحة الإعداد قبل الحصة */
function Setup({ st, send, timing, onStart, onResume, onGroups, onRecord }: { st: RemoteState; send: (c: RemoteCmd) => void; timing: Timing | null; onStart: () => void; onResume: () => void; onGroups: () => void; onRecord: (t: RecTab) => void }) {
  const end = lessonEnd(timing);
  const running = !!end && end > Date.now();
  const of = st.teamOf ?? [];
  return (
    <div className="r2setup">
      <header>
        <h1>قبل الحصة</h1>
        <small>{st.lesson}</small>
      </header>
      {!!st.klasses?.length && (
        <section>
          <h2>الفصل</h2>
          <KlassPicker st={st} send={send} />
        </section>
      )}
      {!!st.stars?.list.length && (
        <section>
          <h2>الكشف</h2>
          <button className="r2btn r2absentbtn" onClick={() => onRecord('absent')}>
            تسجيل الغياب
            <small>{absentCount(st) ? `الغائبون اليوم: ${num(absentCount(st))}` : 'الكل حاضر'}</small>
          </button>
          <button className="r2btn r2absentbtn" onClick={() => onRecord('hw')}>
            الواجب والدرجات
            <small>{st.record?.items.some((i) => i.kind === 'hw') ? 'رُصد واجب اليوم' : ''}</small>
          </button>
        </section>
      )}
      <section>
        <h2>وقت الحصة</h2>
        <p className="r2tnote">{num(LESSON_MIN)} دقيقة تبدأ من «ابدأ الدرس»</p>
      </section>
      <section>
        <h2>عدد الفرق</h2>
        <Segs label="عدد الفرق" value={String(st.teams.length)} items={TEAM_OPTS.map((n) => ({ v: String(n), t: n ? num(n) : 'بدون' }))} onPick={(n) => send({ c: 'teamsN', n: Number(n) })} />
      </section>
      {st.teams.length > 0 && (
        <section>
          <h2>أسماء الفرق</h2>
          {st.teams.map((t, i) => (
            <label key={i} className="r2tname" style={{ '--tc': t.color } as React.CSSProperties}>
              <i />
              <input defaultValue={t.name} key={t.name} aria-label={`اسم الفريق ${num(i + 1)}`} onBlur={(e) => e.target.value.trim() && e.target.value !== t.name && send({ c: 'teamName', i, name: e.target.value })} />
              {!!st.klass && <small>{num(of.filter((x) => x === i).length)} طالب</small>}
            </label>
          ))}
          <button className="r2btn" onClick={onGroups}>
            توزيع الطلاب على الفرق
          </button>
        </section>
      )}
      {running ? (
        <>
          <button className="r2btn r2pri r2start" onClick={onResume}>
            متابعة الدرس
            <small>باقٍ {mmss(end! - Date.now())}</small>
          </button>
          <button className="r2btn r2restart" onClick={onStart}>
            ابدأ الدرس من جديد ({num(LESSON_MIN)} دقيقة)
          </button>
        </>
      ) : (
        <button className="r2btn r2pri r2start" onClick={onStart}>
          ابدأ الدرس
        </button>
      )}
    </div>
  );
}

export function RemoteApp({ channel }: { channel: string }) {
  const [st, setSt] = useState<RemoteState | null>(null);
  /** وقت وصول آخر حالة، ليعدّ المؤقت منه */
  const [stAt, setStAt] = useState(0);
  const [link, setLink] = useState<LinkStatus>({ direct: false, relay: false, limited: false, pending: 0, rtt: null, via: null });
  const online = link.direct || link.relay;
  const [waiting, setWaiting] = useState(false);
  const linkRef = useRef<ReturnType<typeof remoteLink> | null>(null);
  const gotState = useRef(false);
  /** الآيباد يعرض نسخة أقدم من الجوال */
  const [ipadOld, setIpadOld] = useState(false);
  const [phoneOld, setPhoneOld] = useState(false);
  /** آخر قائمة شرائح وصلت (لا تُرسل في كل رسالة) */
  const [titles, setTitles] = useState<[string, number][]>([]);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [recTab, setRecTab] = useState<RecTab>('absent');
  const openRecord = (t: RecTab) => {
    setRecTab(t);
    setSheet('record');
  };
  const [timing, setTiming] = useState<Timing | null>(() => loadTiming(channel));
  /** صفحة الإعداد تظهر أول مرة في اليوم، أو من زر الإعداد */
  const [setup, setSetup] = useState(() => !loadTiming(channel)?.start);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    document.title = 'التحكم بالدرس';
    document.body.classList.add('remote-body');
    const link = remoteLink(
      channel,
      (raw) => {
        gotState.current = true;
        setWaiting(false);
        const v = raw.v ?? '0';
        if (Number(v) > Number(BUILD)) {
          // الجوال أقدم: يعيد التحميل مرة واحدة بالنسخة الجديدة متجاوزًا ما حفظه المتصفح
          const key = `remote:reload:${v}`;
          let tried = false;
          try {
            tried = sessionStorage.getItem(key) === '1';
            sessionStorage.setItem(key, '1');
          } catch {
            /* تجاهل */
          }
          if (!tried) return location.replace(`${location.origin}${location.pathname}?v=${v}#remote=${channel}`);
          setPhoneOld(true);
        }
        setIpadOld(Number(v) < Number(BUILD));
        // حالة من نسخة أقدم قد تنقصها حقول: قيم افتراضية بدل أن تتعطل الشاشة
        setSt({ ...raw, mcqs: raw.mcqs ?? [], chart: raw.chart ?? null, timer: raw.timer ?? { show: false, run: false, left: 0 } });
        if (raw.slides?.length) setTitles(raw.slides);
        setStAt(Date.now());
      },
      setLink,
    );
    linkRef.current = link;
    return () => link.stop();
  }, [channel]);

  /*
   * «مرحبًا» ليرسل الآيباد حالته. عبر القناة المباشرة فورًا ومجانًا.
   * إن تعذّر الاتصال المباشر: عبر الخادم بعد ١٢ ثانية ثم كل ٣٠ ثانية فقط، حفاظًا على حصة الرسائل اليومية.
   */
  useEffect(() => {
    if (!link.direct && !link.relay) return;
    const hello = () => linkRef.current?.send({ c: 'hello', v: BUILD });
    const timers: ReturnType<typeof setTimeout>[] = [];
    let iv: ReturnType<typeof setInterval> | undefined;
    if (link.direct) {
      gotState.current = false;
      hello();
    } else {
      timers.push(
        setTimeout(() => {
          if (!gotState.current) hello();
          iv = setInterval(() => !gotState.current && hello(), 30000);
        }, 12000),
      );
    }
    timers.push(setTimeout(() => !gotState.current && setWaiting(true), link.direct ? 4000 : 16000));
    const vis = () => document.visibilityState === 'visible' && link.direct && hello();
    document.addEventListener('visibilitychange', vis);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(iv);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [link.direct, link.relay]);

  /* إبقاء شاشة الجوال مضاءة أثناء الحصة، حيث يدعمه المتصفح */
  const wake = useRef(false);
  const send = (c: RemoteCmd) => {
    linkRef.current?.send(c);
    if (!wake.current) {
      wake.current = true;
      (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<unknown> } }).wakeLock?.request('screen').catch(() => {});
    }
  };
  /* وقت كل فقرة: عند الانتقال إلى فقرة أخرى يُضاف ما مضى إلى الفقرة السابقة، ويظهر حسابها */
  const [secLog, setSecLog] = useState<SecLog | null>(() => loadSecLog(channel));
  const [flash, setFlash] = useState<SecFlash | null>(null);
  const secs = st?.sections ?? [];
  const curSec = st ? secOf(secs, st.cur) : -1;
  useEffect(() => {
    if (!st || !timing?.start || secs.length < 2) return;
    const now = Date.now();
    const old = secLog;
    if (!old || old.day !== today() || old.lesson !== st.lesson || old.start !== timing.start) {
      const l = { day: today(), lesson: st.lesson, start: timing.start, ms: secs.map(() => 0), at: curSec, since: now };
      setSecLog(l);
      saveSecLog(channel, l);
      return;
    }
    if (old.at === curSec) return;
    const ms = [...old.ms];
    const spent = now - old.since;
    ms[old.at] = (ms[old.at] ?? 0) + spent;
    const l = { ...old, ms, at: curSec, since: now };
    setSecLog(l);
    saveSecLog(channel, l);
    if (spent > 15000 && secs[old.at]) {
      const k = planScale(timing, st.mins ?? []);
      const plan = secPlan(secs, st.mins ?? [], k)[old.at];
      setFlash({ name: secs[old.at].name, actual: ms[old.at] / 60000, plan, next: secs[curSec]?.name ?? '' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curSec, st?.lesson, timing?.start, secs.length]);
  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 20000);
    return () => clearTimeout(id);
  }, [flash]);
  const start = () => {
    const t = { end: '', start: Date.now(), day: today() };
    setTiming(t);
    saveTiming(channel, t);
    setSetup(false);
    setSheet(null);
    if (st?.teamsShown) send({ c: 'teamsShow', open: false });
  };

  /** العودة إلى الدرس دون أن يبدأ العدّ من جديد */
  const resume = () => {
    setSetup(false);
    setSheet(null);
    if (st?.teamsShown) send({ c: 'teamsShow', open: false });
  };

  const [shown, total] = st?.steps ?? [0, 0];
  const moreSteps = shown < total;
  // سرعة الاتصال وطريقه ظاهرة للمعلم، فيعرف إن كان البطء من الشبكة
  const speed = link.rtt !== null ? `، ${num(link.rtt)} م.ث` : '';
  const route = link.via === 'turn' ? 'متصل عبر خادم وسيط' : 'متصل مباشرة بجهاز العرض';
  const status = !online
    ? 'جارٍ الاتصال…'
    : !st
      ? waiting
        ? 'افتح الدرس على جهاز العرض واضغط «الجوال» ثم «تشغيل»'
        : 'جارٍ البحث عن جهاز العرض…'
      : link.direct
        ? route + speed + (link.pending ? '، يرسل…' : '')
        : link.relay
          ? 'متصل عبر الخادم الاحتياطي (أبطأ)' + (link.pending ? '، يرسل…' : '')
          : 'يعيد الاتصال بجهاز العرض…' + (link.pending ? ' (الضغطات محفوظة)' : '');
  const ok = online && !!st && !link.pending;

  const warnings = (
    <>
      {link.limited && !link.direct && (
        <p className="rwarn">خادم الربط وصل حدّه اليومي على هذه الشبكة. جرّب أن يتصل الجوال بإنترنت الجوال (لا الواي فاي)، أو حاول غدًا.</p>
      )}
      {ipadOld && <p className="rwarn">الدرس على جهاز العرض نسخة قديمة: أغلق صفحة الدرس على جهاز العرض وافتحها من جديد لتظهر كل الأزرار.</p>}
      {phoneOld && <p className="rwarn">هذه الصفحة نسخة قديمة: أغلقها وامسح الرمز من جديد.</p>}
    </>
  );

  const secKey = st ? (Object.keys(SECTION_NAMES) as (keyof typeof SECTION_NAMES)[]).find((k) => SECTION_NAMES[k] === st.sec) : undefined;
  if (!st || setup)
    return (
      <DirectionProvider direction="rtl">
      <div className="remote r2" data-sec="start">
        <header className="rhead">
          <span className={'dot' + (ok ? ' ok' : '')}>{status}</span>
        </header>
        {warnings}
        {st && <Setup st={st} send={send} timing={timing} onStart={start} onResume={resume} onGroups={() => setSheet('groups')} onRecord={openRecord} />}
        {st && (
          <Sheet open={sheet === 'groups'} title="توزيع الطلاب" onClose={() => setSheet(null)}>
            <GroupsSheet st={st} send={send} />
          </Sheet>
        )}
        {st && (
          <Sheet open={sheet === 'record'} title="الكشف" onClose={() => setSheet(null)}>
            {!!st.klasses?.length && <KlassPicker st={st} send={send} />}
            <RecordSheet st={st} send={send} tab={recTab} onTab={setRecTab} />
          </Sheet>
        )}
      </div>
      </DirectionProvider>
    );

  return (
    <DirectionProvider direction="rtl">
    <div className="remote r2" data-sec={secKey ?? 'start'}>
      <header className="rhead">
        <span className="r2sec">
          {st.sec}، {num(st.cur + 1)} من {num(st.total)}
        </span>
        <span className={'dot' + (ok ? ' ok' : '')} title={status}>
          {ok ? (link.direct ? 'متصل مباشرة' : 'متصل عبر الخادم') : status}
        </span>
        <button className="r2icon" aria-label="إعداد الحصة" onClick={() => setSetup(true)}>
          <IconGear />
        </button>
      </header>
      {warnings}

      <div className="r2title">
        <h1>{st.title || '—'}</h1>
        {st.hasHint && (
          <button className="r2icon" aria-label="التلميح" onClick={() => send({ c: 'hint' })}>
            <IconBulb />
          </button>
        )}
        <button className="r2icon" aria-label="إعادة هذه الشريحة" onClick={() => setConfirmReset(true)}>
          <IconReset />
        </button>
      </div>
      {confirmReset && (
        <div className="r2confirm">
          <p>إعادة هذه الشريحة؟ تختفي خطواتها وإجاباتها.</p>
          <div className="r2row">
            <button
              className="r2btn r2danger"
              onClick={() => {
                send({ c: 'resetSlide' });
                setConfirmReset(false);
              }}
            >
              أعِدها
            </button>
            <button className="r2btn" onClick={() => setConfirmReset(false)}>
              إلغاء
            </button>
          </div>
        </div>
      )}

      {(st.mins?.length ?? 0) > 0 && <TimeCard timing={timing} mins={st.mins ?? []} cur={st.cur} sections={st.sections ?? []} log={secLog} flash={flash} onFlash={() => setFlash(null)} />}

      {total > 0 && (
        <div className="r2steps" aria-label={`الخطوة ${num(shown)} من ${num(total)}`}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < shown ? 'on' : ''} />
          ))}
          <small>
            {num(shown)} من {num(total)}
          </small>
        </div>
      )}

      {moreSteps && st.upNext && (
        <div className="r2next">
          <small>التالي على الشاشة</small>
          <p>{st.upNext}</p>
        </div>
      )}

      {/* ملاحظات المعلم: لا تظهر على شاشة العرض، بل هنا فقط */}
      {st.notes && (
        <section className="rcard notes">
          <h2>
            ملاحظة
          </h2>
          <p>{st.notes}</p>
        </section>
      )}

      {st.mcqs.length > 0 && (
        <section className="rcard rmcqs">
          <h2>{st.mcqs.length > 1 ? 'الأسئلة' : 'السؤال'}</h2>
          {st.mcqs.map((m, k) => (
            <div key={k} className={'rmcq' + (m.right ? ' done' : '')}>
              <p className="rq">{m.q || `الشكل ${num(k + 1)} من اليمين`}</p>
              <div className="ropts">
                {m.options.map((o) => (
                  <button
                    key={o}
                    className={'ropt' + (m.right && o === m.answer ? ' right' : !m.right && m.wrong === o ? ' wrong' : '')}
                    disabled={m.right}
                    onClick={() => send({ c: 'mcq', k, o })}
                  >
                    {o}
                    {o === m.answer && !m.right && <small className="rkey">الصحيحة</small>}
                  </button>
                ))}
              </div>
              {m.right ? <p className="rfb ok">صح ✓</p> : m.wrong ? <p className="rfb no">حاول مرة ثانية</p> : null}
              {m.canAward && (
                <div className="raward">
                  نقطة لفريق:
                  {st.teams.map((t, i) => (
                    <button key={i} style={{ borderColor: t.color, color: t.color }} onClick={() => send({ c: 'mcqAward', k, team: i })}>
                      +١ {t.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {st.widget && <RemoteWidgetCard w={st.widget} send={(key, v) => send({ c: 'widget', key, v })} />}
      {st.family && <RemoteFamilyCard f={st.family} send={(v) => send({ c: 'family', ...v })} />}
      {st.chart && <RemoteChartCard chart={st.chart} send={(i, v) => send({ c: 'chart', i, v })} onMode={(m) => send({ c: 'chartMode', m })} />}

      {/* في الأسفل قرب الإبهام: صف الأدوات، ثم الأسهم */}
      <footer className="r2foot">
        <div className="r2tools">
          <button onClick={() => setSheet('teams')}>
            <IconTeams />
            الفرق
          </button>
          <button onClick={() => setSheet('wheel')}>
            <IconPrizeWheel />
            العجلة
          </button>
          <button onClick={() => setSheet('stars')}>
            <IconMark />
            الدرجات
          </button>
          <button onClick={() => openRecord(recTab)}>
            <IconRecord />
            الكشف
          </button>
          <button className={st.timer.show ? 'on' : ''} onClick={() => setSheet('timer')}>
            <IconTimer />
            المؤقت
          </button>
          <button className={st.board ? 'on' : ''} aria-pressed={!!st.board} onClick={() => send({ c: 'board', open: !st.board })}>
            <IconBoard />
            {st.board ? 'إغلاق' : 'الكتابة'}
          </button>
          <button onClick={() => setSheet('slides')}>
            <IconList />
            الشرائح
          </button>
        </div>
        <nav className="rnav" aria-label="التنقل">
          <button className="pslide" aria-label="الشريحة السابقة" disabled={st.cur === 0} onClick={() => send({ c: 'slide', d: -1 })}>
            <IconSlidePrev />
          </button>
          <button className="prev" aria-label="الخطوة السابقة" disabled={st.cur === 0 && shown === 0} onClick={() => send({ c: 'back' })}>
            <IconPrevRtl />
          </button>
          {/* الخطوة التالية: وفي آخر خطوة تنتقل إلى الشريحة التالية، كالسهم في لوحة المفاتيح */}
          <button className="next" aria-label="الخطوة التالية" disabled={st.cur === st.total - 1 && !moreSteps} onClick={() => send({ c: 'next' })}>
            <IconNextRtl />
          </button>
          <button className="nslide" aria-label="الشريحة التالية" disabled={st.cur === st.total - 1} onClick={() => send({ c: 'slide', d: 1 })}>
            <IconSlideNext />
          </button>
        </nav>
      </footer>

      <Sheet open={sheet === 'teams'} title="الفرق" onClose={() => setSheet(null)}>
          {st.teams.length ? (
            st.teams.map((t, i) => (
              <div key={i} className="rteam" style={{ '--tc': t.color } as React.CSSProperties}>
                <button className="r2sq" aria-label={`إنقاص نقطة من ${t.name}`} onClick={() => send({ c: 'score', team: i, d: -1 })}>
                  −
                </button>
                <span>{t.name}</span>
                <b>{num(t.score)}</b>
                <button className="r2plus" aria-label={`إضافة نقطة إلى ${t.name}`} onClick={() => send({ c: 'score', team: i, d: 1 })}>
                  +
                </button>
              </div>
            ))
          ) : (
            <p className="r2note">لا فرق في هذه الحصة. اخترها من صفحة الإعداد.</p>
          )}
          <TeamEnd st={st} send={send} />
      </Sheet>
      <Sheet open={sheet === 'wheel'} title="العجلة" onClose={() => setSheet(null)}>
          <WheelSheet st={st} send={send} />
      </Sheet>
      <Sheet open={sheet === 'stars'} title="الدرجات" onClose={() => setSheet(null)}>
          {st.stars ? <StarsSheet stars={st.stars} klassName={st.klasses?.find((k) => k.id === st.klass)?.name} send={send} /> : <p className="r2note">لا فصل مختار. أضف الفصل وأسماء طلابه من جهاز العرض، ثم اختره من صفحة الإعداد.</p>}
      </Sheet>
      <Sheet open={sheet === 'record'} title="الكشف" onClose={() => setSheet(null)}>
          {!!st.klasses?.length && <KlassPicker st={st} send={send} />}
          <RecordSheet st={st} send={send} tab={recTab} onTab={setRecTab} />
      </Sheet>
      <Sheet open={sheet === 'timer'} title="المؤقت" onClose={() => setSheet(null)}>
          <TimerSheet t={st.timer} at={stAt} send={send} fixed={st.v2} />
      </Sheet>
      <Sheet open={sheet === 'slides'} title="الشرائح" onClose={() => setSheet(null)}>
          <div className="r2slides">
            {st.sections.map((o, si) => (
              <div key={o.first} className="r2secgrp">
                <h3>{o.name}</h3>
                {titles.length
                  ? titles.map(([t, s], i) =>
                      s === si ? (
                        <button
                          key={i}
                          className={i === st.cur ? 'here' : ''}
                          aria-current={i === st.cur ? 'page' : undefined}
                          onClick={() => {
                            send({ c: 'goto', i });
                            setSheet(null);
                          }}
                        >
                          <small>{num(i + 1)}</small> {t || o.name}
                        </button>
                      ) : null,
                    )
                  : (
                      <button
                        onClick={() => {
                          send({ c: 'goto', i: o.first });
                          setSheet(null);
                        }}
                      >
                        <small>{num(o.first + 1)}</small> {o.name}
                      </button>
                    )}
              </div>
            ))}
          </div>
      </Sheet>
    </div>
    </DirectionProvider>
  );
}
