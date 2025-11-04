'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';

import FormCard from '../(components)/FormCard';
import ResultCard from '../(components)/ResultCard';
import Toast from '../(components)/Toast';
import { useLocale } from '../lib/i18n/useLocale';

type Result = {
  level: string;
  warnings: string[];
  reasons: string[];
};

type FormValues = {
  symptom: string;
  products: string;
};

export default function AntibioticsPage() {
  const { dictionary } = useLocale();
  const [result, setResult] = useState<Result | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<FormValues>();

  const onSubmit = async (values: FormValues) => {
    setResult(null);
    const list = values.products
      ? values.products
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
    const payload = {
      symptom: values.symptom,
      products: list,
      actives: list
    };

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'}/antibiotic/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setToast(dictionary.errors.generic);
      return;
    }

    setResult((await response.json()) as Result);
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <FormCard title={dictionary.antibiotics.title} subtitle={dictionary.antibiotics.subtitle}>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-semibold text-ink-900">{dictionary.antibiotics.form.symptom}</label>
            <input
              type="text"
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
              {...register('symptom', { required: true })}
              placeholder="flu"
            />
            {formState.errors.symptom ? <p className="mt-1 text-xs text-red-600">{dictionary.errors.required}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-900">{dictionary.antibiotics.form.products}</label>
            <textarea
              rows={3}
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
              placeholder="amoxicillin, paracetamol"
              {...register('products')}
            />
          </div>
          <button type="submit" className="button-primary">
            {dictionary.antibiotics.form.submit}
          </button>
        </form>
      </FormCard>

      {result ? (
        <ResultCard title={dictionary.antibiotics.resultTitle} tone={result.level as any} badges={[result.level]}>
          <ul className="list-disc space-y-2 pl-6 text-sm">
            {result.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
          <p className="text-sm text-ink-900/70">{result.reasons.join(' ')} {dictionary.global.talkToPharmacist}</p>
        </ResultCard>
      ) : null}

      {toast ? <Toast message={toast} onDismiss={() => setToast(null)} /> : null}
    </div>
  );
}
