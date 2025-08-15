'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Game } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

type CorrectionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: Game | null;
  onCorrect: (playerId: string, newPhase: number, newScore?: number) => void;
};

export default function CorrectionDialog({ open, onOpenChange, game, onCorrect }: CorrectionDialogProps) {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const [newPhase, setNewPhase] = useState<string>('');
  const [newScore, setNewScore] = useState<string>('');
  const { toast } = useToast();

  useEffect(() => {
    if (game && game.players.length > 0) {
      if (!selectedPlayerId) {
        setSelectedPlayerId(game.players[0].id);
      }
    }
  }, [game, selectedPlayerId]);

  useEffect(() => {
    if (selectedPlayerId && game) {
      const playerState = game.playerStates.find(p => p.playerId === selectedPlayerId);
      if (playerState) {
        setNewPhase(String(playerState.currentPhase));
        setNewScore(String(playerState.totalScore));
      }
    }
  }, [selectedPlayerId, game]);


  const handleConfirm = () => {
    const phaseNum = parseInt(newPhase, 10);
    const scoreNum = parseInt(newScore, 10);

    if (!selectedPlayerId) {
      toast({ title: 'Error', description: 'Por favor, selecciona un jugador.', variant: 'destructive' });
      return;
    }
    if (isNaN(phaseNum) || phaseNum < 1 || phaseNum > 10) {
        toast({ title: 'Error', description: 'El número de fase debe ser entre 1 y 10.', variant: 'destructive' });
        return;
    }
    if (game?.gameMode === 'points' && isNaN(scoreNum)) {
        toast({ title: 'Error', description: 'El puntaje debe ser un número.', variant: 'destructive' });
        return;
    }

    onCorrect(
      selectedPlayerId,
      phaseNum,
      game?.gameMode === 'points' ? scoreNum : undefined
    );
  };

  if (!game) return null;
  const selectedPlayer = game.playerStates.find(p => p.playerId === selectedPlayerId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Corregir Datos del Jugador</DialogTitle>
          <DialogDescription>
            Selecciona un jugador y ajusta su fase o puntaje total.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="player-select" className="text-right">
              Jugador
            </Label>
            <Select onValueChange={setSelectedPlayerId} defaultValue={selectedPlayerId}>
              <SelectTrigger id="player-select" className="col-span-3">
                <SelectValue placeholder="Selecciona un jugador" />
              </SelectTrigger>
              <SelectContent>
                {game.players.map(player => (
                  <SelectItem key={player.id} value={player.id}>{player.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedPlayer && (
            <>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phase-number" className="text-right">
                  Fase Actual
                </Label>
                <Input
                  id="phase-number"
                  type="number"
                  value={newPhase}
                  onChange={(e) => setNewPhase(e.target.value)}
                  className="col-span-3"
                  placeholder="Ej: 5"
                  min={1}
                  max={10}
                />
              </div>
              {game.gameMode === 'points' && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="total-score" className="text-right">
                    Puntaje Total
                  </Label>
                  <Input
                    id="total-score"
                    type="number"
                    value={newScore}
                    onChange={(e) => setNewScore(e.target.value)}
                    className="col-span-3"
                    placeholder="Ej: 125"
                  />
                </div>
              )}
            </>
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={!selectedPlayerId}>
            Actualizar Datos
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
