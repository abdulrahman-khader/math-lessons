import { createRoot } from 'react-dom/client';
import '@fontsource/tajawal/arabic-500.css';
import '@fontsource/tajawal/arabic-700.css';
import '@fontsource/tajawal/arabic-800.css';
import '@fontsource/tajawal/latin-700.css';
import '@fontsource/baloo-bhaijaan-2/arabic-700.css';
import '@fontsource/baloo-bhaijaan-2/arabic-800.css';
import '@fontsource/noto-naskh-arabic/500.css';
import '@fontsource/noto-naskh-arabic/600.css';
import '@fontsource/noto-naskh-arabic/700.css';
import './styles/core.css';
import './styles/v2.css';
import { StarsApp } from './StarsApp';

// شاشة نجم الأسبوع (dist/stars.html): يفتحها الكشف داخله (#board/…). ومن فتح رابطها القديم ينتقل إلى الكشف
if (location.hash.startsWith('#board')) createRoot(document.getElementById('root')!).render(<StarsApp />);
else location.replace('record.html#week');
