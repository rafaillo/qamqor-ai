'use client';

import FormCard from '../(components)/FormCard';
import { useLocale } from '../lib/i18n/useLocale';

export default function PrivacyPage() {
  const { dictionary } = useLocale();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <FormCard title={dictionary.privacy.title} subtitle={dictionary.privacy.subtitle}>
        <div className="space-y-4 text-sm text-ink-900/80">
          {dictionary.privacy.sections.map((section) => (
            <section key={section.heading}>
              <h3 className="text-base font-semibold text-brand-700">{section.heading}</h3>
              <p>{section.body}</p>
            </section>
          ))}
        </div>
      </FormCard>
    </div>
  );
}
