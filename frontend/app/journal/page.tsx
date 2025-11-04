'use client';

import { useEffect, useState } from 'react';

import FormCard from '../(components)/FormCard';
import ResultCard from '../(components)/ResultCard';
import Toast from '../(components)/Toast';
import { useLocale } from '../lib/i18n/useLocale';

type Entry = {
  id: number;
  dose: string;
  taken_at: string;
  note?: string;
  side_effect?: string;
};

type Trend = {
  label: string;
  description: string;
};

interface JournalResponse {
  entries: Entry[];
  trends: Trend[];
}

export default function JournalPage() {
  const { dictionary } = useLocale();
  const [form, setForm] = useState({ dose: '', time: '', note: '', sideEffect: '' });
  const [journal, setJournal] = useState<JournalResponse | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadTrends = async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'}/journal/trends`, {
      credentials: 'include'
    });
    if (!response.ok) return;
    setJournal((await response.json()) as JournalResponse);
  };

  useEffect(() => {
    void loadTrends();
  }, []);

  const submit = async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'}/journal/entry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        dose: form.dose,
        taken_at: form.time,
        note: form.note,
        side_effect: form.sideEffect || undefined
      })
    });

    if (!response.ok) {
      setToast(dictionary.journal.authNeeded);
      return;
    }

    setJournal((await response.json()) as JournalResponse);
    setForm({ dose: '', time: '', note: '', sideEffect: '' });
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <FormCard title={dictionary.journal.title} subtitle={dictionary.journal.subtitle}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-ink-900">{dictionary.journal.form.dose}</label>
            <input
              type="text"
              value={form.dose}
              onChange={(event) => setForm((prev) => ({ ...prev, dose: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-900">{dictionary.journal.form.time}</label>
            <input
              type="datetime-local"
              value={form.time}
              onChange={(event) => setForm((prev) => ({ ...prev, time: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-900">{dictionary.journal.form.sideEffect}</label>
            <input
              type="text"
              value={form.sideEffect}
              onChange={(event) => setForm((prev) => ({ ...prev, sideEffect: event.target.value }))}
              placeholder="headache"
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-ink-900">{dictionary.journal.form.note}</label>
            <textarea
              rows={3}
              value={form.note}
              onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
        </div>
        <button type="button" className="button-primary mt-4" onClick={submit}>
          {dictionary.journal.form.submit}
        </button>
        <p className="mt-2 text-xs text-ink-900/60">{dictionary.journal.localReminder}</p>
      </FormCard>

      {journal ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <ResultCard title={dictionary.journal.entries} tone="safe">
            <ul className="space-y-2 text-sm">
              {journal.entries.map((entry) => (
                <li key={entry.id} className="rounded-lg border border-brand-400/20 bg-white/70 p-3">
                  <div className="flex justify-between text-xs font-semibold text-brand-700">
                    <span>{entry.dose}</span>
                    <span>{new Date(entry.taken_at).toLocaleString()}</span>
                  </div>
                  {entry.side_effect ? <p className="text-xs text-ink-900/70">{dictionary.journal.form.sideEffect}: {entry.side_effect}</p> : null}
                  {entry.note ? <p className="text-xs text-ink-900/70">{entry.note}</p> : null}
                </li>
              ))}
            </ul>
          </ResultCard>
          <ResultCard title={dictionary.journal.trends} tone="caution">
            <ul className="space-y-2 text-sm">
              {journal.trends.length > 0 ? (
                journal.trends.map((trend) => (
                  <li key={trend.label} className="rounded-lg border border-brand-400/20 bg-white/70 p-3">
                    <strong>{trend.label}</strong>
                    <p className="text-xs text-ink-900/70">{trend.description}</p>
                  </li>
                ))
              ) : (
                <li className="text-xs text-ink-900/60">{dictionary.journal.noTrends}</li>
              )}
            </ul>
          </ResultCard>
        </div>
      ) : null}

      {toast ? <Toast message={toast} onDismiss={() => setToast(null)} /> : null}
    </div>
  );
}
