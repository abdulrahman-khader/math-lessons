import { useEffect, useRef, type ReactNode } from 'react';

/** من هذا العرض فما فوق: الصفحة بحجم الشاشة ولا تنزل. والجوال يبقى يُمرَّر */
const WIDE = '(min-width: 900px)';

/**
 * يملأ ما بقي من الشاشة، ويصغّر ما فيه حتى يظهر كله دون نزول. إن بلغ أصغر حجم يُقرأ صار التمرير داخله وحده.
 * `one`: أوراق متتابعة (شهادات)، فالحجم على الورقة الأولى والباقي يُمرَّر داخله. و`narrow` للتصغير بالعرض في الشاشات الضيقة
 */
export function FitPane({ children, max = 1, min = 0.6, one, narrow, className = '' }: { children: ReactNode; max?: number; min?: number; one?: boolean; narrow?: (width: number) => number; className?: string }) {
  const pane = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = pane.current!;
    const el = inner.current!;
    const wide = matchMedia(WIDE);
    let frame = 0;
    const fit = () => {
      frame = 0;
      if (!wide.matches) {
        el.style.zoom = narrow ? String(narrow(document.documentElement.clientWidth)) : '';
        return;
      }
      if (one) {
        el.style.zoom = String(Math.min(max, box.clientHeight / 797, (box.clientWidth - 20) / 1123));
        return;
      }
      // أكبر حجم يتسع له المكان، بخطوات ثابتة فلا يهتز
      const fits = (i: number) => {
        el.style.zoom = String(i / 50);
        return box.scrollHeight <= box.clientHeight && box.scrollWidth <= box.clientWidth;
      };
      let lo = Math.round(min * 50);
      let hi = Math.round(max * 50);
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (fits(mid)) lo = mid;
        else hi = mid - 1;
      }
      fits(lo);
    };
    const later = () => {
      frame ||= requestAnimationFrame(fit);
    };
    fit();
    const size = new ResizeObserver(later);
    size.observe(box);
    const changes = new MutationObserver(later);
    changes.observe(el, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', later);
    void document.fonts?.ready.then(later);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      changes.disconnect();
      window.removeEventListener('resize', later);
    };
  }, [max, min, one, narrow]);
  return (
    <div ref={pane} className={`fitpane ${className}`}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
