'use client';
import { useState, useEffect } from 'react';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import type { RoundState } from './GameBoard';


type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundState: RoundState[string];
  onChange: (score: number, advanced: boolean) => void;
  onGetSuggestion?: () => void;
  isAiLoading?: boolean;
};

export default function PlayerCard({ player, gameMode, roundState, onChange, onGetSuggestion, isAiLoading }: PlayerCardProps) {
  const [localScore, setLocalScore] = useState<number | undefined>(roundState?.score ?? 0);

  useEffect(() => {
    // When round state is reset from parent, reset local score
    if (roundState?.score !== localScore) {
        setLocalScore(roundState.score);
    }
  }, [roundState]);

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const newScore = value === '' ? 0 : parseInt(value, 10);
    
    setLocalScore(isNaN(newScore) ? 0 : newScore);

    if (!isNaN(newScore)) {
      onChange(newScore, roundState.advanced);
    } else {
      onChange(0, roundState.advanced);
    }
  };

  const handleAdvancedChange = (checked: boolean) => {
    onChange(localScore ?? 0, checked);
  };
  
  const scoreInputDisabled = roundState.advanced;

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
              value={localScore?.toString() ?? '0'}
              onChange={handleScoreChange}
              disabled={scoreInputDisabled}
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
      <CardFooter className="flex flex-col gap-2 pt-4">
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
      </CardFooter>
    </Card>
  );
}
