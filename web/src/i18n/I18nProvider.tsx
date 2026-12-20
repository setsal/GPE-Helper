import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { I18nContext, type Locale } from './i18nContext';
import { en } from './locales/en';
import { zhTW, type TranslationSchema } from './locales/zh-TW';

const LOCALE_STORAGE_KEY = 'gpe-locale';

const dictionaries: Record<Locale, TranslationSchema> = {
  'zh-TW': zhTW,
  en,
};

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'zh-TW';
  const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
  if (saved === 'zh-TW' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh-TW' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'zh-TW' ? 'en' : 'zh-TW'));
  }, []);

  return (
    <I18nContext.Provider
      value={{
        locale,
        t: dictionaries[locale],
        setLocale,
        toggleLocale,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}
