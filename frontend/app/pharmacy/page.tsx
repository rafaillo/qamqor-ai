'use client';

import { useEffect, useMemo, useState } from 'react';

import FormCard from '../(components)/FormCard';
import MapCard from '../(components)/MapCard';
import ResultCard from '../(components)/ResultCard';
import Toast from '../(components)/Toast';
import { useLocale } from '../lib/i18n/useLocale';

interface PharmacyItem {
  id: string;
  name: string;
  ingredient: string;
  price: number;
  currency: string;
  stock: number;
  lat: number;
  lon: number;
  eta_minutes: number;
  address?: string;
}

export default function PharmacyPage() {
  const { dictionary } = useLocale();
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<PharmacyItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const search = async () => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'}/pharmacy/search?ingredient=${encodeURIComponent(query)}`
    );
    if (!response.ok) {
      setToast(dictionary.errors.generic);
      return;
    }
    const data = (await response.json()) as { items: PharmacyItem[] };
    setItems(data.items);
  };

  useEffect(() => {
    void search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markers = useMemo(
    () =>
      items.map((item) => ({
        id: item.id,
        name: `${item.name} — ${item.price.toFixed(0)} ${item.currency}`,
        lat: item.lat,
        lon: item.lon,
        description: `${dictionary.pharmacy.stock}: ${item.stock}`
      })),
    [items, dictionary.pharmacy.stock]
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <FormCard title={dictionary.pharmacy.title} subtitle={dictionary.pharmacy.subtitle}>
        <div className="flex flex-col gap-4 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="paracetamol"
            className="w-full rounded-xl border border-brand-400/40 p-3 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
          <button type="button" className="button-primary" onClick={search}>
            {dictionary.pharmacy.search}
          </button>
        </div>
      </FormCard>

      <ResultCard title={dictionary.pharmacy.results} tone="safe">
        <div className="space-y-3">
          {items.length > 0 ? (
            items.map((item) => (
              <div key={item.id} className="rounded-xl border border-brand-400/20 bg-white/70 p-4">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-brand-700">{item.name}</h3>
                    <p className="text-sm text-ink-900/70">
                      {dictionary.pharmacy.ingredient}: {item.ingredient}
                    </p>
                    <p className="text-sm text-ink-900/70">
                      {dictionary.pharmacy.stock}: {item.stock}
                    </p>
                    {item.address ? <p className="text-xs text-ink-900/50">{item.address}</p> : null}
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-semibold text-brand-700">
                      {item.price.toFixed(0)} {item.currency}
                    </p>
                    <p className="text-xs text-ink-900/60">{dictionary.pharmacy.eta.replace('{minutes}', String(item.eta_minutes))}</p>
                    <button type="button" className="button-primary mt-2 w-full">
                      {dictionary.pharmacy.reserve}
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-ink-900/60">{dictionary.pharmacy.empty}</p>
          )}
        </div>
      </ResultCard>

      <MapCard markers={markers} />

      {toast ? <Toast message={toast} onDismiss={() => setToast(null)} /> : null}
    </div>
  );
}
