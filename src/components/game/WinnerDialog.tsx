'use client';

import type { PlayerState, GameMode } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Crown, Home, PlusCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

type WinnerDialogProps = {
  winner: PlayerState;
  gameMode: GameMode;
};

export default function WinnerDialog({ winner, gameMode }: WinnerDialogProps) {
  const router = useRouter();

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md text-center" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="items-center">
            <Crown className="w-20 h-20 text-yellow-400" />
            <DialogTitle className="text-3xl font-bold mt-4 font-headline">¡Partida Finalizada!</DialogTitle>
            <DialogDescription className="text-lg">
                El ganador es...
            </DialogDescription>
        </DialogHeader>
        <div className="my-6">
            <p className="text-4xl font-extrabold text-primary">{winner.name}</p>
            {gameMode === 'points' && (
                <p className="text-xl text-muted-foreground mt-2">con un puntaje final de {winner.totalScore}!</p>
            )}
        </div>
        <DialogFooter className="sm:justify-center gap-2 flex-col sm:flex-row">
            <Button type="button" variant="secondary" onClick={() => router.push('/')}>
                <Home className="mr-2 h-4 w-4" />
                Ir al Inicio
            </Button>
            <Button type="button" onClick={() => router.push('/new-game')}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Nueva Partida
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
