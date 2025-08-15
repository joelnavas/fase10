
'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    // If in points mode and the player advanced, their score for the round should be 0.
    if (gameMode === 'points' && roundInputs.advanced) {
      if (roundInputs.score !== 0) {
        onChange(0, true);
      }
    }
  }, [gameMode, roundInputs.advanced, roundInputs.score, onChange]);

  if (!roundInputs) {
    return null; 
  }

  // In points mode, score input is disabled if the player advanced (closed the round)
  const scoreInputDisabled = gameMode === 'points' && roundInputs.advanced;

  return (
    <Card className={cn(
        "flex flex-col transition-all duration-300", 
        isCurrentTurn && 'border-destructive ring-2 ring-destructive',
        roundInputs.advanced ? 'bg-yellow-100/80 border-yellow-400' : 'bg-card'
    )}>
      <CardHeader className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
                <CardTitle className="text-lg font-semibold">{player.name}</CardTitle>
                <CardDescription>
                  Puntaje Total: {player.totalScore}
                </CardDescription>
            </div>
          <div className="flex flex-col items-end gap-2">
             <Badge className="bg-yellow-400 text-yellow-900">Fase {player.currentPhase}</Badge>
            {isCurrentTurn && <Badge variant="destructive">Turno</Badge>}
          </div>
        </div>
        
        <div className="space-y-3">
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
