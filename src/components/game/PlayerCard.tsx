
'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundInputs: RoundInputs[string];
  onChange: (score: number | string, advanced: boolean) => void;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundInputs, onChange, isCurrentTurn }: PlayerCardProps) {

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onChange(value, roundInputs.advanced);
  };

  const handleAdvancedChange = (checked: boolean) => {
    onChange(roundInputs.score, checked);
  };
  
  useEffect(() => {
    // Si un jugador avanza (cierra la ronda), su puntaje para esa ronda es 0.
    if (gameMode === 'points' && roundInputs.advanced) {
      if (roundInputs.score !== 0) {
        onChange(0, true);
      }
    }
  }, [gameMode, roundInputs.advanced, roundInputs.score, onChange]);

  if (!roundInputs) {
    return null; 
  }

  // El campo de puntos se deshabilita ÚNICAMENTE para el jugador que avanzó de fase (cerró la ronda).
  // Para todos los demás, debe estar habilitado para ingresar el puntaje de su mano.
  const scoreInputDisabled = roundInputs.advanced;


  return (
    <Card className={cn(
        "flex flex-col transition-all duration-300", 
        isCurrentTurn && 'border-destructive ring-2 ring-destructive',
        roundInputs.advanced ? 'bg-primary/20 border-primary' : 'bg-card'
    )}>
      <CardHeader className="p-4 space-y-3 flex-grow">
        <div className="flex justify-between items-center gap-2">
            <CardTitle className="text-lg font-semibold flex items-center gap-2 flex-grow min-w-0">
              <span className="truncate" title={player.name}>{player.name}</span>
            </CardTitle>
            <div className='flex items-center gap-2 text-sm text-muted-foreground flex-shrink-0'>
              {isCurrentTurn && <Badge variant="destructive">Turno</Badge>}
              <Badge className="bg-yellow-400 text-yellow-900">Fase {player.currentPhase}</Badge>
              <span className="font-semibold">P: {player.totalScore}</span>
            </div>
        </div>
        
        <div className="space-y-3 pt-2">
            {gameMode === 'points' && (
              <div className="space-y-1">
                <Label htmlFor={`score-${player.playerId}`} className="text-xs">Puntos de la Ronda</Label>
                <Input
                  id={`score-${player.playerId}`}
                  type="number"
                  value={roundInputs.score}
                  onChange={handleScoreChange}
                  disabled={scoreInputDisabled}
                  placeholder="0"
                  className="h-9"
                />
              </div>
            )}
            <div className="flex items-center justify-between rounded-lg border p-3 bg-background/50">
              <Label htmlFor={`advanced-${player.playerId}`} className="font-semibold">
                ¿Avanzó de fase?
              </Label>
              <Switch
                id={`advanced-${player.playerId}`}
                checked={roundInputs.advanced}
                onCheckedChange={handleAdvancedChange}
              />
            </div>
        </div>
      </CardHeader>
    </Card>
  );
}
