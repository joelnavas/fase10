
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Game } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

type CorrectTurnDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: Game | null;
  onCorrectTurn: (playerId: string) => void;
};

export default function CorrectTurnDialog({ open, onOpenChange, game, onCorrectTurn }: CorrectTurnDialogProps) {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const { toast } = useToast();

  useEffect(() => {
    if (open && game) {
      setSelectedPlayerId(game.currentPlayerTurnId);
    }
  }, [open, game]);

  const handleConfirm = () => {
    if (!selectedPlayerId) {
      toast({ title: 'Error', description: 'Por favor, selecciona un jugador.', variant: 'destructive' });
      return;
    }
    onCorrectTurn(selectedPlayerId);
  };

  if (!game) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Corregir Turno Actual</DialogTitle>
          <DialogDescription>
            Selecciona a qué jugador le corresponde el turno ahora.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="player-turn-select" className="text-right">
              Jugador
            </Label>
            <Select onValueChange={setSelectedPlayerId} value={selectedPlayerId}>
              <SelectTrigger id="player-turn-select" className="col-span-3">
                <SelectValue placeholder="Selecciona un jugador" />
              </SelectTrigger>
              <SelectContent>
                {game.players.map(player => (
                  <SelectItem key={player.id} value={player.id}>{player.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={!selectedPlayerId || selectedPlayerId === game.currentPlayerTurnId}>
            Confirmar Turno
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
