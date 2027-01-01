import { createRoot } from 'react-dom/client';
import '@fontsource/noto-naskh-arabic/500.css';
import '@fontsource/noto-naskh-arabic/600.css';
import '@fontsource/noto-naskh-arabic/700.css';
import './styles/record.css';
import './styles/plan.css';
import { PlanApp } from './PlanApp';
import { keepFull } from './full';

// الجدول والخطة (dist/plan.html): يُفتح من الصفحة الأولى
const root = createRoot(document.getElementById('root')!);
root.render(<PlanApp />);
keepFull(() => root.unmount());
