import { FitPane } from './FitPane';
import { IconFull } from './components/icons';
import { fullscreen } from './full';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { EXAMS, HOLIDAYS, PLAN, SUBJECTS, WEEKS, type Subject } from './plan-data';
import { allSlots, ar, classList, className, DAYS, fileOf, holiday, keyOf, loadPlan, nearWeek, nextSlot, plus, ready, savePlan, schedule, short, subjectName, titleOf, type PlanData, type Slot, type Table } from './plan';

type Tab = 'week' | 'term' | 'table';
const tabOf = (): Tab => (location.hash === '#term' ? 'term' : location.hash === '#table' ? 'table' : 'week');
/** الشريط العلوي نفسه في الصفحة الأولى (`build.mjs`): الأقسام والترتيب والشكل */
const SITE: [string, string, Tab?][] = [['./', 'الفصول'], ['./#day', 'مهام اليوم'], ['#week', 'الجدول', 'week'], ['#term', 'الخطة', 'term'], ['record.html', 'الكشف']];
const SCHOOL = [0, 1, 2, 3, 4];
const EMPTY: Table = { cells: [], times: Array.from({ length: 7 }, () => ['', '']) };
const weekName = (n: number) => `الأسبوع ${ar(n)}`;
const span = (sunday: string) => `${short(sunday)} – ${short(plus(sunday, 4))}`;

