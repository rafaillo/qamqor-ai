'use client';

import { useCallback, useState } from 'react';

type FileDropZoneProps = {
  onText: (text: string) => void;
};

export default function FileDropZone({ onText }: FileDropZoneProps) {
  const [highlight, setHighlight] = useState(false);

  const readFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      onText(text);
    },
    [onText]
  );

  return (
    <div
      className={`card cursor-pointer border-dashed ${highlight ? 'border-brand-600' : 'border-brand-400/40'} text-center`}
      onDragOver={(event) => {
        event.preventDefault();
        setHighlight(true);
      }}
      onDragLeave={() => setHighlight(false)}
      onDrop={(event) => {
        event.preventDefault();
        setHighlight(false);
        const file = event.dataTransfer.files?.[0];
        if (file) readFile(file);
      }}
    >
      <input
        type="file"
        accept="application/pdf,text/plain"
        className="hidden"
        id="lab-upload"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) readFile(file);
        }}
      />
      <label htmlFor="lab-upload" className="block cursor-pointer space-y-2 py-6">
        <p className="text-brand-700 font-semibold">Drag & drop lab PDF or tap to upload</p>
        <p className="text-sm text-ink-900/70">For MVP we read pasted text. PDFs are handled later via OCR.</p>
      </label>
    </div>
  );
}
