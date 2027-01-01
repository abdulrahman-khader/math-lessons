import { useEffect, useRef, useState } from 'react';
import { digits } from '../digits';
import './why.css';

/** أسباب الإكس الجاهزة: ضغطة واحدة تسجّله بسببه */
export const REASONS = ['كلام أثناء الشرح', 'إزعاج الفصل', 'لعب أثناء الدرس', 'قام من مكانه بلا إذن', 'ضايق زميله', 'لم يتبع التعليمات', 'أكل في الفصل', 'نوم في الفصل'];

/** سبب الإكس: لا يُسجَّل بلا سبب. السبب الجاهز بضغطة، أو يكتبه المعلم. لا يظهر السبب مع الإعلان أمام الطلاب */
export function WhyBox({ name, now = '', onPick, onClose }: { name: string; now?: string; onPick: (why: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState(REASONS.includes(now) ? '' : now);
  const own = text.trim();
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog ref={ref} className="whybox" aria-label={`سبب الإكس على ${name}`} onClose={onClose} onKeyDown={(e) => e.stopPropagation()} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div>
        <h2>سبب الإكس على {name}</h2>
        <div className="whys">
          {REASONS.map((r) => (
            <button key={r} type="button" aria-pressed={r === now} onClick={() => onPick(r)}>{r}</button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (own) onPick(own);
          }}
        >
          <input aria-label="اكتب السبب" placeholder="أو اكتب السبب" value={text} maxLength={40} onChange={(e) => setText(digits(e.target.value))} />
          <button className="go" disabled={!own}>سجّل</button>
        </form>
        <button type="button" className="no" onClick={onClose}>إلغاء</button>
      </div>
    </dialog>
  );
}
