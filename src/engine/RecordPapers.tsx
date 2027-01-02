import { Fragment, useMemo, type ReactNode } from 'react';
import cert2 from './assets/cert-g2.webp';
import cert4 from './assets/cert-g4.webp';
import { DESIGNS, FINALS, drawCert, drawFinal } from './certs';
import { LEVELS, finalWords, levelOf, type Level } from './finals';
import { digits, num } from './digits';
import { history, NO_WHY, COLS, PART_NAMES, WORK, dayName, mark, shortDate, ordinal, summary, type Index, type Period, type RecordData, type Span, type Term } from './record';

/** أوراق A4 بالعرض: كشف المتابعة كشكل المدرسة، والغلاف، والتقارير. ما على الشاشة هو ما يُطبع */
export interface PaperClass {
  id: string;
  /** g2 أو g4 */
  gradeKey: string;
  /** «الرابع الابتدائي» */
  grade: string;
  /** «أ»، وفارغ إن كان للصف فصل واحد اسمه اسم الصف */
  name: string;
  students: string[];
  ix: Index;
  periods: [Period, Period];
  /** المادة كما تُكتب في الورقة */
  subject: string;
  /** الدرجة العليا للاختبار: ٢٠ للرياضيات و٦٠ للمهارات الحياتية */
  exam: number;
}
/** اسم الفصل بلا «فصل» ولا اسم الصف: «فصل أ» و«ثاني أ» ← «أ». و«ثاني» وحده يعني الصف نفسه إن لم يكن له فصل غيره */
export const section = (name: string, grade: string, only: boolean) => {
  const word = grade.replace(/^الصف\s+/, '').replace(/^ال/, '');
  const bare = name.trim().replace(/^(ال)?فصل\s+/, '');
  const rest = bare.replace(new RegExp(`^(الصف\\s+)?(ال)?${word}(\\s+(ال)?[اإ]بتدائي)?(?=\\s|$)\\s*`), '');
  return rest || (only ? '' : bare);
};
/** «الرابع الابتدائي (أ)» */
export const full = (c: PaperClass) => c.grade + (c.name ? ` (${c.name})` : '');
const PERIODS = ['الفترة الأولى', 'الفترة الثانية'] as const;
/** صفوف الكشف الورقي، ويزيد إن زاد الطلاب */
const ROWS = 23;
const whole = (t: Term): Span => ({ from: t.p[0].from, to: t.p[1].to > t.p[0].to ? t.p[1].to : t.p[0].to });
const title = (n: string) => (n ? `أ. ${n}` : '');

function Head({ d, term, name }: { d: RecordData; term: Term; name: string }) {
  const s = d.school;
  return (
    <div className="phead">
      <div>
        <b>المملكة العربية السعودية</b>
        <span>وزارة التعليم</span>
        <span>{s.region}</span>
      </div>
      <div className="ptitle">
        <b>{name}</b>
        <span>
          {term.name} — العام الدراسي {digits(term.year)}
        </span>
      </div>
      <div className="pend">
        <b>{s.office}</b>
        <span>{s.school}</span>
      </div>
    </div>
  );
}
function Info({ d, c, student }: { d: RecordData; c: PaperClass; student?: string }) {
  const cells: [string, string][] = [['المادة', c.subject], ['الصف', c.grade], ['الفصل', c.name], student ? ['الطالب', student] : ['معلم المادة', d.school.teacher]];
  return (
    <div className="pinfo">
      {cells.map(([a, b]) => (
        <div key={a}>
          <b>{a}</b>
          <span>{b}</span>
        </div>
      ))}
    </div>
  );
}
function Foot({ d }: { d: RecordData }) {
  const s = d.school;
  return (
    <div className="pfoot">
      <span><b>معلم المادة:</b> {title(s.teacher)}</span>
      <span><b>وكيل المدرسة:</b> {title(s.deputy)}</span>
      <span><b>مدير المدرسة:</b> {title(s.principal)}</span>
    </div>
  );
}
function Paper({ d, term, name, c, student, children }: { d: RecordData; term: Term; name: string; c: PaperClass; student?: string; children: ReactNode }) {
  return (
    <section className="paper">
      <Head d={d} term={term} name={name} />
      <Info d={d} c={c} student={student} />
      <div className="pbody">{children}</div>
      <Foot d={d} />
    </section>
  );
}

