
'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';
import { cn } from '@/lib/utils';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundInputs: RoundInputs[string];
  onChange: (score: number | string, advanced: boolean) => void;
  onEndRound: () => void;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundInputs, onChange, onEndRound, isCurrentTurn }: PlayerCardProps) {

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onChange(value, roundInputs.advanced);
  };

  const handleAdvancedChange = (checked: boolean) => {
    const newScore = checked ? 0 : roundInputs.score;
    onChange(newScore, checked);
  };
  
  if (!roundInputs) {
    return null; 
  }

  const scoreInputDisabled = roundInputs.advanced;

  return (
    <Card className={cn(
        "flex flex-col transition-all duration-300", 
        isCurrentTurn && 'border-destructive ring-2 ring-destructive',
        roundInputs.advanced ? 'bg-yellow-100 border-yellow-400 dark:bg-yellow-900/30' : 'bg-card'
    )}>
      <CardHeader className="p-4">
        <CardTitle className="flex items-start justify-between gap-2">
          <span className="font-semibold text-lg">{player.name}</span>
          <div className="flex items-center gap-2">
            {isCurrentTurn && <Badge variant="destructive">Turno</Badge>}
          </div>
        </CardTitle>
        <CardDescription>
          Puntaje: {player.totalScore}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow p-4 pt-0 space-y-3">
        <div className="text-center bg-muted p-2 rounded-lg">
            <p className="text-2xl font-bold text-primary">Fase {player.currentPhase}</p>
        </div>
        {gameMode === 'points' && (
          <div className="space-y-1">
            <Label htmlFor={`score-${player.playerId}`} className="text-xs">Puntos Ronda</Label>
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
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
            onClick={onEndRound}
            disabled={!roundInputs.advanced}
            className="w-full"
        >
            <Check className="mr-2 h-4 w-4" />
            Cerrar Ronda
        </Button>
      </CardFooter>
    </Card>
  );
}