export function PlanApp() {
  const [p, setP] = useState<PlanData>(loadPlan);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>(tabOf);
  const today = keyOf(new Date());
  const [week, setWeek] = useState(() => nearWeek(today));
  useEffect(() => {
    void ready().then(setP);
    const on = (e: StorageEvent) => e.key === 'plan' && setP(loadPlan());
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  // القسم في الرابط، فالشريط وزر الرجوع في المتصفح يعملان كالصفحة الأولى
  useEffect(() => {
    const on = () => setTab(tabOf());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (t: Tab) => { location.hash = t; };
  const change = (f: (x: PlanData) => PlanData) => {
    const next = f(loadPlan());
    setP(next);
    setFailed(!savePlan(next));
  };
  const slots = useMemo(() => allSlots(p), [p]);
  const none = !p.table?.cells.length;
  return (
    <div className="screen">
      <header className="site">
        <nav aria-label="أقسام الموقع">
          {SITE.map(([href, n, k]) => (
            <a key={href} href={href} aria-current={k && k === (tab === 'table' ? 'week' : tab) ? 'page' : undefined}>{n}</a>
          ))}
          <button aria-label="ملء الشاشة" title="ملء الشاشة" onClick={fullscreen}><IconFull /></button>
        </nav>
      </header>
      {failed && <p className="note bad" role="alert">لم يُحفظ آخر تغيير: المتصفح يمنع الحفظ.</p>}
      {none && tab !== 'table' && (
        <p className="note">
          جدول الحصص فارغ في هذا المتصفح. <button className="b" onClick={() => go('table')}>اكتب الجدول</button>
        </p>
      )}
      <main>
        {tab === 'week' && <Week p={p} slots={slots} week={week} today={today} onWeek={setWeek} onEdit={() => go('table')} change={change} />}
        {tab === 'term' && <TermPlan p={p} now={nearWeek(today)} onWeek={(w) => { setWeek(w); go('week'); }} />}
        {tab === 'table' && <TableEdit table={p.table ?? EMPTY} onSave={(table) => change((x) => ({ ...x, table }))} onBack={() => go('week')} />}
      </main>
    </div>
  );
}

/** أيام الأسبوع بحصصها، كجدول المعلم، وفي كل حصة درسها */
function Week({ p, slots, week, today, onWeek, onEdit, change }: { p: PlanData; slots: Slot[]; week: number; today: string; onWeek: (w: number) => void; onEdit: () => void; change: (f: (x: PlanData) => PlanData) => void }) {
  const sunday = WEEKS[week - 1];
  const times = p.table?.times ?? EMPTY.times;
  const now = nearWeek(today);
  const set = (key: string, v: 'stay' | 'next') =>
    change((x) => {
      const adj = { ...x.adj };
      if (adj[key] === v) delete adj[key];
      else adj[key] = v;
      return { ...x, adj };
    });
  const cell = (s: Slot) => {
    const file = fileOf(s.sub, s.item);
    const next = s.item ? nextSlot(slots, s) : undefined;
    const more = next && p.adj[next.key] === 'stay';
    return (
      <div className="pcell" data-c={s.c} data-sub={s.sub}>
        <b>{className(s.c)} {s.sub === 'f4' && <small>{subjectName(s)}</small>}</b>
        {file ? <a href={file}>{titleOf(s)}</a> : <span className={s.item ? undefined : 'dim'}>{titleOf(s)}</span>}
        {(s.item?.code || s.item?.page || s.again) && <small>{[s.again && 'تكملة', s.item?.code, s.item?.page && `ص ${ar(s.item.page)}`].filter(Boolean).join('، ')}</small>}
        {s.item && !s.spare && next && !next.exam && (more || !next.spare) && (
          <button className="lnk" aria-pressed={!!more} onClick={() => set(next.key, 'stay')}>{more ? 'تراجع عن التكملة' : 'نكمله الحصة القادمة'}</button>
        )}
        {s.spare && <button className="lnk" onClick={() => set(s.key, 'next')}>ابدأ الدرس التالي</button>}
        {s.item && p.adj[s.key] === 'next' && <button className="lnk" onClick={() => set(s.key, 'next')}>كرّر الدرس السابق</button>}
      </div>
    );
  };
  return (
    <>
      <div className="bar">
        <button className="b" disabled={week === 1} onClick={() => onWeek(week - 1)}>الأسبوع السابق</button>
        <h2>{weekName(week)} <small>{span(sunday)}</small></h2>
        <button className="b" disabled={week === WEEKS.length} onClick={() => onWeek(week + 1)}>الأسبوع التالي</button>
        {week !== now && <button className="b main" onClick={() => onWeek(now)}>الأسبوع الحالي</button>}
        <span className="sp" />
        <button className="b" onClick={onEdit}>عدّل الجدول</button>
      </div>
      <FitPane max={1.3}><div className="card pweek">
        <table>
          <thead>
            <tr>
              <th>اليوم</th>
              {times.map((t, i) => <th key={i}>{ar(i + 1)}<small>{t[0]}</small></th>)}
            </tr>
          </thead>
          <tbody>
            {SCHOOL.map((d) => {
              const day = plus(sunday, d);
              const off = holiday(day);
              return (
                <tr key={d} className={day === today ? 'now' : undefined}>
                  <th scope="row">{DAYS[d]}<small>{short(day)}</small></th>
                  {off ? (
                    <td className="off" colSpan={times.length}>{off.name}</td>
                  ) : (
                    times.map((_, i) => {
                      const s = slots.find((x) => x.day === day && x.n === i + 1);
                      return <td key={i} data-n={`${ar(i + 1)}  ${times[i][0]}`} className={s ? undefined : 'free'}>{s && cell(s)}</td>;
                    })
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div></FitPane>
      <p className="tip">إذا لم يكتمل الدرس فاضغط «نكمله الحصة القادمة»، فينتقل ما بعده يومًا واحدًا. حصتا اليوم الواحد درسهما واحد، وفصلا الرابع على الدرس نفسه دائمًا. والحصة الزائدة يتكرر فيها درس سابق.</p>
    </>
  );
}

/** دروس الفصل الدراسي كله لمادة، أسبوعًا أسبوعًا، والإجازات في مكانها */
function TermPlan({ p, now, onWeek }: { p: PlanData; now: number; onWeek: (w: number) => void }) {
  const [sub, setSub] = useState<Subject>('g2');
  const late = classList()
    .map((c) => ({ ...c, left: p.table?.cells.some((x) => x.c === c.c && x.sub === sub) ? schedule(p, c.c, sub).left.length : 0 }))
    .filter((c) => c.left > 0);
  return (
    <>
      <div className="bar" role="group" aria-label="المادة">
        {(Object.keys(SUBJECTS) as Subject[]).map((k) => <button key={k} className="b" aria-pressed={k === sub} onClick={() => setSub(k)}>{SUBJECTS[k].name}</button>)}
      </div>
      {late.map((c) => <p key={c.c} className="note">{c.name}: الحصص الباقية لا تكفي، ويبقى من الخطة {ar(c.left)} بلا حصة.</p>)}
      <FitPane max={1.3} min={0.5}><div className="pterm">
        {WEEKS.map((w, i) => {
          const before = HOLIDAYS.find((h) => h.from > plus(i ? WEEKS[i - 1] : '2027-01-10', 4) && h.to < w);
          const inside = HOLIDAYS.find((h) => h.from <= plus(w, 4) && h.to >= w);
          return (
            <Fragment key={w}>
              {before && i > 0 && <section className="card hol"><h3>{before.name}</h3><p>{short(before.from)} – {short(before.to)}</p></section>}
              <section className={'card' + (i + 1 === now ? ' now' : '')}>
                <h3><button className="lnk" onClick={() => onWeek(i + 1)}>{weekName(i + 1)}</button>{i + 1 === now && <em>الحالي</em>}</h3>
                <p>{span(w)}</p>
                {inside && <p className="inhol">{inside.name} حتى {short(inside.to)}</p>}
                {EXAMS[i + 1] ? (
                  <p><b>{EXAMS[i + 1]}</b></p>
                ) : (
                  <ol>
                    {PLAN[sub][i].map((x, j, all) => (
                      <li key={x.id} className={x.kind}>
                        {x.chapter !== all[j - 1]?.chapter && <small>{x.chapter}</small>}
                        {x.code && <b>{x.code}</b>} {fileOf(sub, x) ? <a href={fileOf(sub, x)}>{x.title}</a> : x.title}
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </Fragment>
          );
        })}
      </div></FitPane>
    </>
  );
}

/** تعديل الجدول: لكل خانة فصلها ومادتها، ولكل حصة وقتها */
function TableEdit({ table, onSave, onBack }: { table: Table; onSave: (t: Table) => void; onBack: () => void }) {
  const choices = classList().flatMap((c) => (c.c.startsWith('g2') ? [{ v: `${c.c}|g2`, n: c.name }] : [{ v: `${c.c}|g4`, n: c.name }, { v: `${c.c}|f4`, n: `مهارات ${c.name}` }]));
  const at = (d: number, n: number) => table.cells.find((x) => x.d === d && x.n === n);
  const put = (d: number, n: number, v: string) => {
    const rest = table.cells.filter((x) => x.d !== d || x.n !== n);
    const [c, sub] = v.split('|');
    onSave({ ...table, cells: v ? [...rest, { d, n, c, sub: sub as Subject }] : rest });
  };
  const time = (i: number, j: 0 | 1, v: string) => onSave({ ...table, times: table.times.map((t, k) => (k === i ? (j ? [t[0], ar(v)] : [ar(v), t[1]]) : t)) as Table['times'] });
  return (
    <>
      <div className="bar">
        <h2>تعديل الجدول</h2>
        <span className="sp" />
        <button className="b main" onClick={onBack}>رجوع للجدول</button>
      </div>
      <FitPane max={1.3}><div className="card pedit">
        <table>
          <thead>
            <tr>
              <th>اليوم</th>
              {table.times.map((t, i) => (
                <th key={i}>
                  {ar(i + 1)}
                  <input aria-label={`بداية الحصة ${ar(i + 1)}`} value={t[0]} onChange={(e) => time(i, 0, e.target.value)} />
                  <input aria-label={`نهاية الحصة ${ar(i + 1)}`} value={t[1]} onChange={(e) => time(i, 1, e.target.value)} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCHOOL.map((d) => (
              <tr key={d}>
                <th scope="row">{DAYS[d]}</th>
                {table.times.map((_, i) => {
                  const x = at(d, i + 1);
                  return (
                    <td key={i}>
                      <select aria-label={`${DAYS[d]}، الحصة ${ar(i + 1)}`} data-c={x?.c} value={x ? `${x.c}|${x.sub}` : ''} onChange={(e) => put(d, i + 1, e.target.value)}>
                        <option value="">فاضي</option>
                        {choices.map((c) => <option key={c.v} value={c.v}>{c.n}</option>)}
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div></FitPane>
      <p className="tip">كل تغيير يُحفظ وحده، وتتوزع الدروس من جديد على الحصص.</p>
    </>
  );
}
