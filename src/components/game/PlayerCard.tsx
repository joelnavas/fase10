
'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Check, Pencil } from 'lucide-react';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';
import { cn } from '@/lib/utils';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundInputs: RoundInputs[string];
  onChange: (score: number | string, advanced: boolean) => void;
  onEndRound: () => void;
  onEditPhase: () => void;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundInputs, onChange, onEndRound, onEditPhase, isCurrentTurn }: PlayerCardProps) {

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
        "flex flex-col transition-colors", 
        isCurrentTurn && 'border-destructive ring-2 ring-destructive',
        roundInputs.advanced && 'bg-yellow-100 border-yellow-400 dark:bg-yellow-900/30'
    )}>
      <CardHeader className="p-3">
        <CardTitle className="flex items-center justify-between">
          <span>{player.name}</span>
          <div className="flex items-center gap-2">
            {isCurrentTurn && <Badge variant="destructive">Turno</Badge>}
            <Badge variant="secondary" className="text-xl flex items-center gap-1">
              <span>Fase {player.currentPhase}</span>
              <Button variant="ghost" size="icon" className="h-5 w-5" onClick={onEditPhase}>
                <Pencil className="h-3 w-3" />
              </Button>
            </Badge>
          </div>
        </CardTitle>
        <CardDescription>
          Puntaje: {player.totalScore}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-3 p-3">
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
              className="h-8"
            />
          </div>
        )}
        <div className="flex items-center justify-between rounded-lg border p-2 bg-background/50">
          <Label htmlFor={`advanced-${player.playerId}`} className="font-semibold">
            ¿Avanzó?
          </Label>
          <Switch
            id={`advanced-${player.playerId}`}
            checked={roundInputs.advanced}
            onCheckedChange={handleAdvancedChange}
          />
        </div>
      </CardContent>
      <CardFooter className="p-3 pt-0">
        <Button
            onClick={onEndRound}
            disabled={!roundInputs.advanced}
            className="w-full h-9"
        >
            <Check className="mr-2 h-4 w-4" />
            Cerrar Ronda
        </Button>
      </CardFooter>
    </Card>
  );
}
