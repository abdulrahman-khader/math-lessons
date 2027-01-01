/**
 * ملء الشاشة. المتصفح يخرج منه كلما انتقل إلى صفحة أخرى، فما دامت الشاشة مملوءة تُفتح صفحات الموقع
 * داخل إطار فوق الصفحة الأولى التي ملأتها (`keepFull`)، فلا تتغيّر هي ولا يخرج المتصفح.
 */
/** سفاري القديم يسميه باسم آخر */
type Old = { webkitRequestFullscreen?: () => void; webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element };

/** نافذة الموقع الخارجية: نحن فيها، أو في إطار داخلها */
function outer(): Window {
  let w: Window = window;
  try {
    while (w.parent !== w && w.parent.document) w = w.parent;
  } catch {
    /* ما فوقنا ليس من الموقع */
  }
  return w;
}
const isFull = (doc: Document & Old) => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);

export function fullscreen() {
  const doc = outer().document as Document & Old;
  const el = doc.documentElement as HTMLElement & Old;
  try {
    if (isFull(doc)) (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.())?.catch?.(() => {});
    else (el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen?.())?.catch?.(() => {});
  } catch {
    /* غير مدعوم */
  }
}

/** يوقف الصفحة التي تحت الإطار: اتصال الجوال والمؤقتات ولوحة المفاتيح */
let stop = () => {};
/** ينتقل إلى صفحة في الموقع، ويبقى ملء الشاشة إن كان */
export function go(url: string) {
  const to = new URL(url, location.href);
  if (outer() !== window || !isFull(document) || to.origin !== location.origin || !/^https?:$/.test(to.protocol)) {
    location.href = url;
    return;
  }
  stop();
  const f = document.createElement('iframe');
  f.title = 'الصفحة';
  f.allow = 'fullscreen; autoplay; clipboard-write; screen-wake-lock';
  f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;z-index:2147483647';
  // عنوان الصفحة ورابطها يتبعان ما في الإطار، فالتحديث بعد الخروج يفتح الصفحة نفسها
  const sync = () => {
    try {
      document.title = f.contentDocument!.title;
      const at = f.contentWindow!.location.href;
      if (/^http/.test(at)) history.replaceState(null, '', at);
    } catch {
      /* لم تُفتح بعد */
    }
  };
  f.onload = () => {
    sync();
    f.contentWindow?.focus();
  };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, sync);
  f.src = to.href;
  document.body.replaceChildren(f);
}
/** روابط الصفحة تمر من `go` ما دامت الشاشة مملوءة. `leave` يوقف الصفحة قبل أن يغطيها الإطار */
export function keepFull(leave: () => void = () => {}) {
  stop = leave;
  addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || outer() !== window || !isFull(document)) return;
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self') || a.origin !== location.origin) return;
    // قسم في الصفحة نفسها
    if (a.hash && a.pathname === location.pathname && a.search === location.search) return;
    if (a.getAttribute('href') === '#') return;
    e.preventDefault();
    go(a.href);
  });
}
