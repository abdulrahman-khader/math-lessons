import { FitPane } from './FitPane';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { GRADES, classesOf, useRoster, setGrade } from './classes';
import { NumBox } from './components/NumBox';
import { digits, num } from './digits';
import { unseal, type Sealed } from './sealed';
import term1 from './assets/term1.sealed.txt?raw';
import { termAt, weekInTerm, EXAM, TERM_WEEKS, WORK, addDays, addToAll, undoAdd, dayKey, dayName, dayTime, hwOf, indexOf, half, mark, newId, parseNum, certWeek, currentRecord, markGiven, period, put, shortDate, spread, useRecord, weekMark, weekOf, weeksOf, type Item, type RecordData, type Rules, type School, type Term } from './record';
import { CUTS, FULL, LEVELS, levelOf, type Level } from './finals';
import { AbsenceReport, CERTS, Certificate, Cover, FINAL_CERTS, FinalCertificate, finalStyle, finalsOf, FullReport, HomeworkReport, Sheet, StudentReport, certStyle, type PaperClass, full, section } from './RecordPapers';
import { Podium } from './components/Stars';
import { MAX_MISTAKES, backup, byName, copyText, lastEvent, rankingText, dayEvents, dayStars, lostNames, pastWeeks, restore, topRows, useStars, weekLabel, weekRows, weekStart, type StarEvent } from './stars';

type Tab = 'day' | 'sheet' | 'week' | 'reports' | 'set';
type Report = 'full' | 'abs' | 'hw' | 'student' | 'cert' | 'final';
type Update = (f: (d: RecordData) => RecordData) => void;
const TABS: [Tab, string][] = [['sheet', 'الكشف'], ['day', 'الرصد اليومي'], ['week', 'نجم الأسبوع'], ['reports', 'التقارير'], ['set', 'الإعدادات']];
const REPORTS: [Report, string][] = [['full', 'التقرير الشامل'], ['abs', 'الغياب'], ['hw', 'الواجبات'], ['student', 'تقرير طالب'], ['cert', 'شهادات نجم الأسبوع'], ['final', 'الشهادات النهائية']];
const PNAMES = ['الأولى', 'الثانية'] as const;
const GIVEN = '1448-1';
const WEEKMS = 7 * 86400000;

/** تاريخ يُختار من التقويم ويُكتب بالأرقام العربية (المتصفح يكتب خانته بالأرقام الغربية فتُخفى) */
function DateBox({ value, label, onSave }: { value: string; label: string; onSave: (v: string) => void }) {
  return (
    <span className="date">
      <b>{value ? digits(value.split('-').map(Number).reverse().join('/')) : 'اختر'}</b>
      <input type="date" aria-label={label} value={value} onChange={(e) => onSave(e.target.value)} />
    </span>
  );
}

/** صورة التوقيع: تُصغَّر ويُحذف بياضها فتظهر فوق الشهادة */
async function readSign(file: File): Promise<string> {
  const im = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = Math.min(700, im.width);
  c.height = Math.round((c.width * im.height) / im.width);
  const x = c.getContext('2d')!;
  x.drawImage(im, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const light = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 3;
    d.data[i + 3] = Math.min(d.data[i + 3], Math.max(0, (235 - light) * 1.2));
  }
  x.putImageData(d, 0, 0);
  return c.toDataURL('image/png');
}

/** ورقة بعرض A4 في الشاشات الضيقة */
const byWidth = (w: number) => Math.min(1.5, Math.max(0.62, (w - 48) / 1123));

/** القائمة الطويلة نصفان متجاوران، فتظهر كلها في الشاشة */
const part0 = (n: number) => (n > 14 ? Math.ceil(n / 2) : n);
const halves = <T,>(all: T[]) => (all.length > 14 ? [all.slice(0, part0(all.length)), all.slice(part0(all.length))] : [all]);

