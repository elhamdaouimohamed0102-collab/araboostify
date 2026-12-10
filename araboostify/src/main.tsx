import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { translateServerError, type LangCode } from './i18n/translations';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// Safety net: an action whose request fails must tell the user, not fail silently.
window.addEventListener('unhandledrejection', (event) => {
  if (!(event.reason instanceof Error)) return;
  event.preventDefault();
  const lang = (document.documentElement.lang || 'en') as LangCode;
  window.alert(translateServerError(event.reason.message, lang));
});
