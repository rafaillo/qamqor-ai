'use client';

import { useState } from 'react';

import FormCard from '../(components)/FormCard';
import MapCard from '../(components)/MapCard';
import ResultCard from '../(components)/ResultCard';
import Toast from '../(components)/Toast';
import { useLocale } from '../lib/i18n/useLocale';

interface Clinic {
  name: string;
  lat: number;
  lon: number;
  address?: string;
}

interface Result {
  risk: string;
  advice: string;
  clinics: Clinic[];
}

export default function TBPage() {
  const { dictionary } = useLocale();
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [exposures, setExposures] = useState<string[]>([]);
  const [duration, setDuration] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toggle = (value: string, setValue: (items: string[]) => void, items: string[]) => {
    if (items.includes(value)) {
      setValue(items.filter((item) => item !== value));
    } else {
      setValue([...items, value]);
    }
  };

  const submit = async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'}/tb/triage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms, exposures, duration_weeks: duration })
    });

    if (!response.ok) {
      setToast(dictionary.errors.generic);
      return;
    }

    setResult((await response.json()) as Result);
  };

  const riskTone = result?.risk === 'high' ? 'not_recommended' : result?.risk === 'medium' ? 'caution' : 'safe';

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <FormCard title={dictionary.tb.title} subtitle={dictionary.tb.subtitle}>
        <div className="grid gap-4 md:grid-cols-3">
          <Checklist
            title={dictionary.tb.symptoms.title}
            options={dictionary.tb.symptoms.items}
            active={symptoms}
            onToggle={(value) => toggle(value, setSymptoms, symptoms)}
          />
          <Checklist
            title={dictionary.tb.exposures.title}
            options={dictionary.tb.exposures.items}
            active={exposures}
            onToggle={(value) => toggle(value, setExposures, exposures)}
          />
          <div className="space-y-2 rounded-xl border border-brand-400/40 p-4">
            <label className="text-sm font-semibold text-ink-900" htmlFor="duration">
              {dictionary.tb.duration}
            </label>
            <input
              id="duration"
              type="number"
              min={0}
              className="w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
            />
            <button type="button" className="button-primary w-full" onClick={submit}>
              {dictionary.tb.submit}
            </button>
          </div>
        </div>
      </FormCard>

      {result ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <ResultCard title={dictionary.tb.resultTitle} tone={riskTone as any} badges={[result.risk]}>
            <p className="text-sm text-ink-900/80">{result.advice}</p>
            <p className="text-xs text-ink-900/60">{dictionary.global.clinicDisclaimer}</p>
          </ResultCard>
          <MapCard
            markers={result.clinics.map((clinic, index) => ({
              id: `${clinic.name}-${index}`,
              name: clinic.name,
              lat: clinic.lat,
              lon: clinic.lon,
              description: clinic.address ?? ''
            }))}
          />
        </div>
      ) : null}

      {toast ? <Toast message={toast} onDismiss={() => setToast(null)} /> : null}
    </div>
  );
}

function Checklist({
  title,
  options,
  active,
  onToggle
}: {
  title: string;
  options: string[];
  active: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="space-y-2 rounded-xl border border-brand-400/40 p-4">
      <h3 className="text-sm font-semibold text-brand-700">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = active.includes(option);
          return (
            <button
              key={option}
              type="button"
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                checked ? 'bg-brand-600 text-white shadow-soft' : 'border border-brand-400/50 text-brand-700'
              }`}
              onClick={() => onToggle(option)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
