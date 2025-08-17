'use client';

import { useState, useEffect } from 'react';

type ClientOnlyDateProps = {
  dateString: string;
  endDateString?: string;
  format?: 'date' | 'datetime' | 'duration' | 'time';
};

export default function ClientOnlyDate({ dateString, endDateString, format = 'datetime' }: ClientOnlyDateProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Render nothing on the server to avoid mismatch
    return null;
  }

  const date = new Date(dateString);

  if (format === 'duration' && endDateString) {
    const end = new Date(endDateString);
    const duration = end.getTime() - date.getTime();
    return <span>{new Date(duration).toISOString().slice(11, 19)}</span>;
  }

  if (format === 'time') {
     const now = new Date().getTime();
     const start = date.getTime();
     const elapsedSeconds = Math.floor((now - start) / 1000);
     const m = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
     const s = (elapsedSeconds % 60).toString().padStart(2, '0');
     return <span>{`${m}:${s}`}</span>;
  }

  const formattedDate = format === 'date' ? date.toLocaleDateString() : date.toLocaleString();

  return <span>{formattedDate}</span>;
}
