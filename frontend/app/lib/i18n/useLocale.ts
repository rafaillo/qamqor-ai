'use client';

import { useLocaleContext } from './LocaleProvider';

export const useLocale = () => {
  const { locale, dictionary, setLocale } = useLocaleContext();
  return { locale, dictionary, setLocale };
};
