'use client';

import { useState, useEffect } from 'react';

type ClientOnlyDateProps = {
  dateString: string;
  format?: 'date' | 'datetime';
};

export default function ClientOnlyDate({ dateString, format = 'datetime' }: ClientOnlyDateProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const date = new Date(dateString);
  const formattedDate = format === 'date' ? date.toLocaleDateString() : date.toLocaleString();

  return <span>{formattedDate}</span>;
}
