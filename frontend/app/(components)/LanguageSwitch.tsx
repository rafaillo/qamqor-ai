'use client';

import { useTransition } from 'react';

import { useLocale } from '../lib/i18n/useLocale';

const LANG_LABELS: Record<string, string> = {
  en: 'EN',
  ru: 'RU',
  kk: 'KK'
};

export default function LanguageSwitch() {
  const { locale, setLocale } = useLocale();
  const [isPending, startTransition] = useTransition();

  const handleChange = (next: string) => {
    startTransition(() => {
      setLocale(next as typeof locale);
      document.cookie = `lang=${next}; path=/; max-age=${60 * 60 * 24 * 365}`;
      window.location.reload();
    });
  };

  return (
    <div className="flex items-center gap-2 rounded-full bg-brand-400/10 p-1">
      {Object.entries(LANG_LABELS).map(([value, label]) => (
        <button
          key={value}
          onClick={() => handleChange(value)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            locale === value ? 'bg-brand-600 text-white shadow-soft' : 'text-brand-700'
          }`}
          aria-label={`Switch to ${label}`}
          disabled={isPending}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
