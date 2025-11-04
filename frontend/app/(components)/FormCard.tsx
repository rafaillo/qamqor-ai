'use client';

import type { PropsWithChildren } from 'react';

export default function FormCard({ title, subtitle, children }: PropsWithChildren<{ title: string; subtitle?: string }>) {
  return (
    <section className="card space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-brand-700">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-ink-900/70">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}
