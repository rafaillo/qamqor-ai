'use client';

import dynamic from 'next/dynamic';

const DynamicMap = dynamic(() => import('./MapInner'), {
  ssr: false,
  loading: () => <div className="card h-72 animate-pulse" />
});

type MapCardProps = {
  markers: { id: string; name: string; lat: number; lon: number; description?: string }[];
};

export default function MapCard({ markers }: MapCardProps) {
  return (
    <section className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-brand-700">Nearby partners</h3>
        <p className="text-sm text-ink-900/70">Powered by OpenStreetMap tiles. Locations are approximate.</p>
      </div>
      <DynamicMap markers={markers} />
    </section>
  );
}
