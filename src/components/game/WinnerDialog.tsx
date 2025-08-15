'use client';

import type { PlayerState, GameMode } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Crown, PartyPopper } from 'lucide-react';
import { useRouter } from 'next/navigation';

type WinnerDialogProps = {
  winner: PlayerState;
  gameMode: GameMode;
  onDismiss: () => void;
};

export default function WinnerDialog({ winner, gameMode, onDismiss }: WinnerDialogProps) {
  const router = useRouter();

  return (
    <Dialog open={true} onOpenChange={(isOpen) => !isOpen && onDismiss()}>
      <DialogContent className="sm:max-w-md text-center">
        <DialogHeader className="items-center">
            <div className="mx-auto bg-yellow-400/20 p-4 rounded-full w-fit">
                <Crown className="w-16 h-16 text-yellow-500" />
            </div>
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
        <DialogFooter className="sm:justify-center">
            <Button type="button" onClick={onDismiss} size="lg">
                <PartyPopper className="mr-2 h-5 w-5" />
                Ver Resultados Finales
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
