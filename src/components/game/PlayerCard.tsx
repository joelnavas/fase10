
'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardHeader } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundInputs: RoundInputs[string];
  onChange: (score: number | string, advanced: boolean) => void;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundInputs, onChange, isCurrentTurn }: PlayerCardProps) {
  // Use local state to manage the input value directly, preventing conflicts with parent state updates.
  const [inputValue, setInputValue] = useState<string | number>('');

  // Sync local state when the parent's state (roundInputs) changes.
  useEffect(() => {
    if (roundInputs) {
      setInputValue(roundInputs.score);
    }
  }, [roundInputs]);

  // Handle changes to the input field.
  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  // When the input loses focus, update the parent state.
  const handleBlur = () => {
    const scoreAsNumber = parseInt(String(inputValue), 10);
    const newScore = isNaN(scoreAsNumber) ? '' : scoreAsNumber;
    if (newScore !== roundInputs.score) {
      onChange(newScore, roundInputs.advanced);
    }
  };

  // Handle changes to the "advanced phase" switch.
  const handleAdvancedChange = (checked: boolean) => {
    const newScore = checked ? 0 : '';
    setInputValue(newScore); // Update local state immediately
    onChange(newScore, checked); // Update parent state
  };
  
  if (!roundInputs) {
    return null;
  }

  // The input is disabled ONLY if the player has advanced.
  const isScoreInputDisabled = roundInputs.advanced;

  return (
    <Card
      className={cn(
        'flex flex-col transition-all duration-300',
        roundInputs.advanced ? 'bg-primary/20 border-primary' : 'bg-card'
      )}
    >
      <CardHeader className="p-4 space-y-3 flex-grow">
        <div className="flex justify-between items-start gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-grow min-w-0">
            <span className="truncate font-semibold" title={player.name}>
              {player.name}
            </span>
             {isCurrentTurn && <Badge variant="destructive">Turno</Badge>}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground flex-shrink-0">
             <Badge className="bg-yellow-400 text-yellow-900">Fase {player.currentPhase}</Badge>
             {gameMode === 'points' && <span className="font-semibold">P: {player.totalScore}</span>}
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {gameMode === 'points' && (
            <div className="space-y-1">
              <Label htmlFor={`score-${player.playerId}`} className="text-xs">
                Puntos de la Ronda
              </Label>
              <Input
                id={`score-${player.playerId}`}
                type="number"
                value={inputValue}
                onChange={handleScoreChange}
                onBlur={handleBlur}
                disabled={isScoreInputDisabled}
                placeholder="0"
                className="h-9"
              />
            </div>
          )}
          <div className="flex items-center justify-between rounded-lg border p-3 bg-background/50">
            <Label htmlFor={`advanced-${player.playerId}`} className="font-semibold">
              Avanzó de fase?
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

