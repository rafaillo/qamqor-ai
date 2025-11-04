'use client';

export default function Badge({ label }: { label: string }) {
  return <span className="badge capitalize">{label.replace(/_/g, ' ')}</span>;
}
