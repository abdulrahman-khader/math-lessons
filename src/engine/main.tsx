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
import './styles/remote2.css';
import lesson from '@lesson';
import { LessonApp } from './LessonApp';
import { RemoteApp } from './RemoteApp';
import { channelFromHash } from './remote';
import { keepFull } from './full';

// الرابط نفسه بعد #remote=… يفتح شاشة التحكم على الجوال بدل الدرس
const channel = channelFromHash();
const root = createRoot(document.getElementById('root')!);
root.render(channel ? <RemoteApp channel={channel} /> : <LessonApp lesson={lesson} />);
keepFull(() => root.unmount());
