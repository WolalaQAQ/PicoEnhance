import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/tektur/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@fontsource/dotgothic16/400.css';
import 'lenis/dist/lenis.css';
import './index.css';
import App from './App';
import { initScroll } from './fx/scroll';

initScroll();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
