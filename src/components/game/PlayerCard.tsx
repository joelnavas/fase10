'use client';
import { useState, useEffect } from 'react';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { BrainCircuit, CheckCircle, Loader2 } from 'lucide-react';
import { Badge } from '../ui/badge';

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
  const [localScore, setLocalScore] = useState<number | string>('');

  useEffect(() => {
    // Reset local score when round changes (indicated by roundState being reset)
    if (roundState.score === 0 && roundState.advanced === false) {
      setLocalScore('');
    }
  }, [roundState]);
  
  const canCloseRound = roundState?.advanced;

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalScore(value);
    const newScore = parseInt(value, 10);
    onChange(isNaN(newScore) ? 0 : newScore, roundState.advanced);
  };

  const handleAdvancedChange = (checked: boolean) => {
    const currentScore = typeof localScore === 'number' ? localScore : (parseInt(localScore, 10) || 0);
    onChange(currentScore, checked);
  };
  
  const scoreInputDisabled = roundState.advanced || gameMode === 'no_points';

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
              value={localScore}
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
