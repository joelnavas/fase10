'use client';
import { useState, useEffect } from 'react';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Loader2, Check } from 'lucide-react';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundInputs: RoundInputs[string];
  onChange: (playerId: string, score: number | string, advanced: boolean) => void;
  onEndRound: () => void;
  onGetSuggestion?: () => void;
  isAiLoading?: boolean;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundInputs, onChange, onEndRound, onGetSuggestion, isAiLoading, isCurrentTurn }: PlayerCardProps) {
  const [score, setScore] = useState<number | string>('');
  const [advanced, setAdvanced] = useState(false);

  useEffect(() => {
    // Initialize state from props, but only on the client
    if (roundInputs) {
      setScore(roundInputs.score);
      setAdvanced(roundInputs.advanced);
    }
  }, [roundInputs]);

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setScore(value);
    onChange(player.playerId, value, advanced);
  };

  const handleAdvancedChange = (checked: boolean) => {
    setAdvanced(checked);
    const newScore = checked ? 0 : score;
    if (checked) {
      setScore(0);
    }
    onChange(player.playerId, newScore, checked);
  };

  if (!roundInputs) {
    return null; 
  }

  const scoreInputDisabled = advanced;

  return (
    <Card className={`flex flex-col ${isCurrentTurn ? 'border-destructive ring-2 ring-destructive' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {player.name}
          <div className="flex items-center gap-2">
            {isCurrentTurn && <Badge variant="destructive">Turno</Badge>}
            <Badge variant="secondary">Fase {player.currentPhase}</Badge>
          </div>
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
              value={score}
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
            checked={advanced}
            onCheckedChange={handleAdvancedChange}
          />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 pt-4">
        <Button
            onClick={onEndRound}
            disabled={!advanced}
            className="w-full"
        >
            <Check className="mr-2 h-4 w-4" />
            Cerrar Ronda
        </Button>
        {onGetSuggestion && gameMode === 'points' && (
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
