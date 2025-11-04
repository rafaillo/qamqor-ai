'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useLocale } from '../lib/i18n/useLocale';
import LanguageSwitch from './LanguageSwitch';

const NAV_LINKS = [
  { href: '/', key: 'home' },
  { href: '/check', key: 'check' },
  { href: '/antibiotics', key: 'antibiotics' },
  { href: '/labs', key: 'labs' },
  { href: '/tb', key: 'tb' },
  { href: '/journal', key: 'journal' },
  { href: '/pharmacy', key: 'pharmacy' },
  { href: '/privacy', key: 'privacy' }
];

export default function Header() {
  const { dictionary } = useLocale();
  const pathname = usePathname();

  return (
    <header className="bg-white/90 backdrop-blur border-b border-brand-400/20 sticky top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/" className="text-lg font-semibold text-brand-700">
          QamqorAI
        </Link>
        <nav className="hidden items-center gap-4 text-sm font-medium md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3 py-1 transition hover:bg-brand-400/20 ${
                pathname === link.href ? 'bg-brand-400/25 text-brand-900' : 'text-ink-900'
              }`}
            >
              {dictionary.nav[link.key as keyof typeof dictionary.nav]}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitch />
        </div>
      </div>
    </header>
  );
}
