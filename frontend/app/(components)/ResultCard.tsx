'use client';

import type { PropsWithChildren } from 'react';

import Badge from './Badge';

interface ResultCardProps {
  title: string;
  tone?: 'safe' | 'caution' | 'not_recommended';
  badges?: string[];
  banner?: string;
}

const toneClass: Record<string, string> = {
  safe: 'border-brand-400/40 bg-brand-400/10',
  caution: 'border-yellow-500/40 bg-yellow-100/50',
  not_recommended: 'border-red-500/40 bg-red-100/60'
};

export default function ResultCard({ title, tone = 'safe', badges = [], banner, children }: PropsWithChildren<ResultCardProps>) {
  return (
    <article className={`card space-y-4 border ${toneClass[tone] ?? toneClass.safe}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
      </div>
      {banner ? <div className="banner">{banner}</div> : null}
      <div className="space-y-2 text-sm text-ink-900/80">{children}</div>
      {badges.length > 0 ? (
        <div className="flex flex-wrap">
          {badges.map((badge) => (
            <Badge key={badge} label={badge} />
          ))}
        </div>
      ) : null}
      <p className="text-xs text-ink-900/50">Decision support, not medical advice.</p>
    </article>
  );
}
