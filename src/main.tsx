import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Silently update Service Worker in production only (avoids Vite dev HMR transport errors)
if (import.meta.env.PROD) {
  registerSW({
    immediate: true,
    onNeedReload() {
      // Do not interrupt active loading or gameplay; the new build takes effect on next open/refresh
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      registration.update().catch(() => {});
      setInterval(() => {
        registration.update().catch(() => {});
      }, 5 * 60 * 1000);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
