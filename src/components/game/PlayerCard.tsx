'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardHeader } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';
import { cn } from '@/lib/utils';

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
    // Allow the input to be cleared or to contain a valid number
    if (value === '') {
      onChange('', roundInputs.advanced);
    } else {
      const score = parseInt(value, 10);
      if (!isNaN(score)) {
        onChange(score, roundInputs.advanced);
      }
    }
  };

  const handleAdvancedChange = (checked: boolean) => {
    const newScore = checked ? 0 : '';
    onChange(newScore, checked);
  };

  if (!roundInputs) {
    return null;
  }

  // The input is disabled only if the player has advanced (their score must be 0)
  const scoreInputDisabled = roundInputs.advanced;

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
            <span className="font-semibold">P: {player.totalScore}</span>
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
