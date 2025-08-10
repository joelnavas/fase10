
'use client';

import type { PlayerState, GameMode } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Crown, Home, PlusCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

type WinnerBannerProps = {
  winner: PlayerState;
  gameMode: GameMode;
};

export default function WinnerBanner({ winner, gameMode }: WinnerBannerProps) {
  const router = useRouter();

  return (
    <Card className="bg-primary/10 border-primary text-center">
      <CardHeader>
        <div className="mx-auto bg-yellow-400/20 p-3 rounded-full w-fit">
            <Crown className="w-10 h-10 text-yellow-500" />
        </div>
        <CardTitle className="text-3xl font-bold mt-2 font-headline">¡Partida Finalizada!</CardTitle>
        <CardDescription className="text-lg">
            El ganador es <span className="font-bold text-primary">{winner.name}</span>
            {gameMode === 'points' && (
                <> con un puntaje final de <span className="font-bold text-primary">{winner.totalScore}</span>!</>
            )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center gap-2">
        <Button type="button" variant="secondary" onClick={() => router.push('/')}>
            <Home className="mr-2 h-4 w-4" />
            Ir al Inicio
        </Button>
        <Button type="button" onClick={() => router.push('/new-game')}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nueva Partida
        </Button>
      </CardContent>
    </Card>
  );
}