/** مربعات دفتر الرياضيات وعلاماتها خلف الغلاف */
function CoverArt() {
  const lines = Array.from({ length: 44 }, (_, i) => `M${i * 24 + 12} 0V739`).join('') + Array.from({ length: 31 }, (_, i) => `M0 ${i * 24 + 10}H1069`).join('');
  const marks: [string, number, number, string][] = [['+', 880, 230, '#a9bfd8'], ['×', 850, 440, '#b6d2c6'], ['÷', 950, 350, '#e6c4bb'], ['−', 70, 480, '#ead5b0'], ['=', 80, 260, '#e6c4bb'], ['٧', 800, 170, '#ead5b0'], ['٣', 930, 150, '#b6d2c6'], ['٥', 90, 160, '#a9bfd8'], ['٢', 210, 190, '#e6c4bb'], ['٩', 90, 590, '#a9bfd8']];
  return (
    <svg className="cgrid" viewBox="0 0 1069 739" aria-hidden="true">
      <path d={lines} stroke="#eef2f5" fill="none" />
      {marks.map(([t, x, y, c]) => <text key={t} x={x} y={y} fill={c} fontSize="54" fontWeight="700" textAnchor="middle">{t}</text>)}
      <path d="M915 600h110l-55-95z" fill="none" stroke="#ead5b0" strokeWidth="6" />
      <circle cx="840" cy="545" r="28" fill="none" stroke="#a9bfd8" strokeWidth="5" />
      <path d="M190 490l56 12-12 56-56-12z" fill="none" stroke="#b6d2c6" strokeWidth="6" />
    </svg>
  );
}

export function Cover({ d, term, classes }: { d: RecordData; term: Term; classes: PaperClass[] }) {
  const s = d.school;
  return (
    <section className="paper cover">
      <CoverArt />
      <Head d={d} term={term} name="" />
      <div className="cbox">
        <span>سجل متابعة الطلاب في مادة</span>
        <b>{s.subject}</b>
        <i aria-hidden="true">
          <em>+</em>
          <em>−</em>
          <em>×</em>
          <em>÷</em>
        </i>
        <span>
          {term.name} | العام الدراسي {digits(term.year)}
        </span>
      </div>
      <div className="cclasses">
        {classes.map((c) => (
          <span key={c.id}>
            {full(c)}
          </span>
        ))}
      </div>
      <div className="csign">
        <div><span>معلم المادة</span><b>{title(s.teacher)}</b></div>
        <div><span>وكيل المدرسة</span><b>{title(s.deputy)}</b></div>
        <div><span>مدير المدرسة</span><b>{title(s.principal)}</b></div>
      </div>
    </section>
  );
}

/** الكشف. على الشاشة: لمس خانة أسبوع يفتح تفصيلها، وخانة التحريري تُكتب مباشرة.
 *  المطبوع لا يكتب مجموعًا لفترة لم تُسجَّل، حتى لا يُسلَّم مجموع ناقص */
