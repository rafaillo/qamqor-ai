'use client';

import { useState } from 'react';

import FileDropZone from '../(components)/FileDropZone';
import FormCard from '../(components)/FormCard';
import ResultCard from '../(components)/ResultCard';
import Toast from '../(components)/Toast';
import { useLocale } from '../lib/i18n/useLocale';

interface Panel {
  name: string;
  value: string;
  unit?: string;
  refRange?: string;
  note?: string;
}

export default function LabsPage() {
  const { dictionary } = useLocale();
  const [text, setText] = useState('');
  const [panels, setPanels] = useState<Panel[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const parseLabs = async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'}/labs/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!response.ok) {
      setToast(dictionary.errors.generic);
      return;
    }
    const data = (await response.json()) as { panels: Panel[] };
    setPanels(data.panels);
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <FormCard title={dictionary.labs.title} subtitle={dictionary.labs.subtitle}>
        <div className="space-y-4">
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            placeholder={'hemoglobin 110 g/L\nALT 80 U/L'}
            className="w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          <FileDropZone onText={setText} />
          <button type="button" className="button-primary" onClick={parseLabs} disabled={!text}>
            {dictionary.labs.cta}
          </button>
        </div>
      </FormCard>

      {panels.length > 0 ? (
        <ResultCard title={dictionary.labs.resultTitle} tone="caution">
          <div className="space-y-3">
            {panels.map((panel) => (
              <div key={panel.name} className="rounded-lg border border-brand-400/20 bg-white/80 p-3">
                <div className="flex flex-wrap justify-between text-sm font-semibold text-brand-700">
                  <span>{panel.name}</span>
                  <span>
                    {panel.value} {panel.unit}
                  </span>
                </div>
                <p className="text-xs text-ink-900/70">
                  {dictionary.labs.reference}: {panel.refRange ?? dictionary.labs.unknown}
                </p>
                {panel.note ? <p className="mt-2 text-sm text-ink-900/80">{panel.note}</p> : null}
              </div>
            ))}
          </div>
        </ResultCard>
      ) : null}

      {toast ? <Toast message={toast} onDismiss={() => setToast(null)} /> : null}
    </div>
  );
}
