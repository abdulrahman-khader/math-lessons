import { useCallback, useEffect, useState } from 'react';
import { classesOf, GRADES, setGrade, useRoster } from './classes';
import { ClassesModal } from './components/Classes';
import { IconFull, IconHome, IconMark, IconStar, IconWheel } from './components/icons';
import { StarCheer, StarsModal, type Cheer, type Tab } from './components/Stars';
import { WheelModal } from './components/Wheel';
import { sBad, sStar } from './sound';
import { absentToday, hadTurn, setStarPlace, useStars } from './stars';

const GRADE_KEY = 'stars:grade';

function readGrade() {
  try {
    const g = localStorage.getItem(GRADE_KEY);
    if (g && GRADES.some((x) => x.k === g)) return g;
  } catch {
    /* التخزين غير متاح */
  }
  return GRADES[GRADES.length - 1].k;
}

/**
 * شاشة نجم الأسبوع التي تُفتح من الكشف وتُعرض أمام الطلاب: اللوحة والمنصة والعجلة والسجلات وتعديل الفصول.
 * الدرجات والفصول هي نفسها التي في الدروس (التخزين واحد للموقع كله). ما يُفتح أولًا يأتي بعد #board/
 */
const VIEW = location.hash.split('/')[1] ?? '';
const TAB = (['week', 'now', 'podium', 'archive', 'log', 'kid'] as const).find((t) => t === VIEW) as Tab | undefined;
const TERM = location.hash.split('/')[2] || undefined;
const INSIDE = window.parent !== window;
export function StarsApp() {
  const [grade, setGradeK] = useState(readGrade);
  const { roster, update } = useRoster();
  const classes = classesOf(roster, grade);
  const lastId = roster.grades[grade]?.last ?? '';
  const klass = classes.find((c) => c.id === lastId) ?? (classes.length === 1 ? classes[0] : undefined);
  const { events, picks, add, pick, drop, edit, undo } = useStars();
  const [cheer, setCheer] = useState<Cheer | null>(null);
  const endCheer = useCallback(() => setCheer(null), []);
  const [starsOpen, setStarsOpen] = useState(VIEW !== 'wheel');
  const [wheelOpen, setWheelOpen] = useState(VIEW === 'wheel');
  const [classesOpen, setClassesOpen] = useState(false);
  const [names, setNames] = useState('');
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1600, window.innerHeight / 900));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => {
    document.title = 'نجم الأسبوع';
    setStarPlace('الكشف');
  }, []);

  const chooseGrade = (g: string) => {
    setGradeK(g);
    try {
      localStorage.setItem(GRADE_KEY, g);
    } catch {
      /* تجاهل */
    }
  };
  const chooseKlass = (id: string) => {
    update((r) => setGrade(r, grade, (g) => ({ ...g, last: id })));
  };
  const absent = klass ? klass.students.filter((n) => absentToday(events, klass.id, n)) : [];
  /** درجات أُضيفت من سجل الطالب: إعلان واحد بعددها */
  const cheerStars = (name: string, stars: number) => {
    setCheer((c) => ({ name, d: 1, stars, n: (c?.n ?? 0) + 1 }));
    sStar();
  };
  const giveStar = (name: string, d: 1 | -1, stars = 1, why?: string) => {
    if (!klass?.students.includes(name)) return;
    add(klass.id, name, d, undefined, stars, 1, why);
    setCheer((c) => ({ name, d, stars, n: (c?.n ?? 0) + 1 }));
    if (d > 0) sStar();
    else sBad();
  };
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  // الكشف يفتح نافذة الفصول وحدها، وإغلاقها يرجع إليه
  if (VIEW === 'classes')
    return (
      <div id="app" data-page="stars" data-design="v2">
        <div id="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
          <ClassesModal open onClose={() => (INSIDE ? window.parent.postMessage('board:close', '*') : location.replace('record.html'))} grade={grade} roster={roster} update={update} />
        </div>
      </div>
    );

  return (
    <div id="app" data-page="stars" data-design="v2">
      <div id="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <header id="hdr">
          <a
            className="ib"
            href="record.html#week"
            onClick={(e) => {
              if (!INSIDE) return;
              e.preventDefault();
              window.parent.postMessage('board:close', '*');
            }}
          >
            <IconHome />
            <span className="lbl">رجوع إلى الكشف</span>
          </a>
          <div className="ttl">
            <b>نجم الأسبوع</b>
            <span>الدرجات نفسها التي في الدروس</span>
          </div>
          <span className="sp" />
          <div className="tools">
            <button className={'ib' + (starsOpen ? ' on' : '')} onClick={() => setStarsOpen(true)}>
              <IconMark />
              <span className="lbl">الدرجات</span>
            </button>
            <button className={'ib' + (wheelOpen ? ' on' : '')} onClick={() => setWheelOpen(true)}>
              <IconWheel />
              <span className="lbl">العجلة</span>
            </button>
            <button className="ib" onClick={fullscreen}>
              <IconFull />
              <span className="lbl">ملء الشاشة</span>
            </button>
          </div>
        </header>
        <div className="spick">
          <b>الصف:</b>
          {GRADES.map((g) => (
            <button key={g.k} className={'btn' + (g.k === grade ? ' sel' : '')} onClick={() => chooseGrade(g.k)}>
              {g.name}
            </button>
          ))}
          <b className="sgap">الفصل:</b>
          {classes.map((c) => (
            <button key={c.id} className={'btn' + (klass?.id === c.id ? ' sel' : '')} onClick={() => chooseKlass(c.id)}>
              {c.name}
            </button>
          ))}
          <button className="btn hide" onClick={() => setClassesOpen(true)}>
            {classes.length ? 'تعديل الفصول' : 'أضف فصولك وأسماء الطلاب'}
          </button>
        </div>
        <main id="main">
          {!starsOpen && !wheelOpen && (
            <div className="sidle">
              <button className="btn primary" onClick={() => setStarsOpen(true)}>
                <IconStar /> افتح نجم الأسبوع
              </button>
            </div>
          )}
          <StarsModal
            open={starsOpen}
            start={TAB}
            term={TERM}
            onClose={() => setStarsOpen(false)}
            klass={klass}
            events={events}
            picks={picks}
            onDrop={drop}
            onEdit={edit}
            onCheer={cheerStars}
            onStar={giveStar}
            onUndo={() => klass && undo(klass.id)}
            onManage={() => setClassesOpen(true)}
            noKlass="اختر الصف والفصل من الأعلى، فتظهر بطاقات طلابه هنا."
          />
          <WheelModal
            open={wheelOpen}
            onClose={() => setWheelOpen(false)}
            names={names}
            onNames={setNames}
            klass={klass}
            picked={klass ? hadTurn(picks, klass.id, klass.students.filter((n) => !absent.includes(n))) : []}
            onAnswer={(n, p) => {
              if (!klass) return;
              const turn = events.filter((e) => e.k === klass.id && e.s === n && e.w === 'turn' && e.p === 0).pop();
              if (turn) edit([{ ...turn, p }], [turn]);
              else add(klass.id, n, 1, 'turn', 1, p);
              cheerStars(n, p);
            }}
            onResult={(n) => {
              if (!klass?.students.includes(n)) return;
              pick(klass.id, n);
              add(klass.id, n, 1, 'turn', 1, 0);
            }}
            absent={absent}
          />
          <StarCheer cheer={cheer} klass={klass} onDone={endCheer} />
          <ClassesModal open={classesOpen} onClose={() => setClassesOpen(false)} grade={grade} roster={roster} update={update} />
        </main>
      </div>
    </div>
  );
}
