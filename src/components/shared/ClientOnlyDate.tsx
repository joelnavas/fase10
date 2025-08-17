'use client';

import { useState, useEffect } from 'react';

type ClientOnlyDateProps = {
  dateString: string;
  endDateString?: string;
  format?: 'date' | 'datetime' | 'duration' | 'time';
};

export default function ClientOnlyDate({ dateString, endDateString, format = 'datetime' }: ClientOnlyDateProps) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    setMounted(true);
    if (format === 'time') {
      const timer = setInterval(() => {
        setNow(new Date());
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [format]);

  if (!mounted) {
    // Render nothing on the server to avoid mismatch
    return null;
  }

  const date = new Date(dateString);

  if (format === 'duration' && endDateString) {
    const end = new Date(endDateString);
    let durationInSeconds = Math.floor((end.getTime() - date.getTime()) / 1000);
    if (durationInSeconds < 0) durationInSeconds = 0;

    const hours = Math.floor(durationInSeconds / 3600);
    const minutes = Math.floor((durationInSeconds % 3600) / 60);
    const seconds = durationInSeconds % 60;

    return <span>{[hours, minutes, seconds].map(v => v.toString().padStart(2, '0')).join(':')}</span>;
  }

  if (format === 'time') {
     const start = date.getTime();
     const elapsedSeconds = Math.floor((now.getTime() - start) / 1000);
     if (elapsedSeconds < 0) return <span>00:00</span>;
     const m = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
     const s = (elapsedSeconds % 60).toString().padStart(2, '0');
     return <span>{`${m}:${s}`}</span>;
  }

  const formattedDate = format === 'date' ? date.toLocaleDateString() : date.toLocaleString();

  return <span>{formattedDate}</span>;
}
