'use client';

import Link from 'next/link';

import { useLocale } from '../lib/i18n/useLocale';

export default function Footer() {
  const { dictionary } = useLocale();
  return (
    <footer className="border-t border-brand-400/20 bg-white/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-ink-900 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>&copy; {new Date().getFullYear()} QamqorAI. {dictionary.footer.tagline}</p>
        <div className="flex gap-4">
          <Link href="/privacy" className="underline decoration-brand-400/50 underline-offset-4">
            {dictionary.nav.privacy}
          </Link>
          <span className="text-brand-600 font-semibold">{dictionary.footer.disclaimer}</span>
        </div>
      </div>
    </footer>
  );
}
