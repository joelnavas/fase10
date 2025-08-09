'use client';

import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { BrainCircuit, CheckCircle, Loader2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import { useState, useEffect } from 'react';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundState: { score: number; advanced: boolean };
  onChange: (score: number, advanced: boolean) => void;
  onCloseRound: () => void;
  onGetSuggestion?: () => void;
  isAiLoading?: boolean;
};

export default function PlayerCard({ player, gameMode, roundState, onChange, onCloseRound, onGetSuggestion, isAiLoading }: PlayerCardProps) {
  const canCloseRound = roundState.advanced;
  const [localScore, setLocalScore] = useState<string | number>(roundState.score);

  useEffect(() => {
    // When the round state resets externally (e.g., new round), update local state
    setLocalScore(roundState.score);
  }, [roundState.score]);


  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalScore(value); // Keep local state as string to allow empty input
    const newScore = parseInt(value, 10);
    // Update parent state only if it's a valid number, otherwise send 0
    onChange(isNaN(newScore) ? 0 : newScore, roundState.advanced);
  };

  const handleAdvancedChange = (checked: boolean) => {
    const newScore = checked ? roundState.score : (localScore === '' ? 0 : Number(localScore));
    setLocalScore(checked ? '' : newScore);
    onChange(checked ? 0 : newScore, checked);
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {player.name}
          <Badge variant="secondary">Fase {player.currentPhase}</Badge>
        </CardTitle>
        <CardDescription>
          Puntaje Total: {player.totalScore}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        {gameMode === 'points' && (
          <div className="space-y-2">
            <Label htmlFor={`score-${player.playerId}`}>Puntos de la Ronda</Label>
            <Input
              id={`score-${player.playerId}`}
              type="number"
              value={roundState.advanced ? '' : localScore}
              onChange={handleScoreChange}
              disabled={roundState.advanced}
              placeholder="0"
            />
          </div>
        )}
        <div className="flex items-center justify-between rounded-lg border p-3">
          <Label htmlFor={`advanced-${player.playerId}`} className="font-semibold">
            ¿Avanzó de fase?
          </Label>
          <Switch
            id={`advanced-${player.playerId}`}
            checked={roundState.advanced}
            onCheckedChange={handleAdvancedChange}
          />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        {onGetSuggestion && (
             <Button
                variant="outline"
                className="w-full"
                onClick={onGetSuggestion}
                disabled={isAiLoading}
             >
                {isAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                Sugerencia IA
             </Button>
        )}
        <Button onClick={onCloseRound} disabled={!canCloseRound} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
          <CheckCircle className="mr-2 h-4 w-4" />
          Cerrar Ronda
        </Button>
      </CardFooter>
    </Card>
  );
}
