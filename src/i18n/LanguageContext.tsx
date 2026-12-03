import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Globe } from 'lucide-react';
import type { Language } from '../types/pmb';
import type { TranslationDict } from './types';
import { idDict } from './id';
import { enDict } from './en';
import { zhDict } from './zh';

const DICTIONARIES: Record<Language, TranslationDict> = {
  id: idDict,
  en: enDict,
  zh: zhDict,
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'id';
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param === 'en' || param === 'zh' || param === 'id') {
    return param;
  }
  return 'id';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: DICTIONARIES[lang],
    }),
    [lang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
  className?: string;
}

const LANG_OPTIONS: { code: Language; label: string; title: string }[] = [
  { code: 'id', label: 'ID', title: 'Bahasa Indonesia' },
  { code: 'en', label: 'EN', title: 'English' },
  { code: 'zh', label: '中文', title: '简体中文' },
];

export function LanguageSwitcher({
  variant = 'light',
  className = '',
}: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLanguage();
  const isDark = variant === 'dark';

  return (
    <div
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-lg border shrink-0 ${
        isDark
          ? 'bg-slate-800/90 border-slate-700'
          : 'bg-slate-100 border-slate-200'
      } ${className}`}
      role="group"
      aria-label={t.langLabel}
    >
      <Globe
        className={`w-3.5 h-3.5 mx-1.5 shrink-0 ${
          isDark ? 'text-slate-400' : 'text-slate-500'
        }`}
        aria-hidden="true"
      />
      {LANG_OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            title={opt.title}
            aria-pressed={active}
            onClick={() => setLang(opt.code)}
            className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
              active
                ? isDark
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-slate-900 shadow-xs'
                : isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
