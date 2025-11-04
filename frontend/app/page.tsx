'use client';

import Link from 'next/link';

import FormCard from './(components)/FormCard';
import ResultCard from './(components)/ResultCard';
import { useLocale } from './lib/i18n/useLocale';

export default function HomePage() {
  const { dictionary } = useLocale();
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <section className="card bg-gradient-to-br from-white via-white to-brand-400/10">
        <h1 className="text-3xl font-semibold text-brand-900 sm:text-4xl">{dictionary.home.hero}</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-900/80">{dictionary.home.subhero}</p>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row">
          <Link href="/check" className="button-primary text-center">
            {dictionary.home.cta}
          </Link>
          <Link href="/pharmacy" className="rounded-xl border border-brand-600 px-5 py-2 text-center font-semibold text-brand-600">
            {dictionary.home.secondaryCta}
          </Link>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <FormCard title={dictionary.home.cards.ingredients.title} subtitle={dictionary.home.cards.ingredients.subtitle}>
          <p className="text-sm text-ink-900/70">{dictionary.home.cards.ingredients.body}</p>
        </FormCard>
        <FormCard title={dictionary.home.cards.tb.title} subtitle={dictionary.home.cards.tb.subtitle}>
          <p className="text-sm text-ink-900/70">{dictionary.home.cards.tb.body}</p>
        </FormCard>
      </div>

      <ResultCard title={dictionary.home.banner.title} banner={dictionary.home.banner.body} badges={[dictionary.home.banner.badge]}>
        <ul className="list-disc space-y-1 pl-6 text-sm">
          {dictionary.home.banner.points.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </ResultCard>
    </div>
  );
}
