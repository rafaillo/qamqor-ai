'use client';

import { createContext, useContext, useMemo, useState } from 'react';

import type { Dictionary, Locale } from './index';
import { getDictionary } from './index';

type LocaleContextValue = {
  locale: Locale;
  dictionary: Dictionary;
  setLocale: (value: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({
  initialLocale,
  children
}: {
  initialLocale: string;
  children: React.ReactNode;
}) {
  const defaultLocale = (['en', 'ru', 'kk'].includes(initialLocale) ? initialLocale : 'en') as Locale;
  const [locale, setLocale] = useState<Locale>(defaultLocale);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dictionary: getDictionary(locale),
      setLocale
    }),
    [locale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export const useLocaleContext = () => {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocaleContext must be used within LocaleProvider');
  }
  return ctx;
};
