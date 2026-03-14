import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import uk from './uk.json';
import en from './en.json';

type Lang = 'uk' | 'en';
const translations = { uk, en } as const;

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (path: string, params?: Record<string, string | number>) => any;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('linux-explorer-lang');
    return (saved === 'en' ? 'en' : 'uk') as Lang;
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('linux-explorer-lang', l);
    document.documentElement.lang = l;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((path: string, params?: Record<string, string | number>): any => {
    const keys = path.split('.');
    let value: any = translations[lang];
    for (const key of keys) {
      value = value?.[key];
    }
    if (typeof value === 'string' && params) {
      return Object.entries(params).reduce(
        (str, [k, v]) => str.replace(`{{${k}}}`, String(v)),
        value
      );
    }
    return value ?? path;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
