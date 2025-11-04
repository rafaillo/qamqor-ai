'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import FormCard from '../(components)/FormCard';
import ResultCard from '../(components)/ResultCard';
import Toast from '../(components)/Toast';
import { useLocale } from '../lib/i18n/useLocale';

const schema = z.object({
  ingredients: z.string().min(2, 'List at least one ingredient'),
  symptom: z.string().min(2, 'Symptom required'),
  conditions: z.string().optional(),
  allergies: z.string().optional(),
  medications: z.string().optional(),
  flags: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

type Result = {
  safety: string;
  effectiveness: string;
  reasons: string[];
  badges: string[];
  references: string[];
};

export default function CheckPage() {
  const { dictionary } = useLocale();
  const [result, setResult] = useState<Result | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setResult(null);
    const toList = (value?: string) =>
      value
        ? value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        : [];
    const profile = {
      conditions: toList(values.conditions),
      allergies: toList(values.allergies),
      medications: toList(values.medications),
      flags: toList(values.flags)
    };

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'}/ingredients/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ingredients: values.ingredients,
        symptom: values.symptom,
        profile
      })
    });

    if (!response.ok) {
      setToast(dictionary.errors.generic);
      return;
    }

    const data = (await response.json()) as Result;
    setResult(data);
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <FormCard title={dictionary.check.title} subtitle={dictionary.check.subtitle}>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-semibold text-ink-900" htmlFor="ingredients">
              {dictionary.check.form.ingredients}
            </label>
            <textarea
              id="ingredients"
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
              rows={4}
              placeholder="paracetamol 500 mg, ibuprofen, gelatin, ethanol"
              {...register('ingredients')}
            />
            {errors.ingredients ? <p className="mt-1 text-xs text-red-600">{errors.ingredients.message}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-900" htmlFor="symptom">
              {dictionary.check.form.symptom}
            </label>
            <input
              id="symptom"
              type="text"
              className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
              placeholder="headache"
              {...register('symptom')}
            />
            {errors.symptom ? <p className="mt-1 text-xs text-red-600">{errors.symptom.message}</p> : null}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <InputField
              label={dictionary.check.form.conditions}
              placeholder="hypertension"
              error={errors.conditions?.message}
              registration={register('conditions')}
            />
            <InputField
              label={dictionary.check.form.allergies}
              placeholder="paracetamol"
              error={errors.allergies?.message}
              registration={register('allergies')}
            />
            <InputField
              label={dictionary.check.form.meds}
              placeholder="warfarin"
              error={errors.medications?.message}
              registration={register('medications')}
            />
            <InputField
              label={dictionary.check.form.flags}
              placeholder="pregnant"
              error={errors.flags?.message}
              registration={register('flags')}
            />
          </div>
          <button type="submit" className="button-primary" disabled={isSubmitting}>
            {isSubmitting ? dictionary.check.form.loading : dictionary.check.form.submit}
          </button>
        </form>
      </FormCard>

      {result ? (
        <ResultCard title={dictionary.check.resultTitle} tone={result.safety as any} badges={result.badges}>
          <p>
            <strong>{dictionary.check.labels.safety}:</strong> {result.safety}
          </p>
          <p>
            <strong>{dictionary.check.labels.effectiveness}:</strong> {result.effectiveness}
          </p>
          <ul className="list-disc space-y-1 pl-6 text-sm">
            {result.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          {result.references.length > 0 ? (
            <p className="text-xs text-ink-900/60">
              {dictionary.check.labels.references}: {result.references.join(', ')}
            </p>
          ) : null}
        </ResultCard>
      ) : null}

      {toast ? <Toast message={toast} onDismiss={() => setToast(null)} /> : null}
    </div>
  );
}

function InputField({
  label,
  placeholder,
  error,
  registration
}: {
  label: string;
  placeholder: string;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink-900">{label}</label>
      <input
        type="text"
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
        {...registration}
      />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
