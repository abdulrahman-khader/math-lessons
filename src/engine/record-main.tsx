import { createRoot } from 'react-dom/client';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import '@fontsource/tajawal/arabic-800.css';
import '@fontsource/noto-naskh-arabic/arabic-500.css';
import '@fontsource/noto-naskh-arabic/arabic-700.css';
import '@fontsource/baloo-bhaijaan-2/arabic-800.css';
import './styles/record.css';
import { RecordApp } from './RecordApp';
import { keepFull } from './full';

// كشف المتابعة (dist/record.html): يُفتح من قائمة الدروس دون درس
const root = createRoot(document.getElementById('root')!);
root.render(<RecordApp />);
keepFull(() => root.unmount());
