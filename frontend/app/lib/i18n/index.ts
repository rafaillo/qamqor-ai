import en from '@/public/locales/en.json';
import kk from '@/public/locales/kk.json';
import ru from '@/public/locales/ru.json';

export const dictionaries = { en, ru, kk } as const;

export type Locale = keyof typeof dictionaries;

export type Dictionary = (typeof dictionaries)[Locale];

export const getDictionary = (locale: string): Dictionary => {
  if (locale in dictionaries) {
    return dictionaries[locale as Locale];
  }
  return dictionaries.en;
};
