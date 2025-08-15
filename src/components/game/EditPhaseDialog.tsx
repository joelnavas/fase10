
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PlayerState } from '@/lib/types';

type EditPhaseDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  player: PlayerState | null;
  onUpdatePhase: (playerId: string, newPhase: number) => void;
};

export default function EditPhaseDialog({ open, onOpenChange, player, onUpdatePhase }: EditPhaseDialogProps) {
  const [newPhase, setNewPhase] = useState<number | string>('');

  useEffect(() => {
    if (player) {
      setNewPhase(player.currentPhase);
    }
  }, [player]);

  const handleConfirm = () => {
    if (player && typeof newPhase === 'number' && newPhase >= 1 && newPhase <= 10) {
      onUpdatePhase(player.playerId, newPhase);
    }
  };

  if (!player) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Corregir Fase de {player.name}</DialogTitle>
          <DialogDescription>
            Ajusta el número de la fase actual del jugador.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="phase-number" className="text-right">
              Nueva Fase
            </Label>
            <Input
              id="phase-number"
              type="number"
              value={newPhase}
              onChange={(e) => setNewPhase(e.target.value ? Number(e.target.value) : '')}
              className="col-span-3"
              placeholder="Ej: 5"
              min={1}
              max={10}
              onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm}>
            Actualizar Fase
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
