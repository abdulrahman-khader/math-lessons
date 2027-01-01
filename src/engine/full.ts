/** ملء الشاشة أو الرجوع منه. سفاري القديم يسميه باسم آخر */
type Old = { webkitRequestFullscreen?: () => void; webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element };
export function fullscreen() {
  const doc = document as Document & Old;
  const el = document.documentElement as HTMLElement & Old;
  try {
    if (doc.fullscreenElement ?? doc.webkitFullscreenElement) (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.())?.catch?.(() => {});
    else (el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen?.())?.catch?.(() => {});
  } catch {
    /* غير مدعوم */
  }
}