export function RecordApp() {
  const { roster, update: setRoster } = useRoster();
  const { events, edit, add, undo } = useStars();
  const { data: d, update, failed } = useRecord();
  const [tab, setTab] = useState<Tab>(location.hash === '#cert' ? 'reports' : location.hash === '#week' ? 'week' : 'sheet');
  const [pick, setPick] = useState('');
  /** شاشة نجم الأسبوع مفتوحة فوق الكشف: اللوحة أو المنصة أو العجلة أو سجل أو الفصول */
  const [board, setBoard] = useState<string | null>(null);
  useEffect(() => {
    const on = (e: MessageEvent) => e.source === document.querySelector<HTMLIFrameElement>('.board')?.contentWindow && e.data === 'board:close' && setBoard(null);
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  const [report, setReport] = useState<Report>(location.hash === '#cert' ? 'cert' : 'full');
  const [certAt, setCertAt] = useState(0);
  const [shapes, setShapes] = useState(false);
  /** من تُطبع شهاداتهم: أسبوع|فصل ← أسماء. ما لم يغيّره المعلم فهم نجوم الأسبوع */
  /** المستوى الذي يُختار شكله، أو كل المستويات */
  const [lookFor, setLookFor] = useState<Level | 'all'>('all');
  const [skip, setSkip] = useState<string[]>([]);
  const [chosen, setChosen] = useState<Record<string, string[]>>({});
  const [who, setWho] = useState('');
  const [cell, setCell] = useState<{ s: string; p: 0 | 1; week: string } | null>(null);
  const [more, setMore] = useState<0 | 1 | null>(null);
  const [give, setGive] = useState<{ p: 0 | 1; s?: string } | null>(null);
  const [printing, setPrinting] = useState<'one' | 'all' | 'students' | 'certs' | 'finals' | null>(null);
  const term = d.terms.find((t) => t.id === d.cur)!;

  const classes = useMemo<PaperClass[]>(
    () =>
      GRADES.flatMap((g) =>
        classesOf(roster, g.k)
          .filter((c) => c.students.length)
          .map((c, _, all) => {
            const ix = indexOf(d, events, c.id);
            const students = [...c.students].sort(byName);
            return { id: c.id, gradeKey: g.k, grade: `${g.name.replace('الصف ', '')} الابتدائي`, name: section(c.name, g.name, all.length === 1), students, ix, periods: [period(d, ix, students, term, 0), period(d, ix, students, term, 1)] };
          }),
      ),
    [roster, d, events, term],
  );
  const c = classes.find((x) => x.id === pick) ?? classes[0];
  const student = c?.students.includes(who) ? who : c?.students[0];

  useEffect(() => {
    // يطلب من المتصفح ألّا يمسح الدرجات حين تضيق المساحة
    navigator.storage?.persist?.().catch(() => {});
  }, []);
  /** درجات الفصل الأول محفوظة في الموقع مشفّرة، وتُفتح وتُضاف مرة واحدة في متصفح المعلم وحده */
  const [given, setGiven] = useState<string[] | null>(null);
  useEffect(() => {
    if (!crypto.subtle || currentRecord().given === GIVEN) return;
    const ids = [...Object.values(roster.grades).flatMap((g) => g.classes.map((x) => x.id)), ...events.map((e) => e.k)];
    unseal(JSON.parse(term1) as Sealed, ids)
      .then((text) => {
        if (!text || currentRecord().given === GIVEN) return;
        const has = Object.keys(currentRecord().exam).length >= Object.keys(JSON.parse(text).record.exam).length;
        if (!has) {
          const lost = lostNames(text);
          if (restore(text) === null) return;
          setGiven(lost);
        }
        markGiven(GIVEN);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    // كل فتح يبدأ على الفصل الدراسي الذي نحن فيه بالتاريخ. واختيار فصل آخر للاطلاع أو الطباعة يبقى حتى تُغلق الصفحة
    const t = termAt(d, dayKey(Date.now()));
    if (t.id !== d.cur) update((x) => ({ ...x, cur: t.id }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!printing) return;
    let live = true;
    const end = () => setPrinting(null);
    window.addEventListener('afterprint', end);
    Promise.all([document.fonts.ready, ...[...document.querySelectorAll<HTMLImageElement>('.print img')].map((i) => i.decode().catch(() => {})), ...[...document.querySelectorAll<SVGImageElement>('.print image')].map((i) => { const m = new Image(); m.src = i.href.baseVal; return m.decode().catch(() => {}); })]).then(() => requestAnimationFrame(() => live && window.print()));
    return () => {
      live = false;
      window.removeEventListener('afterprint', end);
    };
  }, [printing]);

  const save = () => {
    const a = document.createElement('a');
    update((x) => ({ ...x, saved: Date.now() }));
    a.href = URL.createObjectURL(new Blob([backup()], { type: 'application/json' }));
    a.download = `نسخة-الكشف-والدرجات-${dayKey(Date.now())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  if (!c)
    return (
      <div className="empty">
        <h1>كشف المتابعة</h1>
        <p>لا توجد أسماء طلاب في هذا المتصفح. أضف فصولك وأسماء الطلاب، أو استرجع نسخة احتياطية.</p>
        <button className="b main" onClick={() => setBoard('classes')}>أضف الفصول</button>
        <Restore />
        {board && <Board view={board} />}
      </div>
    );

  /* شهادات نجم الأسبوع: تفتح على الأسبوع الدراسي الذي نحن فيه. درجاته من الخميس قبله إلى الأربعاء، فيوم الخميس تُطبع كاملة */
  const now = weekStart(dayTime(weekOf(dayKey(Date.now()))));
  // أسابيع الفصل الدراسي المختار وحدها. والفصل الذي لم يبدأ: أسبوعه الأول
  const mineWeeks = [...new Set([now, weekStart(Date.now()), ...pastWeeks(events, c.id)])].filter((w) => weekInTerm(d, w, term.id)).sort((a, b) => b - a);
  const weeks = mineWeeks.length ? mineWeeks : [weekStart(dayTime(weekOf(term.p[0].from)))];
  const week = weeks.includes(certAt) ? certAt : weeks.includes(now) ? now : weeks[0];
  const before = weeks.find((w) => w < week);
  /** الشاشة تُفتح على الفصل المختار هنا */
  const openBoard = (view: string) => {
    try {
      localStorage.setItem('stars:grade', c.gradeKey);
    } catch {
      /* تجاهل */
    }
    setRoster((r) => setGrade(r, c.gradeKey, (g) => ({ ...g, last: c.id })));
    setBoard(`${view}/${term.id}`);
  };
  const certDay = dayKey(week);
  const certNo = certWeek(d, certDay);
  const look = certStyle(d, c.gradeKey);
  const winners = (x: PaperClass) => topRows(weekRows(events, x.id, x.students, week).filter((r) => x.students.includes(r.name))).map((r) => r.name);
  const picked = (x: PaperClass) => {
    const own = chosen[`${week}|${x.id}`];
    return own ? x.students.filter((s) => own.includes(s)) : winners(x);
  };
  const choose = (list?: string[]) => setChosen(({ [`${week}|${c.id}`]: _, ...rest }) => (list ? { ...rest, [`${week}|${c.id}`]: list } : rest));
  const certs = (x: PaperClass) => picked(x).map((s) => <Certificate key={x.id + s} d={d} c={x} s={s} no={certNo} />);
  const mine = winners(c);
  /* الشهادات النهائية: كل طالب له مجموع الفترتين، إلا من أزال المعلم علامته */
  const finals = finalsOf(d, term, c);
  const without = c.students.filter((s) => !finals.some((f) => f.s === s));
  const finalKey = (s: string) => `${term.id}|${c.id}|${s}`;
  const finalOut = (x: PaperClass) => finalsOf(d, term, x).filter((f) => !skip.includes(`${term.id}|${x.id}|${f.s}`));
  const finalPapers = (x: PaperClass) => finalOut(x).map((f) => <FinalCertificate key={x.id + f.s} d={d} term={term} c={x} f={f} />);
  const lookLevels: Level[] = lookFor === 'all' ? [0, 1, 2, 3] : [lookFor];
  const setLook = (id?: string) =>
    update((x) => {
      const look = { ...x.finals?.look };
      for (const l of lookLevels) {
        if (id && id !== `lv${l}`) look[`${c.gradeKey}|${l}`] = id;
        else delete look[`${c.gradeKey}|${l}`];
      }
      return { ...x, finals: { ...x.finals, look } };
    });
  const otherTerm = d.terms.find((t) => t.id !== term.id && Object.keys(d.exam).some((k) => k.startsWith(t.id + '|')));
  const mineOut = picked(c);
  const paper = (r: Report, x: PaperClass) =>
    r === 'cert' ? <>{certs(x)}</> : r === 'final' ? <>{finalPapers(x)}</> : r === 'full' ? <FullReport d={d} term={term} c={x} /> : r === 'abs' ? <AbsenceReport d={d} term={term} c={x} /> : r === 'hw' ? <HomeworkReport d={d} term={term} c={x} /> : <StudentReport d={d} term={term} c={x} s={student} />;
  const stale = d.saved === undefined || Date.now() - d.saved > WEEKMS;
  const worth = d.items.length + d.bonus.length + Object.keys(d.exam).length + Object.keys(d.closed).length > 0;

  return (
    <>
      <div className="screen">
        <header className="top">
          <a className="b" href="./">الدروس</a>
          <h1>كشف المتابعة</h1>
          <nav aria-label="أقسام الكشف">
            {TABS.map(([k, n]) => (
              <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>{n}</button>
            ))}
          </nav>
        </header>
        {tab !== 'set' && (
          <div className="bar">
            <div className="bar" role="group" aria-label="الفصل">
              {classes.map((x) => (
                <button key={x.id} className="b" aria-pressed={x.id === c.id} onClick={() => setPick(x.id)}>
                  {full(x)}
                </button>
              ))}
            </div>
            {d.terms.length > 1 && (
              <>
                <span className="sp" />
                <div className="bar" role="group" aria-label="الفصل الدراسي">
                  {d.terms.map((t) => (
                    <button key={t.id} className="b" aria-pressed={t.id === term.id} onClick={() => update((x) => ({ ...x, cur: t.id }))}>
                      {t.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        {given && (
          <p className="note" role="status">
            أُضيفت درجات الفصل الأول إلى كشفك.
            {given.length > 0 && ` أسماء لم أجدها في فصولك: ${given.join('، ')}.`} <button className="b" onClick={() => setGiven(null)}>حسنًا</button>
          </p>
        )}
        {failed && <p className="note bad" role="alert">لم يُحفظ آخر تغيير: المتصفح يمنع الحفظ. نزّل نسخة احتياطية الآن.</p>}
        {worth && stale && (
          <p className="note">
            الدرجات محفوظة في هذا المتصفح فقط. {d.saved ? 'مرّ أسبوع على آخر نسخة.' : 'لم تحفظ نسخة احتياطية بعد.'}
            <button className="b" onClick={save}>نزّل نسخة</button>
          </p>
        )}
        <main>
          {tab === 'sheet' && (
            <>
              <div className="periods">
                {([0, 1] as const).map((p) => <PeriodBox key={p} c={c} term={term} p={p} update={update} onGive={() => setGive({ p })} onMore={() => setMore(p)} />)}
                <div className="prints">
                  <button className="b main" onClick={() => setPrinting('one')}>اطبع هذا الفصل</button>
                  <button className="b" onClick={() => setPrinting('all')}>اطبع السجل كاملًا</button>
                </div>
              </div>
              <FitPane className="fit flat" max={1.6} min={0.5} narrow={byWidth}>
                <Sheet
                  d={d}
                  term={term}
                  c={c}
                  onWork={(s, p) => setGive({ s, p })}
                  onCell={(s, p, week) => setCell({ s, p, week })}
                  exam={(s, p) => {
                    const id = `${term.id}|${p}|${c.id}|${s}`;
                    return <NumBox key={id} value={d.exam[id]} max={EXAM} group={`exam${p}`} label={`تحريري ${s}، الفترة ${PNAMES[p]}`} onSave={(v) => update((x) => ({ ...x, exam: put(x.exam, id, v) }))} />;
                  }}
                />
              </FitPane>
              <p className="tip">اضغط أي درجة أسبوع لترى كيف حُسبت أو تغيّرها، أو اضغط «المجموع» لتكتب أعمال السنة لطالب واحد. واكتب درجة الاختبار في خانة «التحريري»، وزر الإدخال ينقلك إلى الطالب التالي.</p>
            </>
          )}
          {tab === 'day' && <Daily key={c.id} d={d} c={c} events={events} edit={edit} update={update} />}
          {tab === 'week' && (
            <Weekly
              key={c.id}
              c={c}
              events={events}
              week={week}
              weeks={weeks}
              onWeek={setCertAt}
              onMark={(s, x) => add(c.id, s, x)}
              onUndo={() => undo(c.id)}
              onBoard={openBoard}
              onCerts={() => { setReport('cert'); setTab('reports'); }}
            />
          )}
          {tab === 'reports' && (
            <div className="reports">
              <div className="bar">
                {REPORTS.map(([k, n]) => (
                  <button key={k} className="b" aria-pressed={report === k} onClick={() => setReport(k)}>{n}</button>
                ))}
                {report === 'student' && (
                  <select aria-label="الطالب" value={student} onChange={(e) => setWho(e.target.value)}>
                    {c.students.map((s) => <option key={s}>{s}</option>)}
                  </select>
                )}
                <span className="sp" />
                {report === 'cert' && (
                  <select aria-label="الأسبوع" value={week} onChange={(e) => setCertAt(Number(e.target.value))}>
                    {weeks.map((w) => <option key={w} value={w}>{weekLabel(w)}{w === now ? ' (هذا الأسبوع)' : w > now ? ' (القادم)' : ''}</option>)}
                  </select>
                )}
                {report === 'cert' && (
                  <label className="fld">رقم الأسبوع <NumBox key={certDay} value={certNo} max={TERM_WEEKS} label="رقم الأسبوع" onSave={(v) => (v === undefined || (Number.isInteger(v) && v > 0)) && update((x) => ({ ...x, certNo: put(x.certNo ?? {}, certDay, v) }))} /></label>
                )}
                {(report === 'cert' || (report === 'final' && finals.length > 0)) && <button className="b" aria-expanded={shapes} onClick={() => setShapes(!shapes)}>غيّر الشكل</button>}
                {report === 'cert' && <button className="b" disabled={!classes.some((x) => picked(x).length)} onClick={() => setPrinting('certs')}>اطبع كل الفصول ({num(classes.reduce((n, x) => n + picked(x).length, 0))})</button>}
                {report === 'final' && <button className="b" disabled={!classes.some((x) => finalOut(x).length)} onClick={() => setPrinting('finals')}>اطبع كل الفصول ({num(classes.reduce((n, x) => n + finalOut(x).length, 0))})</button>}
                <button className="b main" disabled={(report === 'cert' && !mineOut.length) || (report === 'final' && !finalOut(c).length)} onClick={() => setPrinting('one')}>{report === 'cert' || report === 'final' ? `اطبع هذا الفصل (${num(report === 'cert' ? mineOut.length : finalOut(c).length)})` : 'اطبع'}</button>
                {report === 'student' && <button className="b" onClick={() => setPrinting('students')}>اطبع كل طلاب الفصل</button>}
              </div>
              {(report === 'cert' || report === 'final') && <FitPane className="side" min={0.66}>
              {report === 'cert' && (
                <section className="who" aria-label="الطلاب الذين تُطبع شهاداتهم">
                  <div className="bar">
                    <b>من تُطبع شهادته؟</b>
                    <button className="b" aria-pressed={!chosen[`${week}|${c.id}`]} onClick={() => choose()}>نجوم الأسبوع</button>
                    <button className="b" onClick={() => choose(c.students)}>كل الفصل</button>
                    <button className="b" onClick={() => choose([])}>لا أحد</button>
                  </div>
                  <div className="names">
                    {c.students.map((s) => (
                      <label key={s}>
                        <input type="checkbox" checked={mineOut.includes(s)} onChange={(e) => choose(e.target.checked ? [...mineOut, s] : mineOut.filter((x) => x !== s))} />
                        {s}
                        {mine.includes(s) && <i title="من نجوم الأسبوع">★</i>}
                      </label>
                    ))}
                  </div>
                </section>
              )}
              {report === 'final' && finals.length > 0 && (
                <section className="who" aria-label="مستويات الطلاب في الشهادات النهائية">
                  <div className="bar">
                    <b>مجموع الفترتين من {num(FULL)}، ومستوى كل طالب</b>
                    <button className="b" onClick={() => setSkip(skip.filter((k) => !finals.some((f) => finalKey(f.s) === k)))}>كل الفصل</button>
                    <button className="b" onClick={() => setSkip([...new Set([...skip, ...finals.map((f) => finalKey(f.s))])])}>لا أحد</button>
                  </div>
                  <p className="cuts">{LEVELS.map((l, i) => `${l}: ${i < 3 ? `${num(CUTS[i])} فأكثر` : `أقل من ${num(CUTS[2])}`}`).join('، ')}</p>
                  <div className="names finals">
                    {finals.map((f) => (
                      <div key={f.s} data-level={f.level}>
                        <label>
                          <input type="checkbox" checked={!skip.includes(finalKey(f.s))} onChange={(e) => setSkip(e.target.checked ? skip.filter((k) => k !== finalKey(f.s)) : [...skip, finalKey(f.s)])} />
                          {f.s}
                        </label>
                        <b>{num(f.sum)}</b>
                        <select
                          aria-label={`مستوى ${f.s}`}
                          value={f.level}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            // العودة إلى مستوى درجته تمسح اختيار المعلم، فيتبع المستوى الدرجة من جديد
                            update((x) => ({ ...x, finals: { ...x.finals, level: put(x.finals?.level ?? {}, finalKey(f.s), v === levelOf(f.sum) ? undefined : v) } }));
                          }}
                        >
                          {LEVELS.map((l, i) => <option key={l} value={i}>{l}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {report === 'final' && finals.length > 0 && without.length > 0 && <p className="tip">بلا شهادة حتى تكتمل درجات الفترتين: {without.join('، ')}</p>}
              {report === 'final' && !finals.length && <p className="tip">لا توجد درجات للفترتين في {digits(term.name)} لهذا الفصل. تظهر الشهادات بعد «سجّل الفترة» للفترتين وكتابة درجات التحريري. {otherTerm && <button className="b" onClick={() => update((x) => ({ ...x, cur: otherTerm.id }))}>اعرض {digits(otherTerm.name)}</button>}</p>}
              {report === 'final' && shapes && finals.length > 0 && (
                <section className="shapes" aria-label="أشكال الشهادة النهائية">
                  <p>اختر المستوى ثم شكل شهادته للصف {c.grade}. الاسم والعبارات والميداليات تبقى حسب مستوى الطالب.</p>
                  <nav className="bar" aria-label="المستوى">
                    <button className="b" aria-pressed={lookFor === 'all'} onClick={() => setLookFor('all')}>كل المستويات</button>
                    {LEVELS.map((l, i) => <button key={l} className="b" aria-pressed={lookFor === i} onClick={() => setLookFor(i as Level)}>{l}</button>)}
                    <span className="sp" />
                    <button className="b" onClick={() => setLook()}>{lookFor === 'all' ? 'أرجع الأشكال الأصلية' : 'أرجع الشكل الأصلي'}</button>
                  </nav>
                  <div>
                    {FINAL_CERTS.map((x) => {
                      const level = lookLevels[0];
                      const f = finals.find((y) => y.level === level) ?? { ...finals[0], level, turn: 0 };
                      return (
                        <button key={x.id} aria-pressed={lookLevels.every((l) => finalStyle(d, c.gradeKey, l) === x.id)} onClick={() => setLook(x.id)}>
                          <span aria-hidden="true"><FinalCertificate d={d} term={term} c={c} f={f} look={x.id} /></span>
                          {x.name}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
              {report === 'cert' && shapes && (
                <section className="shapes" aria-label="أشكال الشهادة">
                  <p>اختر شكل شهادة الصف {c.grade}، ويُحفظ لكل فصوله. لكل صف شكله.</p>
                  <div>
                    {[...CERTS].sort((a, b) => Number(b.grade === c.gradeKey) - Number(a.grade === c.gradeKey)).map((x) => (
                      <button key={x.id} aria-pressed={x.id === look} onClick={() => update((r) => ({ ...r, certStyle: { ...r.certStyle, [c.gradeKey]: x.id } }))}>
                        <span aria-hidden="true"><Certificate d={d} c={c} s={mine[0] ?? 'اسم الطالب'} no={certNo} style={x.id} /></span>
                        {x.name}
                      </button>
                    ))}
                  </div>
                </section>
              )}
              {(report === 'cert' || report === 'final') && !d.sign && <p className="tip">توقيعك يظهر في الشهادات بعد أن تختار صورته من الإعدادات.</p>}
              {report === 'cert' && !mine.length && <p className="tip">لا توجد درجات في هذا الأسبوع بعد. {before !== undefined && <button className="b" onClick={() => setCertAt(before)}>اعرض الأسبوع الذي قبله</button>}</p>}
              </FitPane>}
              {(report !== 'cert' || mineOut.length > 0) && (report !== 'final' || finalOut(c).length > 0) && <FitPane className="fit" one max={1.5} narrow={byWidth}>{paper(report, c)}</FitPane>}
            </div>
          )}
          {tab === 'set' && <FitPane min={0.72}><Settings d={d} term={term} classes={classes} update={update} onSave={save} /></FitPane>}
        </main>
        {board && <Board view={board} />}
        {more !== null && <MoreBox d={d} c={c} term={term} p={more} update={update} onClose={() => setMore(null)} />}
        {give && <GiveBox d={d} c={c} term={term} at={give} update={update} onClose={() => setGive(null)} />}
        {cell && <CellBox d={d} c={c} at={cell} update={update} onClose={() => setCell(null)} />}
      </div>
      {printing && (
        <div className="print">
          {printing === 'all' ? (
            <>
              <Cover d={d} term={term} classes={classes} />
              {classes.map((x) => <Sheet key={x.id} d={d} term={term} c={x} />)}
            </>
          ) : printing === 'certs' ? (
            classes.flatMap(certs)
          ) : printing === 'finals' ? (
            classes.flatMap(finalPapers)
          ) : printing === 'students' ? (
            c.students.map((s) => <StudentReport key={s} d={d} term={term} c={c} s={s} />)
          ) : tab === 'sheet' ? (
            <Sheet d={d} term={term} c={c} />
          ) : (
            paper(report, c)
          )}
        </div>
      )}
    </>
  );
}

const Board = ({ view }: { view: string }) => <iframe className="board" title="شاشة نجم الأسبوع" src={`stars.html#board/${view}`} allow="fullscreen; clipboard-write" />;

/** نجم الأسبوع: أعمدة الفائزين مخفية ويُظهرها المعلم واحدًا واحدًا، وتحتها الطلاب لتسجيل الدرجات، ودرجاتهم وترتيبهم مخفية حتى يضغط */
function Weekly({ c, events, week, weeks, onWeek, onMark, onUndo, onBoard, onCerts }: { c: PaperClass; events: StarEvent[]; week: number; weeks: number[]; onWeek: (w: number) => void; onMark: (s: string, d: 1 | -1) => void; onUndo: () => void; onBoard: (view: string) => void; onCerts: () => void }) {
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(false);
  // أسبوع آخر: يعود كل شيء مخفيًا
  useEffect(() => setShown(false), [week]);
  const live = weekStart(Date.now());
  const rows = weekRows(events, c.id, c.students, week).sort((a, b) => a.rank - b.rank || byName(a.name, b.name));
  const stars = topRows(rows).map((r) => r.name);
  const list = shown ? rows : [...rows].sort((a, b) => byName(a.name, b.name));
  const hid = (v: React.ReactNode) => (shown ? v : <span className="q">؟</span>);
  const last = week === live ? lastEvent(events, c.id) : undefined;
  const none = rows.every((r) => !r.total && !r.mistakes && !r.absences);
  return (
    <>
      <div className="bar">
        <select aria-label="الأسبوع" value={week} onChange={(e) => onWeek(Number(e.target.value))}>
          {weeks.map((w) => <option key={w} value={w}>{weekLabel(w)}{w === live ? ' (هذا الأسبوع)' : ''}</option>)}
        </select>
        <button
          className="b"
          disabled={!stars.length}
          onClick={async () => {
            if (!(await copyText(rankingText(rows, full(c))))) return;
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? 'نُسخ ✓' : 'انسخ أسماء النجوم'}
        </button>
        <button className="b" disabled={!stars.length} onClick={onCerts}>شهاداتهم</button>
        <button className="b" aria-pressed={shown} onClick={() => setShown((x) => !x)}>{shown ? 'إخفاء الدرجات' : 'إظهار الدرجات'}</button>
        {last && <button className="b" onClick={onUndo}>تراجع عن آخر ضغطة ({last.d > 0 ? 'درجة' : last.d < 0 ? 'إكس' : 'غياب'}: {last.s})</button>}
        <span className="sp" />
        <button className="b main" onClick={() => onBoard(week === live ? 'now' : week === weekStart(live - 1) ? 'podium' : 'archive')}>اعرض على الشاشة</button>
        <button className="b" onClick={() => onBoard('wheel')}>العجلة</button>
        <button className="b" onClick={() => onBoard('kid')}>سجل الطالب</button>
        <button className="b" onClick={() => onBoard('archive')}>سجل الأسابيع</button>
        <button className="b" onClick={() => onBoard('classes')}>تعديل الفصول</button>
      </div>
      <div className={none ? 'weekly solo' : 'weekly'}>
      {none ? <p className="tip">لا درجات في هذا الأسبوع بعد.</p> : <FitPane min={0.5}><div className="card"><Podium key={week} rows={rows} label={weekLabel(week)} soFar={week === live} inRecord /></div></FitPane>}
      <FitPane><div className="halves">{halves(list).map((part, h) => <div key={h} className="card rank">
        <table>
          <thead>
            <tr><th>المركز</th><th>الطالب</th><th>الدرجات</th><th>الإكسات</th><th>الغياب</th><th>المجموع</th>{week === live && <th>سجّل الآن</th>}</tr>
          </thead>
          <tbody>
            {part.map((r) => (
              <tr key={r.name} className={shown && stars.includes(r.name) ? 'star' : undefined}>
                <td>{hid(r.total || r.mistakes ? num(r.rank) : '')}</td>
                <th scope="row">{r.name}{shown && stars.includes(r.name) && <i title="من نجوم الأسبوع">★</i>}{shown && r.barred && <small>لا يدخل نجم الأسبوع</small>}</th>
                <td>{hid(mark(r.stars))}</td>
                <td>{hid(num(r.mistakes))}</td>
                <td>{hid(num(r.absences))}</td>
                <td><b>{hid(mark(r.total))}</b></td>
                {week === live && (
                  <td>
                    {c.students.includes(r.name) && (
                      <span className="bar">
                        <button className="b" aria-label={`درجة لـ${r.name}`} onClick={() => onMark(r.name, 1)}><bdi dir="ltr">+{num(1)}</bdi></button>
                        <button className="b x" aria-label={`إكس على ${r.name}`} onClick={() => onMark(r.name, -1)}>✖</button>
                      </span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>)}</div></FitPane>
      </div>
      <p className="tip">المجموع = الدرجات والواجبات − الإكسات − الغياب بلا عذر. النجوم أعلى خمسة، والمتعادلون معًا، ومن أخذ {num(MAX_MISTAKES)} إكسات لا يدخل. الأسبوع من الخميس إلى الأربعاء.</p>
    </>
  );
}

/** حال الفترة وزر «سجّل الفترة»: يحسب أعمال السنة من ٤٠ لكل طالب على ما رُصد، ويبقى الاختبار للمعلم */
function PeriodBox({ c, term, p, update, onGive, onMore }: { c: PaperClass; term: Term; p: 0 | 1; update: Update; onGive: () => void; onMore: () => void }) {
  const per = c.periods[p];
  const id = `${term.id}|${p}|${c.id}`;
  const today = dayKey(Date.now());
  const on = per.weeks.filter((w) => w.state === 'on').length;
  const early = today < term.p[p].to;
  const exams = c.students.filter((s) => per.rows[s].exam !== null).length;
  const close = () => {
    if (early && !confirm(`الفترة ${PNAMES[p]} تنتهي ${shortDate(term.p[p].to)}. إن سجّلتها اليوم حُسبت الأربعون على ${num(on)} من الأسابيع المرصودة فقط. تسجّلها الآن؟`)) return;
    update((x) => ({ ...x, closed: put(x.closed, id, today) }));
  };
  const open = () => {
    if (confirm('يرجع الحساب مفتوحًا، وتختفي المجاميع النهائية حتى تسجّل الفترة من جديد. درجات الاختبار تبقى. تلغي التسجيل؟')) update((x) => ({ ...x, closed: put(x.closed, id, undefined) }));
  };
  return (
    <section className={'pbox' + (per.closed ? ' done' : '')} aria-label={`الفترة ${PNAMES[p]}`}>
      <div>
        <b>الفترة {PNAMES[p]}</b>
        <span>
          {per.closed
            ? exams === c.students.length
              ? 'مسجّلة، ودرجات الاختبار مكتملة'
              : `مسجّلة. بقي اختبار ${num(c.students.length - exams)} من ${num(c.students.length)}`
            : on
              ? `لم تُسجَّل. المجموع حتى الآن من ${mark(per.soFar)}`
              : 'لم يُرصد فيها شيء بعد'}
        </span>
      </div>
      <span className="bar">
        {per.closed ? <button className="b" onClick={open}>إلغاء التسجيل</button> : <button className="b main" disabled={!on} onClick={close}>سجّل الفترة {PNAMES[p]}</button>}
        <button className="b" aria-label={`أعطِ الكل درجة، الفترة ${PNAMES[p]}`} onClick={onGive}>أعطِ الكل درجة</button>
        <button className="b" aria-label={`زِد الجميع، الفترة ${PNAMES[p]}`} onClick={onMore}>زِد الجميع</button>
      </span>
    </section>
  );
}

/** زيادة على درجة كل طالب في أعمال السنة أو الاختبار، ولا يتجاوز أحد الحد الأعلى */
function MoreBox({ d, c, term, p, update, onClose }: { d: RecordData; c: PaperClass; term: Term; p: 0 | 1; update: Update; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  const key = `${term.id}|${p}|${c.id}`;
  const per = c.periods[p];
  const [text, setText] = useState({ work: '', exam: '' });
  const old = d.plus?.[key];
  const fields = ([['work', 'أعمال السنة', WORK], ['exam', 'الاختبار', EXAM]] as const).map(([f, name, max]) => {
    const v = text[f].trim() ? parseNum(text[f]) : 0;
    const got = c.students.map((s) => per.rows[s][f]).filter((x) => x !== null);
    const lock = f === 'work' && !per.closed ? `سجّل الفترة ${PNAMES[p]} أولًا، ثم زِد أعمال السنة.` : !got.length ? 'لم تُكتب درجات الاختبار بعد.' : '';
    const n = v === null ? 0 : half(v);
    const top = n ? got.filter((x) => x + n >= max).length : 0;
    return { f, name, max, lock, n, ok: v !== null && v <= max, top, none: c.students.length - got.length };
  });
  const [work, exam] = fields;
  const ready = fields.every((x) => x.ok) && work.n + exam.n > 0;
  return (
    <dialog ref={ref} className="cellbox" onClose={onClose} onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!ready) return;
          update((x) => addToAll(x, key, per.rows, c.students, { work: work.n, exam: exam.n }));
          ref.current?.close();
        }}
      >
        <h2>زيادة لكل طلاب {full(c)}، الفترة {PNAMES[p]}</h2>
        {fields.map((x) => (
          <div key={x.f}>
            <label className="fld">
              كم تزيد في {x.name}؟
              <input className={'numbox' + (x.ok ? '' : ' bad')} aria-invalid={!x.ok} inputMode="decimal" autoComplete="off" placeholder="٠" disabled={!!x.lock} value={text[x.f]} onChange={(e) => setText({ ...text, [x.f]: digits(e.target.value) })} />
            </label>
            <p>
              {x.lock || (!x.ok ? `اكتب رقمًا من ٠ إلى ${num(x.max)}.` : `لا تتجاوز الدرجة ${num(x.max)}.${x.top ? ` من يصل إليها: ${num(x.top)} من ${num(c.students.length)}.` : ''}${x.none ? ` بلا درجة فلا يُزاد: ${num(x.none)}.` : ''}`)}
            </p>
          </div>
        ))}
        {old && <p>زِدتَ من قبل: {[old.work && `أعمال السنة ${mark(old.work)}`, old.exam && `الاختبار ${mark(old.exam)}`].filter(Boolean).join('، ')}. والزيادة الجديدة تُضاف إليها.</p>}
        <div className="bar">
          <button className="b main" disabled={!ready}>زِد الجميع</button>
          {old && <button className="b" type="button" onClick={() => { update((x) => undoAdd(x, key)); ref.current?.close(); }}>ألغِ الزيادة السابقة</button>}
          <button className="b" type="button" onClick={() => ref.current?.close()}>إلغاء</button>
        </div>
      </form>
    </dialog>
  );
}

/** أعمال السنة مجموعًا واحدًا، لكل طلاب الفصل أو لطالب: تُقسم على المربعات العشرة، وتُسجَّل الفترة معها */
function GiveBox({ d, c, term, at, update, onClose }: { d: RecordData; c: PaperClass; term: Term; at: { p: 0 | 1; s?: string }; update: Update; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  const who = at.s === undefined ? c.students : [at.s];
  const id = (s: string) => `${term.id}|${at.p}|${c.id}|${s}`;
  const [text, setText] = useState(mark(at.s === undefined ? WORK : (c.periods[at.p].rows[at.s].work ?? WORK)));
  const v = parseNum(text);
  const ok = v !== null && v <= WORK;
  const parts = ok ? spread(half(v)) : [];
  const same = parts.every((x) => x === parts[0]);
  const given = who.some((s) => d.flat[id(s)] !== undefined);
  const save = (n: number | undefined) => {
    update((x) => {
      const flat = { ...x.flat };
      for (const s of who) {
        if (n === undefined) delete flat[id(s)];
        else flat[id(s)] = n;
      }
      const key = `${term.id}|${at.p}|${c.id}`;
      // «أعطِ الكل» يسجّل الفترة أيضًا؛ وتغيير طالب واحد لا يسجّلها
      const closed = n !== undefined && at.s === undefined && !x.closed[key] ? { ...x.closed, [key]: dayKey(Date.now()) } : x.closed;
      return { ...x, flat, closed };
    });
    ref.current?.close();
  };
  return (
    <dialog ref={ref} className="cellbox" onClose={onClose} onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) save(half(v));
        }}
      >
        <h2>{at.s ?? `كل طلاب ${full(c)}`}</h2>
        <label className="fld">
          أعمال السنة، الفترة {PNAMES[at.p]} (من {num(WORK)})
          <input className={'numbox' + (ok ? '' : ' bad')} aria-invalid={!ok} inputMode="decimal" autoComplete="off" autoFocus value={text} onFocus={(e) => e.target.select()} onChange={(e) => setText(digits(e.target.value))} />
        </label>
        <p>{!ok ? `اكتب رقمًا من ٠ إلى ${num(WORK)}.` : same ? `تنقسم على المربعات العشرة: ${mark(parts[0])} في كل مربع.` : `تنقسم على المربعات العشرة: ${parts.map(mark).join('، ')}.`}</p>
        <p>{at.s === undefined ? 'تحلّ محل الدرجات المحسوبة لكل الفصل، وتُسجَّل الفترة. الدرجات اليومية والغياب تبقى في السجل.' : 'تحلّ محل الدرجة المحسوبة لهذا الطالب.'}</p>
        <div className="bar">
          <button className="b main" disabled={!ok}>{at.s === undefined ? 'أعطِ الكل' : 'احفظ'}</button>
          {given && <button className="b" type="button" onClick={() => save(undefined)}>رجّع الحساب التلقائي</button>}
          <button className="b" type="button" onClick={() => ref.current?.close()}>إلغاء</button>
        </div>
      </form>
    </dialog>
  );
}

function CellBox({ d, c, at, update, onClose }: { d: RecordData; c: PaperClass; at: { s: string; p: 0 | 1; week: string }; update: Update; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  const per = c.periods[at.p];
  const m = weekMark(d, c.ix, at.s, at.week, per.per);
  const id = `${c.id}|${at.s}|${at.week}`;
  const i = per.weeks.findIndex((w) => w.id === at.week);
  const v = per.rows[at.s].cells[i];
  const pct = (x: number) => `${num(Math.round(x * 100))}٪`;
  const line = (n: string, what: string, x: number | null) => (
    <tr>
      <th scope="row">{n}</th>
      <td>{what}</td>
      <td>{x === null ? 'لا يُحسب' : pct(x)}</td>
    </tr>
  );
  return (
    <dialog ref={ref} className="cellbox" onClose={onClose} onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
      <div>
        <h2>{at.s}</h2>
        <p>
          أسبوع {shortDate(at.week)} إلى {shortDate(addDays(at.week, 4))}: <b>{mark(v)}</b> من {mark(per.per)}
        </p>
        <table>
          <tbody>
            {line('الحضور', m.absent + m.excused ? `غياب ${num(m.absent)}، بعذر ${num(m.excused)}` : 'لم يغب', m.part.att)}
            {line('المشاركة', m.turns === null ? `درجات: ${num(m.stars)}` : m.turns ? `${mark(m.stars)} من ${num(m.turns)}` : m.stars ? `إضافية: ${mark(m.stars)}` : 'لم يأتِ دوره', m.part.part)}
            {line('الواجب', m.hw.length ? `${mark(m.hw.reduce((a, b) => a + b, 0))} من ${num(m.hw.length)}` : 'لم يُسجَّل واجب', m.part.hw)}
            {line('المهام', m.tasks.length ? m.tasks.map((t) => `${t.title} ${mark(t.got)}/${mark(t.out)}`).join('، ') : 'لا توجد مهمة', m.part.task)}
            <tr><th scope="row">الإكسات</th><td>{num(m.bad)}</td><td>{m.bad ? `تنقص ${mark(m.bad * d.rules.badCut)}` : ''}</td></tr>
            <tr><th scope="row">إضافية</th><td>{mark(m.bonus)}</td><td /></tr>
          </tbody>
        </table>
        <label className="fld">
          درجة أكتبها بيدي
          <NumBox value={d.over[id]} max={WORK} label="درجة الأسبوع بيدي" onSave={(x) => update((y) => ({ ...y, over: put(y.over, id, x) }))} />
        </label>
        <div className="bar">
          <button className="b main" onClick={() => ref.current?.close()}>تم</button>
          {d.over[id] !== undefined && <button className="b" onClick={() => update((y) => ({ ...y, over: put(y.over, id, undefined) }))}>رجّع الحساب التلقائي</button>}
        </div>
      </div>
    </dialog>
  );
}

const HW: [number, string, string][] = [[1, 'حلّه', 'ok'], [0.5, 'ناقص', 'mid'], [0, 'لم يحلّه', 'no'], [-1, 'معفى', 'free']];

function Daily({ d, c, events, edit, update }: { d: RecordData; c: PaperClass; events: StarEvent[]; edit: (put: StarEvent[], out: StarEvent[]) => void; update: Update }) {
  const today = dayKey(Date.now());
  const [day, setDay] = useState(today);
  const [task, setTask] = useState<{ title: string; out: string } | null>(null);
  const [bonus, setBonus] = useState<{ s: string; n: string; why: string } | null>(null);
  const items = d.items.filter((i) => i.k === c.id && i.day === day);
  const at = dayTime(day);
  const setItem = (id: string, f: (i: Item) => Item) => update((x) => ({ ...x, items: x.items.map((i) => (i.id === id ? f(i) : i)) }));
  const addItem = (kind: Item['kind'], title: string, out: number) => update((x) => ({ ...x, items: [...x.items, { id: newId(), k: c.id, day, kind, title, out, m: {} }] }));
  const attend = (s: string, to: 'here' | 'gone' | 'exc') => {
    const old = dayEvents(events, c.id, s, at).filter((e) => e.d === 0);
    if (to === 'here') edit([], old);
    else if (!old.length) edit(dayStars(events, c.id, s, at, 1).map(({ w: _, p: __, ...e }) => ({ ...e, d: 0 as const })), []);
    update((x) => ({ ...x, exc: put(x.exc, `${c.id}|${s}|${day}`, to === 'exc' ? 1 : undefined) }));
  };
  const count = (s: string, sign: 1 | -1, n: number, name: string) => {
    const last = dayEvents(events, c.id, s, at).filter((e) => e.d === sign).pop();
    return (
      <div className="cnt">
        <button aria-label={`أنقص ${name} لـ${s}`} disabled={!last} onClick={() => last && edit([], [last])}>−</button>
        <b>{num(n)}</b>
        <button aria-label={`زد ${name} لـ${s}`} onClick={() => edit(dayStars(events, c.id, s, at, 1).map(({ p, ...e }) => ({ ...e, d: sign, ...(sign > 0 && p !== undefined ? { p } : {}) })), [])}>+</button>
      </div>
    );
  };
  const out = task ? parseNum(task.out) : null;
  const extra = bonus ? parseNum(bonus.n) : null;
  return (
    <>
      <div className="bar">
        <button className="b" onClick={() => setDay(addDays(day, -1))}>اليوم السابق</button>
        <label className="date">
          <b>{dayName(day)} {shortDate(day)}</b>
          <input type="date" aria-label="اختر يومًا" value={day} max={today} onChange={(e) => e.target.value && setDay(e.target.value)} />
        </label>
        <button className="b" disabled={day >= today} onClick={() => setDay(addDays(day, 1))}>اليوم التالي</button>
        <span className="sp" />
        <button className="b main" onClick={() => addItem('hw', 'واجب', 1)}>أضف واجبًا</button>
        <button className="b main" onClick={() => setTask({ title: '', out: '' })}>أضف درجة للفصل</button>
      </div>
      {task && (
        <form
          className="bar card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!out) return;
            addItem('task', task.title.trim() || 'مهمة', out);
            setTask(null);
          }}
        >
          <label>اسم الدرجة <input autoFocus placeholder="مثال: نشاط الكسور" value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} /></label>
          <label>من كم؟ <input className="short" inputMode="decimal" value={task.out} onChange={(e) => setTask({ ...task, out: digits(e.target.value) })} /></label>
          <button className="b main" disabled={!out}>أضف</button>
          <button className="b" type="button" onClick={() => setTask(null)}>إلغاء</button>
        </form>
      )}
      <FitPane><div className="halves">{halves(c.students).map((part, h) => <div key={h} className="scroll">
        <table className="daily">
          <thead>
            <tr>
              <th>م</th>
              <th>اسم الطالب</th>
              <th>الحضور</th>
              <th>الدرجات</th>
              <th>الإكسات</th>
              {items.map((i) => (
                <th key={i.id}>
                  <input aria-label="الاسم" value={i.title} onChange={(e) => setItem(i.id, (x) => ({ ...x, title: digits(e.target.value) }))} />
                  <small>
                    {i.kind === 'hw' ? 'اضغط لتغيير الحالة' : `من ${mark(i.out)}`}
                    <button onClick={() => confirm(`تحذف «${i.title}» ودرجاته من هذا اليوم؟`) && update((x) => ({ ...x, items: x.items.filter((y) => y.id !== i.id) }))}>حذف</button>
                  </small>
                </th>
              ))}
              <th>درجة إضافية</th>
            </tr>
          </thead>
          <tbody>
            {part.map((s, i) => {
              const n = h * part0(c.students.length) + i;
              const e = c.ix.ev.get(`${s}|${day}`) ?? { stars: 0, turns: 0, bad: 0, absent: false };
              const state = !e.absent ? 'here' : d.exc[`${c.id}|${s}|${day}`] ? 'exc' : 'gone';
              const mine = c.ix.bonus.filter((b) => b.s === s && b.day === day);
              return (
                <tr key={s} className={state}>
                  <td className="no">{num(n + 1)}</td>
                  <th scope="row">{s}</th>
                  <td>
                    <div className="seg" role="group" aria-label={`حضور ${s}`}>
                      {([['here', 'حاضر'], ['gone', 'غائب'], ['exc', 'بعذر']] as const).map(([k, t]) => (
                        <button key={k} className={k} aria-pressed={state === k} onClick={() => attend(s, k)}>{t}</button>
                      ))}
                    </div>
                  </td>
                  <td>{count(s, 1, e.stars, 'الدرجات')}</td>
                  <td>{count(s, -1, e.bad, 'الإكسات')}</td>
                  {items.map((i) => {
                    if (i.kind === 'task') return <td key={i.id}><NumBox value={i.m[s]} max={i.out} group={i.id} label={`${i.title} ${s}`} onSave={(v) => setItem(i.id, (x) => ({ ...x, m: put(x.m, s, v) }))} /></td>;
                    const at = HW.findIndex(([v]) => v === hwOf(i, s, e.absent));
                    const [, text, cls] = HW[at];
                    return <td key={i.id}><button className={`hw ${cls}`} aria-label={`${i.title} ${s}: ${text}`} onClick={() => setItem(i.id, (x) => ({ ...x, m: { ...x.m, [s]: HW[(at + 1) % HW.length][0] } }))}>{text}</button></td>;
                  })}
                  <td className="extra">
                    {mine.map((b) => (
                      <span key={b.id}>
                        +{mark(b.n)} {b.why}
                        <button aria-label={`احذف درجة ${s} الإضافية`} onClick={() => update((x) => ({ ...x, bonus: x.bonus.filter((y) => y.id !== b.id) }))}>×</button>
                      </span>
                    ))}
                    {bonus?.s === s ? (
                      <form
                        onSubmit={(ev) => {
                          ev.preventDefault();
                          if (!extra) return;
                          update((x) => ({ ...x, bonus: [...x.bonus, { id: newId(), k: c.id, s, day, n: extra, why: bonus.why.trim() }] }));
                          setBonus(null);
                        }}
                      >
                        <input autoFocus className="short" inputMode="decimal" aria-label="كم درجة" placeholder="كم؟" value={bonus.n} onChange={(ev) => setBonus({ ...bonus, n: digits(ev.target.value) })} />
                        <input aria-label="السبب" placeholder="السبب" value={bonus.why} onChange={(ev) => setBonus({ ...bonus, why: ev.target.value })} />
                        <button className="b main" disabled={!extra}>أضف</button>
                      </form>
                    ) : (
                      <button className="b" aria-label={`درجة إضافية لـ${s}`} onClick={() => setBonus({ s, n: '', why: '' })}>+</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>)}</div></FitPane>
      <p className="tip">الدرجات والإكسات والغياب التي تسجّلها في الحصة تظهر هنا وحدها. الأسبوع الذي لا تضيف فيه واجبًا تُحسب درجة واجبه كاملة للجميع.</p>
    </>
  );
}

function Restore() {
  const [msg, setMsg] = useState('');
  return (
    <>
      <label className="b file">
        استرجع نسخة
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            const text = await f.text();
            const lost = lostNames(text);
            const n = restore(text);
            if (n !== null && lost.length) setMsg(`دخلت الدرجات ما عدا أسماء لم أجدها في فصولك: ${lost.join('، ')}. عدّل أسماءهم في الفصول لتطابق الملف، ثم استرجعه مرة ثانية.`);
            else if (n === null) setMsg('هذا الملف ليس نسخة من الدرجات أو الكشف.');
            else location.reload();
          }}
        />
      </label>
      {msg && <p className="note bad" role="alert">{msg}</p>}
    </>
  );
}

const SCHOOL: [keyof School, string][] = [['region', 'الإدارة'], ['office', 'المكتب'], ['school', 'المدرسة'], ['subject', 'المادة'], ['teacher', 'معلم المادة'], ['deputy', 'وكيل المدرسة'], ['principal', 'مدير المدرسة']];
const RULE: [keyof Rules, string, number][] = [
  ['att', 'وزن الحضور', 10],
  ['part', 'وزن المشاركة', 10],
  ['hw', 'وزن الواجب', 10],
  ['task', 'وزن المهام', 10],
  ['badCut', 'ما ينقصه كل إكس من درجة الأسبوع', 10],
  ['absCut', 'ما ينقصه كل غياب من الحضور (٠٫٥ يعني النصف)', 1],
];

function Settings({ d, term, classes, update, onSave }: { d: RecordData; term: Term; classes: PaperClass[]; update: Update; onSave: () => void }) {
  const setTerm = (f: (t: Term) => Term) => update((x) => ({ ...x, terms: x.terms.map((t) => (t.id === term.id ? f(t) : t)) }));
  const setSpan = (p: 0 | 1, side: 'from' | 'to', v: string) => v && setTerm((t) => ({ ...t, p: t.p.map((s, i) => (i === p ? { ...s, [side]: v } : s)) as Term['p'] }));
  const next = () => {
    const id = newId();
    const from = addDays(weekOf(term.p[1].to), 7);
    update((x) => ({ ...x, cur: id, terms: [...x.terms, { id, name: 'الفصل الدراسي الثاني', year: term.year, p: [{ from, to: addDays(from, 67) }, { from: addDays(from, 70), to: addDays(from, 137) }] }] }));
  };
  const [sigErr, setSigErr] = useState(false);
  const clash = term.p[1].from <= term.p[0].to;
  return (
    <div className="set">
      <section className="card">
        <h2>الفصل الدراسي</h2>
        <div className="bar">
          {d.terms.map((t) => <button key={t.id} className="b" aria-pressed={t.id === term.id} onClick={() => update((x) => ({ ...x, cur: t.id }))}>{t.name} {digits(t.year)}</button>)}
          <button className="b" onClick={next}>أضف فصلًا دراسيًا</button>
        </div>
        <div className="flds">
          <label className="fld">الاسم <input value={term.name} onChange={(e) => setTerm((t) => ({ ...t, name: e.target.value }))} /></label>
          <label className="fld">العام <input value={term.year} onChange={(e) => setTerm((t) => ({ ...t, year: digits(e.target.value) }))} /></label>
          {([0, 1] as const).map((p) => (
            <Fragment key={p}>
              <label className="fld">بداية الفترة {PNAMES[p]} <DateBox value={term.p[p].from} label={`بداية الفترة ${PNAMES[p]}`} onSave={(v) => setSpan(p, 'from', v)} /></label>
              <label className="fld">نهاية الفترة {PNAMES[p]} <DateBox value={term.p[p].to} label={`نهاية الفترة ${PNAMES[p]}`} onSave={(v) => setSpan(p, 'to', v)} /></label>
            </Fragment>
          ))}
        </div>
        {clash && <p className="note bad" role="alert">الفترة الثانية تبدأ قبل نهاية الأولى، فيُحسب بعض الأيام مرتين.</p>}
        <h3>الإجازات</h3>
        <p>اضغط أسبوع الإجازة ليخرج من الحساب. والأسبوع الذي لم ترصد فيه شيئًا يخرج وحده.</p>
        {([0, 1] as const).map((p) => (
          <div key={p} className="bar wks">
            <b>الفترة {PNAMES[p]}</b>
            {weeksOf(d, classes[0].ix, term.p[p]).map((w) => (
              <button key={w.id} className="b" aria-pressed={!!d.off[w.id]} onClick={() => update((x) => ({ ...x, off: put(x.off, w.id, x.off[w.id] ? undefined : 1) }))}>{shortDate(w.id)}</button>
            ))}
          </div>
        ))}
      </section>
      <section className="card">
        <h2>حساب أعمال السنة (٤٠)</h2>
        <p>الأربعون تُقسم بالتساوي على أسابيع الفترة، ودرجة كل أسبوع تُوزّع على هذه البنود حسب أوزانها. المشاركة هي ما أخذه الطالب من عدد أدواره وحصص المجموعات، ومن لم يأتِ دوره لا ينقص عليه شيء.</p>
        <div className="flds">
          {RULE.map(([k, n, max]) => (
            <label key={k} className="fld">{n} <NumBox value={d.rules[k]} max={max} label={n} onSave={(v) => v !== undefined && update((x) => ({ ...x, rules: { ...x.rules, [k]: v } }))} /></label>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>رأس الكشف</h2>
        <div className="flds">
          {SCHOOL.map(([k, n]) => (
            <label key={k} className="fld">{n} <input value={d.school[k]} onChange={(e) => update((x) => ({ ...x, school: { ...x.school, [k]: e.target.value } }))} /></label>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>توقيع الشهادات</h2>
        <p>اختر صورة توقيعك. تُحفظ في هذا المتصفح وفي نسختك الاحتياطية فقط، ولا تُنشر في الموقع.</p>
        <div className="bar">
          {d.sign && <img className="sigprev" src={d.sign} alt="توقيعك" />}
          <label className="b main">
            {d.sign ? 'غيّر التوقيع' : 'اختر صورة التوقيع'}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                try {
                  const sign = await readSign(f);
                  setSigErr(false);
                  update((x) => ({ ...x, sign }));
                } catch {
                  setSigErr(true);
                }
              }}
            />
          </label>
          {d.sign && <button className="b" onClick={() => update(({ sign: _, ...x }) => x)}>احذف التوقيع</button>}
        </div>
        {sigErr && <p className="note bad" role="alert">تعذّر فتح هذه الصورة. اختر صورة PNG أو JPG.</p>}
      </section>
      <section className="card">
        <h2>النسخة الاحتياطية</h2>
        <p>ملف واحد فيه الفصول والدرجات والكشف كله.</p>
        <div className="bar">
          <button className="b main" onClick={onSave}>نزّل نسخة</button>
          <Restore />
        </div>
      </section>
    </div>
  );
}
