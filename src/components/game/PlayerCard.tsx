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
import type { RoundState } from './GameBoard';


type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundState: RoundState[string];
  onChange: (score: number, advanced: boolean) => void;
  onEndRound: () => void;
  onGetSuggestion?: () => void;
  isAiLoading?: boolean;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundState, onChange, onEndRound, onGetSuggestion, isAiLoading, isCurrentTurn }: PlayerCardProps) {
  const [localScore, setLocalScore] = useState(roundState?.score ?? 0);

  useEffect(() => {
    // When round state is reset from parent, reset local score
    setLocalScore(roundState.score);
  }, [roundState.score]);

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const newScore = value === '' ? 0 : parseInt(value, 10);
    const scoreToSet = isNaN(newScore) ? 0 : newScore;
    
    setLocalScore(scoreToSet);
    onChange(scoreToSet, roundState.advanced);
  };

  const handleAdvancedChange = (checked: boolean) => {
    onChange(localScore, checked);
  };
  
  const scoreInputDisabled = roundState.advanced;

  return (
    <Card className={`flex flex-col ${isCurrentTurn ? 'border-primary ring-2 ring-primary' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {player.name}
          <div className="flex items-center gap-2">
            {isCurrentTurn && <Badge variant="outline" className="text-primary border-primary">Turno</Badge>}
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
      <CardFooter className="flex flex-col gap-2 pt-4">
        <Button
            onClick={onEndRound}
            disabled={!roundState.advanced}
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
