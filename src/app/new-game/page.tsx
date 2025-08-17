'use client';

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

const NewGameForm = dynamic(() => import('@/components/game/NewGameForm'), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  )
})

export default function NewGamePage() {
    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-8 font-headline">Crear Nueva Partida</h1>
            <NewGameForm />
        </div>
    );
}
