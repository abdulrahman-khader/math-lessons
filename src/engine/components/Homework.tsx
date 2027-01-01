import { useContext, useState } from 'react';
import { HomeCtx } from '../context';
import { num } from '../digits';
import { homeText } from '../homework';
import { copyText } from '../stars';
import type { SlideDef } from '../types';

/** رقم سؤال الكتاب؛ وسؤال الواجب برتقالي وتحته «واجب» */
export function BookNum({ n }: { n: number }) {
  const home = useContext(HomeCtx)?.home?.some((h) => h.q.includes(n));
  return <span className={'bknum' + (home ? ' hw' : '')}>{num(n)}{home && <i>واجب</i>}</span>;
}

/** زر ينسخ رسالة الواجب، ويقول إنها نُسخت */
export function CopyHome({ text, className = 'btn' }: { text: string; className?: string }) {
  const [done, setDone] = useState<'' | 'ok' | 'no'>('');
  const copy = async () => {
    setDone((await copyText(text)) ? 'ok' : 'no');
    setTimeout(() => setDone(''), 2500);
  };
  return <button type="button" className={className} onClick={copy}>{done === 'ok' ? 'نُسخت الرسالة' : done === 'no' ? 'لم تُنسخ، حاول مرة أخرى' : 'انسخ رسالة الواجب'}</button>;
}

function HomeBoard() {
  const m = useContext(HomeCtx);
  if (!m?.home) return null;
  return (
    <div className="hwork">
      <h2>واجبُ {m.subject}</h2>
      {m.home.map((h) => (
        <div key={h.page} className="hwpage">
          <b>صفحةُ <span>{num(h.page)}</span></b>
          <div>{h.q.map((n) => <span key={n} className="hwnum">{num(n)}</span>)}</div>
        </div>
      ))}
      <div className="hwcopy"><CopyHome text={homeText(m)} /></div>
    </div>
  );
}

/** شريحة الواجب: الصفحات وأرقام الأسئلة من meta.home، وزر نسخ الرسالة */
export const homeSlide: SlideDef = {
  sec: 'close', min: 1,
  notes: 'يضع الطلاب دائرة حول أرقام الواجب في الكتاب. انسخ الرسالة من هنا أو من «الكشف» في الجوال، وأرسلها لأولياء الأمور.',
  content: <HomeBoard />,
};
