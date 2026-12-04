import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './i18n/LanguageContext.tsx';
import { ThemeProvider } from './theme/ThemeContext.tsx';
import { SmoothScrollProvider } from './components/motion/SmoothScrollProvider.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <LanguageProvider>
      <SmoothScrollProvider>
        <App />
      </SmoothScrollProvider>
    </LanguageProvider>
  </ThemeProvider>
);

