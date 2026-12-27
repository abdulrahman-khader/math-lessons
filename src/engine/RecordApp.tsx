import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { GRADES, classesOf, useRoster } from './classes';
import { digits, num } from './digits';
import { EXAM, WORK, addDays, dayKey, dayName, dayTime, hwOf, indexOf, mark, parseNum, period, put, shortDate, useRecord, weekMark, weekOf, weeksOf, type Item, type RecordData, type Rules, type School, type Term } from './record';
import { AbsenceReport, Cover, FullReport, HomeworkReport, Sheet, StudentReport, type PaperClass } from './RecordPapers';
import { backup, byName, dayEvents, dayStars, restore, useStars, type StarEvent } from './stars';

type Tab = 'day' | 'sheet' | 'reports' | 'set';
type Report = 'full' | 'abs' | 'hw' | 'student';
type Update = (f: (d: RecordData) => RecordData) => void;
const TABS: [Tab, string][] = [['sheet', 'الكشف'], ['day', 'الرصد اليومي'], ['reports', 'التقارير'], ['set', 'الإعدادات']];
const REPORTS: [Report, string][] = [['full', 'التقرير الشامل'], ['abs', 'الغياب'], ['hw', 'الواجبات'], ['student', 'تقرير طالب']];
const PNAMES = ['الأولى', 'الثانية'] as const;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const WEEKMS = 7 * 86400000;

/** خانة رقم: تُحفظ عند الخروج منها أو Enter، وEnter ينتقل إلى الطالب التالي. الرقم الخاطئ لا يُحفظ ويبقى ظاهرًا بالأحمر */
function NumBox({ value, max, label, onSave, group }: { value: number | undefined; max: number; label: string; onSave: (v: number | undefined) => void; group?: string }) {
  const shown = mark(value);
  const [text, setText] = useState(shown);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    setText(shown);
    setBad(false);
  }, [shown]);
  const save = () => {
    if (!text.trim()) {
      setBad(false);
      if (value !== undefined) onSave(undefined);
      return true;
    }
    const v = parseNum(text);
    const ok = v !== null && v <= max;
    setBad(!ok);
    if (ok && v !== value) onSave(v);
    else if (ok) setText(shown);
    return ok;
  };
  return (
    <input
      className={'numbox' + (bad ? ' bad' : '')}
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      aria-invalid={bad}
      title={bad ? `اكتب رقمًا من ٠ إلى ${num(max)}` : undefined}
      data-group={group}
      value={text}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setText(digits(e.target.value))}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' || !save() || !group) return;
        const all = [...document.querySelectorAll<HTMLInputElement>('input.numbox')].filter((x) => x.dataset.group === group);
        all[all.indexOf(e.currentTarget) + 1]?.focus();
      }}
    />
  );
}