export function Sheet({ d, term, c, detail, onCell, onPart, onWork, exam }: { detail?: boolean; onPart?: (s: string, p: 0 | 1) => void; d: RecordData; term: Term; c: PaperClass; onCell?: (s: string, p: 0 | 1, week: string) => void; onWork?: (s: string, p: 0 | 1) => void; exam?: (s: string, p: 0 | 1, row: number) => ReactNode }) {
  const rows = Math.max(ROWS, c.students.length);
  const used = c.periods.map((p) => p.weeks.map((w, i) => ({ ...w, i })).filter((w) => w.state === 'on' || w.state === 'wait'));
  // الكشف بالمربعات العشرة كشكل المدرسة على الشاشة وفي الورق. والتفصيلي: خانة لكل بند
  const parts = c.periods.map((p) => (detail ? p.shares : undefined));
  const cols = used.map((u, p) => parts[p]?.length ?? (c.periods[p].shares ? COLS : Math.max(COLS, u.length)));
  return (
    <Paper d={d} term={term} c={c} name={parts.some(Boolean) ? 'كشف أعمال السنة بالتفصيل' : 'كشف متابعة الطلاب'}>
      <table className={'sheet' + (rows > ROWS ? ' many' : '')}>
        <colgroup>
          <col style={{ width: '2.9%' }} />
          <col style={{ width: '18.3%' }} />
          {cols.map((n, p) => [
            ...Array.from({ length: n }, (_, i) => <col key={`${p}${i}`} style={{ width: `${24.8 / n}%` }} />),
            <col key={`${p}w`} style={{ width: '4.7%' }} />,
            <col key={`${p}e`} style={{ width: '5.2%' }} />,
            <col key={`${p}t`} style={{ width: '4.7%' }} />,
          ])}
        </colgroup>
        <thead>
          <tr>
            <th rowSpan={2}>م</th>
            <th rowSpan={2}>اسم الطالب</th>
            {PERIODS.map((n, p) => (
              <th key={n} colSpan={cols[p] + 3} className="pstart">
                {n}
              </th>
            ))}
          </tr>
          <tr className="sub">
            {cols.map((n, p) => [
              ...(parts[p]?.map(([k, max], i) => (
                <th key={`${p}${k}`} className={i ? undefined : 'pstart'}>
                  {PART_NAMES[k]}<small>{num(max)}</small>
                </th>
              )) ?? [
                <th key={`${p}a`} colSpan={n} className="pstart">
                  المهام الأدائية والمشاركة والتفاعل
                </th>,
              ]),
              <th key={`${p}w`} className="sum">
                المجموع<small>{num(WORK)}</small>
              </th>,
              <th key={`${p}e`} className="two">
                <span>تقويم تراكمي</span>
                <span>
                  التحريري<small>{num(c.exam)}</small>
                </span>
              </th>,
              <th key={`${p}t`} className="sum">
                المجموع<small>{num(WORK + c.exam)}</small>
              </th>,
            ])}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => {
            const s = c.students[i] as string | undefined;
            return (
              <tr key={i}>
                <td className="no">{num(i + 1)}</td>
                <th scope="row">{s}</th>
                {c.periods.map((per, p) => {
                  const r = s === undefined ? undefined : per.rows[s];
                  return [
                    ...Array.from({ length: cols[p] }, (_, j) => {
                      if (parts[p]) {
                        const text = per.weeks.some((w) => w.state === 'on') ? mark(r?.level?.parts[j]) : '';
                        return (
                          <td key={`${p}${j}`} className={'cell' + (j ? '' : ' pstart')}>
                            {text}
                          </td>
                        );
                      }
                      const w = used[p][j] as (typeof used)[number][number] | undefined;
                      const v = r?.flat ? (r.flat[j] ?? null) : w && r ? r.cells[w.i] : null;
                      const open = per.shares && s !== undefined && v !== null && onPart;
                      const go = !r?.flat && w && s !== undefined && w.state === 'on' && onCell;
                      const text = mark(v);
                      return (
                        <td key={`${p}${j}`} className={'cell' + (j ? '' : ' pstart') + (!r?.flat && w && r?.hand[w.i] ? ' hand' : '')}>
                          {open ? (
                            <button aria-label={`تفصيل درجة ${s}، الفترة ${p ? 'الثانية' : 'الأولى'}، مربع ${num(j + 1)}`} onClick={() => open(s, p as 0 | 1)}>{text}</button>
                          ) : go ? (
                            <button aria-label={`${s}، أسبوع ${shortDate(w.id)}، ${text}`} onClick={() => go(s, p as 0 | 1, w.id)}>
                              {text}
                            </button>
                          ) : (
                            text
                          )}
                        </td>
                      );
                    }),
                    <td key={`${p}w`} className={'sum' + (per.closed ? '' : ' live')}>
                      {s !== undefined && onWork ? (
                        <button aria-label={`أعمال السنة ${s}، الفترة ${p ? 'الثانية' : 'الأولى'}`} onClick={() => onWork(s, p as 0 | 1)}>{mark(r?.work)}</button>
                      ) : per.closed || detail ? (
                        mark(r?.work)
                      ) : (
                        ''
                      )}
                    </td>,
                    <td key={`${p}e`}>{s !== undefined && exam ? exam(s, p as 0 | 1, i) : mark(r?.exam)}</td>,
                    <td key={`${p}t`} className="sum tot">{mark(r?.total)}</td>,
                  ];
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </Paper>
  );
}

const dates = (list: string[]) => list.map(shortDate).join('، ');

export function FullReport({ d, term, c }: { d: RecordData; term: Term; c: PaperClass }) {
  const span = whole(term);
  return (
    <Paper d={d} term={term} c={c} name="التقرير الشامل">
      <table className="rep">
        <thead>
          <tr>
            {['م', 'اسم الطالب', 'غياب', 'بعذر', 'الدرجات', 'إكسات', 'الواجبات', 'المهام', 'إضافية'].map((x) => <th key={x}>{x}</th>)}
            {PERIODS.map((x) => <th key={x}>{x}<small>{num(WORK + c.exam)}</small></th>)}
          </tr>
        </thead>
        <tbody>
          {c.students.map((s, i) => {
            const r = summary(d, c.ix, s, span);
            const got = r.tasks.reduce((a, t) => a + t.got, 0);
            const out = r.tasks.reduce((a, t) => a + t.out, 0);
            return (
              <tr key={s}>
                <td className="no">{num(i + 1)}</td>
                <th scope="row">{s}</th>
                <td>{num(r.absent.length)}</td>
                <td>{num(r.excused.length)}</td>
                <td>{mark(r.stars)}</td>
                <td>{num(r.bad)}</td>
                <td>{r.hwAll ? `${mark(r.hwDone)} من ${num(r.hwAll)}` : 'كاملة'}</td>
                <td>{out ? `${mark(got)} من ${mark(out)}` : '—'}</td>
                <td>{r.bonus.length ? mark(r.bonus.reduce((a, b) => a + b.n, 0)) : '—'}</td>
                {c.periods.map((p, j) => <td key={j} className="sum">{mark(p.rows[s].total) || '—'}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </Paper>
  );
}

export function AbsenceReport({ d, term, c }: { d: RecordData; term: Term; c: PaperClass }) {
  const span = whole(term);
  return (
    <Paper d={d} term={term} c={c} name="كشف الغياب">
      <table className="rep">
        <thead>
          <tr>
            {['م', 'اسم الطالب', 'المجموع', 'بلا عذر', 'أيام الغياب بلا عذر', 'بعذر', 'أيام الغياب بعذر'].map((x) => <th key={x}>{x}</th>)}
          </tr>
        </thead>
        <tbody>
          {c.students.map((s, i) => {
            const r = summary(d, c.ix, s, span);
            return (
              <tr key={s}>
                <td className="no">{num(i + 1)}</td>
                <th scope="row">{s}</th>
                <td className="sum">{num(r.absent.length + r.excused.length)}</td>
                <td>{num(r.absent.length)}</td>
                <td className="long">{dates(r.absent)}</td>
                <td>{num(r.excused.length)}</td>
                <td className="long">{dates(r.excused)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Paper>
  );
}

export function HomeworkReport({ d, term, c }: { d: RecordData; term: Term; c: PaperClass }) {
  const span = whole(term);
  return (
    <Paper d={d} term={term} c={c} name="كشف الواجبات">
      <table className="rep">
        <thead>
          <tr>
            {['م', 'اسم الطالب', 'المحلول', 'من', 'الواجبات الناقصة أو غير المحلولة'].map((x) => <th key={x}>{x}</th>)}
          </tr>
        </thead>
        <tbody>
          {c.students.map((s, i) => {
            const r = summary(d, c.ix, s, span);
            return (
              <tr key={s}>
                <td className="no">{num(i + 1)}</td>
                <th scope="row">{s}</th>
                <td className="sum">{r.hwAll ? mark(r.hwDone) : 'كاملة'}</td>
                <td>{r.hwAll ? num(r.hwAll) : '—'}</td>
                <td className="long">{r.hwMissed.map((m) => `${m.title} ${shortDate(m.day)}${m.v ? ' (ناقص)' : ''}`).join('، ')}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Paper>
  );
}

export function StudentReport({ d, term, c, s }: { d: RecordData; term: Term; c: PaperClass; s: string }) {
  const r = summary(d, c.ix, s, whole(term));
  const list = (name: string, items: string[]) => (
    <div className="sbox">
      <b>{name}</b>
      <p>{items.length ? items.join('، ') : 'لا يوجد'}</p>
    </div>
  );
  const full = (day: string) => `${dayName(day)} ${shortDate(day)}`;
  return (
    <Paper d={d} term={term} c={c} student={s} name="تقرير الطالب">
      <div className="snums">
        {([['غياب بلا عذر', num(r.absent.length)], ['غياب بعذر', num(r.excused.length)], ['الدرجات', mark(r.stars)], ['إكسات', num(r.bad)], ['الواجبات', r.hwAll ? `${mark(r.hwDone)} من ${num(r.hwAll)}` : 'كاملة']] as const).map(([a, b]) => (
          <div key={a}><b>{b}</b><span>{a}</span></div>
        ))}
      </div>
      <table className="rep">
        <thead>
          <tr>
            <th>الفترة</th>
            <th>أعمال السنة<small>{num(WORK)}</small></th>
            <th>التحريري<small>{num(c.exam)}</small></th>
            <th>المجموع<small>{num(WORK + c.exam)}</small></th>
          </tr>
        </thead>
        <tbody>
          {c.periods.map((p, i) => {
            const x = p.rows[s];
            return (
              <tr key={i}>
                <th scope="row">{PERIODS[i]}</th>
                <td>{x.work === null ? '—' : p.closed ? mark(x.work) : `${mark(x.work)} من ${mark(p.soFar)} حتى الآن`}</td>
                <td>{mark(x.exam) || '—'}</td>
                <td className="sum">{mark(x.total) || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="sgrid">
        {list('أيام الغياب بلا عذر', r.absent.map(full))}
        {list('أيام الغياب بعذر', r.excused.map(full))}
        {list('الإكسات وأسبابها', r.bads.map((b) => `${full(b.day)}: ${b.why || NO_WHY}`))}
        {list('واجبات ناقصة أو غير محلولة', r.hwMissed.map((m) => `${full(m.day)}: ${m.title}${m.v ? ' (ناقص)' : ''}`))}
        {c.periods.map((p, i) => p.shares && p.rows[s].work !== null && <Fragment key={i}>{list(`أعمال السنة، ${PERIODS[i]}`, p.shares.flatMap(([k, max], j) => { const v = p.rows[s].level?.parts[j] ?? null; return v === null ? [] : [`${PART_NAMES[k]} ${mark(v)} من ${num(max)}`]; }))}</Fragment>)}
        {list('المهام', r.tasks.map((t) => `${shortDate(t.day)} ${t.title}: ${mark(t.got)} من ${mark(t.out)}`))}
        {list('درجات إضافية', r.bonus.map((b) => `${shortDate(b.day)}: ${mark(b.n)}${b.why ? ` (${b.why})` : ''}`))}
      </div>
    </Paper>
  );
}

/** صفوف كل عمود في التقرير المفصل؛ الورقة عمودان */
const LOG_ROWS = 23;
/** كل ما سُجّل للطالب بالتاريخ: الإكس وسببه، والغياب، والواجبات، والمهام، والمشاركة. ورقة أو أكثر على قدر ما سُجّل */
export function StudentLogPapers({ d, term, c, s }: { d: RecordData; term: Term; c: PaperClass; s: string }) {
  const rows = history(d, c.ix, s, whole(term));
  const pages = Array.from({ length: Math.ceil(rows.length / (LOG_ROWS * 2)) }, (_, i) => rows.slice(i * LOG_ROWS * 2, (i + 1) * LOG_ROWS * 2));
  return pages.map((page, n) => (
    <Paper key={n} d={d} term={term} c={c} student={s} name="تقرير مفصل بالتواريخ">
      <div className="slogs">
        {[page.slice(0, LOG_ROWS), page.slice(LOG_ROWS)].filter((x) => x.length).map((col, i) => (
          <table key={i} className="rep">
            <thead><tr><th>التاريخ</th><th>البند</th><th>التفصيل</th><th>النتيجة</th></tr></thead>
            <tbody>
              {col.map((r, j) => (
                <tr key={j} className={r.kind === 'إكس' ? 'x' : undefined}>
                  <th scope="row">{col[j - 1]?.day === r.day ? '' : `${dayName(r.day)} ${shortDate(r.day)}`}</th>
                  <td>{r.kind}</td>
                  <td>{r.what}</td>
                  <td>{r.got}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </Paper>
  ));
}

/** تصميم المعلم نفسه (صورة للثاني وصورة لغيره)، وباقي الأشكال مرسومة في certs.js */
const MINE = 'mine';
export const CERTS = [...DESIGNS.map(({ id, grade, name }) => ({ id, grade, name })), { id: MINE, grade: '', name: 'تصميمك الأول' }];
/** الشكل المختار لصف، أو المقترح له */
export const certStyle = (d: RecordData, grade: string) => {
  const id = d.certStyle?.[grade];
  return CERTS.some((x) => x.id === id) ? id! : /^g[123]$/.test(grade) ? 'crown' : 'royal';
};
/** «رابع أ» */
const short = (c: PaperClass) => `${c.grade.replace(/^ال/, '').replace(/ الابتدائي$/, '')} ${c.name}`.trim();

/** شهادة نجم الأسبوع. اسم المعلم من إعدادات الكشف، والتوقيع صورة يختارها هناك */
export function Certificate({ d, c, s, no, style = certStyle(d, c.gradeKey) }: { d: RecordData; c: PaperClass; s: string; no: number; style?: string }) {
  const cls = short(c);
  const week = ordinal(no);
  const art = useMemo(() => (style === MINE ? '' : drawCert(style, { name: s, week, cls, teacher: d.school.teacher, sign: d.sign })), [style, s, week, cls, d.school.teacher, d.sign]);
  if (style !== MINE)
    return (
      <section className="paper cert">
        <svg viewBox="0 0 1123 793" role="img" aria-label={`شهادة نجم الأسبوع ${week}: ${s}، ${cls}`} dangerouslySetInnerHTML={{ __html: art }} />
      </section>
    );
  const small = c.gradeKey === 'g2';
  return (
    <section className={'paper cert ' + (small ? 'c2' : 'c4')}>
      <img src={small ? cert2 : cert4} alt="" />
      <h2>
        <span>شهادة</span>
        نجم الأسبوع {week}
      </h2>
      {!small && <p className="ccls">{cls}</p>}
      <b className="cname" style={s.length > 24 ? { fontSize: 38 } : undefined}>{s}</b>
      <span className="cteach">{d.school.teacher}</span>
      {d.sign && <img className="csig" src={d.sign} alt="توقيع المعلم" />}
    </section>
  );
}

export interface Final {
  s: string;
  sum: number;
  level: Level;
  /** غيّر المعلم مستواه بنفسه */
  own: boolean;
  /** ترتيبه بين طلاب مستواه، لتتنوع العبارات */
  turn: number;
}
/** طلاب الفصل ومستوياتهم من مجموع الفترتين. من نقصت له درجة فترة لا شهادة له حتى تُكتب */
export function finalsOf(d: RecordData, term: Term, c: PaperClass): Final[] {
  const seen = [0, 0, 0, 0];
  return c.students.flatMap((s) => {
    const [a, b] = c.periods.map((p) => p.rows[s]?.total ?? null);
    if (a === null || b === null) return [];
    const own = d.finals?.level?.[`${term.id}|${c.id}|${s}`];
    const level = (own ?? levelOf(a + b)) as Level;
    return [{ s, sum: a + b, level, own: own !== undefined, turn: seen[level]++ }];
  });
}
/** أشكال الشهادة النهائية: أشكال المستويات الأربعة ثم أشكال نجم الأسبوع */
export const FINAL_CERTS = [...FINALS, ...DESIGNS];
/** شكل المستوى الذي اختاره المعلم للصف، أو شكله الأصلي */
export const finalStyle = (d: RecordData, grade: string, level: Level) => {
  const id = d.finals?.look?.[`${grade}|${level}`];
  return FINAL_CERTS.some((x) => x.id === id) ? id! : `lv${level}`;
};
/** الشهادة النهائية: كلامها وميدالياتها من مستوى الطالب، وشكلها من اختيار المعلم */
export function FinalCertificate({ d, term, c, f, look = finalStyle(d, c.gradeKey, f.level) }: { d: RecordData; term: Term; c: PaperClass; f: Final; look?: string }) {
  const cls = short(c);
  const art = useMemo(
    () => drawFinal({ look, level: f.level, kid: /^g[123]$/.test(c.gradeKey), title: LEVELS[f.level], term: digits(`${term.name} ${term.year}`.trim()), name: f.s, cls, words: finalWords(f.level, f.turn), teacher: d.school.teacher, sign: d.sign }),
    [look, f.level, f.turn, f.s, c.gradeKey, cls, term.name, term.year, d.school.teacher, d.sign],
  );
  return (
    <section className="paper cert">
      <svg viewBox="0 0 1123 793" role="img" aria-label={`شهادة ${LEVELS[f.level]}: ${f.s}، ${cls}`} dangerouslySetInnerHTML={{ __html: art }} />
    </section>
  );
}
