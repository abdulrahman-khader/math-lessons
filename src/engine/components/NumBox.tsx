import { useEffect, useState } from 'react';
import { digits, num } from '../digits';
import { mark, parseNum } from '../record';

/** خانة رقم: تُحفظ عند الخروج منها أو Enter، وEnter ينتقل إلى الطالب التالي. الرقم الخاطئ لا يُحفظ ويبقى ظاهرًا بالأحمر */
export function NumBox({ value, max, label, onSave, group }: { value: number | undefined; max: number; label: string; onSave: (v: number | undefined) => void; group?: string }) {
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