/** ورقة بعرض A4 تُصغَّر أو تُكبَّر لتملأ عرض الشاشة */
function Fit({ children }: { children: ReactNode }) {
  const [z, setZ] = useState(1);
  useEffect(() => {
    const f = () => setZ(Math.min(1.5, Math.max(0.62, (document.documentElement.clientWidth - 48) / 1123)));
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return (
    <div className="fit">
      <div style={{ zoom: z }}>{children}</div>
    </div>
  );
}

export function RecordApp() {
  const { roster } = useRoster();
  const { events, edit } = useStars();
  const { data: d, update, failed } = useRecord();
  const [tab, setTab] = useState<Tab>('sheet');
  const [pick, setPick] = useState('');
  const [report, setReport] = useState<Report>('full');
  const [who, setWho] = useState('');
  const [cell, setCell] = useState<{ s: string; p: 0 | 1; week: string } | null>(null);
  const [printing, setPrinting] = useState<'one' | 'all' | 'students' | null>(null);
  const term = d.terms.find((t) => t.id === d.cur)!;

  const classes = useMemo<PaperClass[]>(
    () =>
      GRADES.flatMap((g) =>
        classesOf(roster, g.k)
          .filter((c) => c.students.length)
          .map((c) => {
            const ix = indexOf(d, events, c.id);
            const students = [...c.students].sort(byName);
            return { id: c.id, grade: `${g.name.replace('الصف ', '')} الابتدائي`, name: c.name.replace(/^(ال)?فصل\s+/, ''), students, ix, periods: [period(d, ix, students, term, 0), period(d, ix, students, term, 1)] };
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
  useEffect(() => {
    if (!printing) return;
    let live = true;
    const end = () => setPrinting(null);
    window.addEventListener('afterprint', end);
    document.fonts.ready.then(() => requestAnimationFrame(() => live && window.print()));
    return () => {
      live = false;
      window.removeEventListener('afterprint', end);
    };
  }, [printing]);

  const save = () => {
    const a = document.createElement('a');
    update((x) => ({ ...x, saved: Date.now() }));
    a.href = URL.createObjectURL(new Blob([backup()], { type: 'application/json' }));
    a.download = `نسخة-الكشف-والنجوم-${dayKey(Date.now())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  if (!c)
    return (
      <div className="empty">
        <h1>كشف المتابعة</h1>
        <p>لا توجد أسماء طلاب في هذا المتصفح. أضف الفصول من صفحة نجم الأسبوع، أو استرجع نسخة احتياطية.</p>
        <a className="b main" href="stars.html">أضف الفصول</a>
        <Restore />
      </div>
    );

  const paper = (r: Report, x: PaperClass) =>
    r === 'full' ? <FullReport d={d} term={term} c={x} /> : r === 'abs' ? <AbsenceReport d={d} term={term} c={x} /> : r === 'hw' ? <HomeworkReport d={d} term={term} c={x} /> : <StudentReport d={d} term={term} c={x} s={student} />;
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
          <div className="bar" role="group" aria-label="الفصل">
            {classes.map((x) => (
              <button key={x.id} className="b" aria-pressed={x.id === c.id} onClick={() => setPick(x.id)}>
                {x.grade} ({x.name})
              </button>
            ))}
          </div>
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
                {([0, 1] as const).map((p) => <PeriodBox key={p} c={c} term={term} p={p} update={update} />)}
                <div className="prints">
                  <button className="b main" onClick={() => setPrinting('one')}>اطبع هذا الفصل</button>
                  <button className="b" onClick={() => setPrinting('all')}>اطبع السجل كاملًا</button>
                </div>
              </div>
              <Fit>
                <Sheet
                  d={d}
                  term={term}
                  c={c}
                  onCell={(s, p, week) => setCell({ s, p, week })}
                  exam={(s, p) => {
                    const id = `${term.id}|${p}|${c.id}|${s}`;
                    return <NumBox key={id} value={d.exam[id]} max={EXAM} group={`exam${p}`} label={`تحريري ${s}، الفترة ${PNAMES[p]}`} onSave={(v) => update((x) => ({ ...x, exam: put(x.exam, id, v) }))} />;
                  }}
                />
              </Fit>
              <p className="tip">اضغط أي درجة أسبوع لترى كيف حُسبت أو تغيّرها. واكتب درجة الاختبار في خانة «التحريري»، وزر الإدخال ينقلك إلى الطالب التالي.</p>
            </>
          )}
          {tab === 'day' && <Daily key={c.id} d={d} c={c} events={events} edit={edit} update={update} />}
          {tab === 'reports' && (
            <>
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
                <button className="b main" onClick={() => setPrinting('one')}>اطبع</button>
                {report === 'student' && <button className="b" onClick={() => setPrinting('students')}>اطبع كل طلاب الفصل</button>}
              </div>
              <Fit>{paper(report, c)}</Fit>
            </>
          )}
          {tab === 'set' && <Settings d={d} term={term} classes={classes} update={update} onSave={save} />}
        </main>
        {cell && <CellBox d={d} c={c} at={cell} update={update} onClose={() => setCell(null)} />}
      </div>
      {printing && (
        <div className="print">
          {printing === 'all' ? (
            <>
              <Cover d={d} term={term} classes={classes} />
              {classes.map((x) => <Sheet key={x.id} d={d} term={term} c={x} />)}
            </>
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

/** حال الفترة وزر «سجّل الفترة»: يحسب أعمال السنة من ٤٠ لكل طالب على ما رُصد، ويبقى الاختبار للمعلم */
function PeriodBox({ c, term, p, update }: { c: PaperClass; term: Term; p: 0 | 1; update: Update }) {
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
      {per.closed ? <button className="b" onClick={open}>إلغاء التسجيل</button> : <button className="b main" disabled={!on} onClick={close}>سجّل الفترة {PNAMES[p]}</button>}
    </section>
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
            {line('المشاركة', `نجوم: ${num(m.stars)}`, m.part.part)}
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
    else if (!old.length) edit(dayStars(events, c.id, s, at, 1).map(({ w: _, ...e }) => ({ ...e, d: 0 as const })), []);
    update((x) => ({ ...x, exc: put(x.exc, `${c.id}|${s}|${day}`, to === 'exc' ? 1 : undefined) }));
  };
  const count = (s: string, sign: 1 | -1, n: number, name: string) => {
    const last = dayEvents(events, c.id, s, at).filter((e) => e.d === sign).pop();
    return (
      <div className="cnt">
        <button aria-label={`أنقص ${name} لـ${s}`} disabled={!last} onClick={() => last && edit([], [last])}>−</button>
        <b>{num(n)}</b>
        <button aria-label={`زد ${name} لـ${s}`} onClick={() => edit(dayStars(events, c.id, s, at, 1).map((e) => ({ ...e, d: sign })), [])}>+</button>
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
      <div className="scroll">
        <table className="daily">
          <thead>
            <tr>
              <th>م</th>
              <th>اسم الطالب</th>
              <th>الحضور</th>
              <th>النجوم</th>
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
            {c.students.map((s, n) => {
              const e = c.ix.ev.get(`${s}|${day}`) ?? { stars: 0, bad: 0, absent: false };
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
                  <td>{count(s, 1, e.stars, 'النجوم')}</td>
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
      </div>
      <p className="tip">النجوم والإكسات والغياب التي تسجّلها في الحصة تظهر هنا وحدها. الأسبوع الذي لا تضيف فيه واجبًا تُحسب درجة واجبه كاملة للجميع.</p>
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
            const n = restore(await f.text());
            if (n === null) setMsg('هذا الملف ليس نسخة من النجوم أو الكشف.');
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
  ['starsFull', 'نجوم الأسبوع للمشاركة الكاملة', 50],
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
              <label className="fld">بداية الفترة {PNAMES[p]} <input type="date" value={term.p[p].from} onChange={(e) => setSpan(p, 'from', e.target.value)} /></label>
              <label className="fld">نهاية الفترة {PNAMES[p]} <input type="date" value={term.p[p].to} onChange={(e) => setSpan(p, 'to', e.target.value)} /></label>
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
        <p>الأربعون تُقسم بالتساوي على أسابيع الفترة، ودرجة كل أسبوع تُوزّع على هذه البنود حسب أوزانها.</p>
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
        <h2>النسخة الاحتياطية</h2>
        <p>ملف واحد فيه الفصول والنجوم والكشف كله.</p>
        <div className="bar">
          <button className="b main" onClick={onSave}>نزّل نسخة</button>
          <Restore />
        </div>
      </section>
    </div>
  );
}
