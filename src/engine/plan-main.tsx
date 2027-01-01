import { createRoot } from 'react-dom/client';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import './styles/record.css';
import './styles/plan.css';
import { PlanApp } from './PlanApp';

// الجدول والخطة (dist/plan.html): يُفتح من الصفحة الأولى
createRoot(document.getElementById('root')!).render(<PlanApp />);
