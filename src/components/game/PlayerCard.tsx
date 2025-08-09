'use client';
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
  onChange: (score: number | string, advanced: boolean) => void;
  onEndRound: () => void;
  onGetSuggestion?: () => void;
  isAiLoading?: boolean;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundInputs, onChange, onEndRound, onGetSuggestion, isAiLoading, isCurrentTurn }: PlayerCardProps) {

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
              value={roundInputs.score}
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
            checked={roundInputs.advanced}
            onCheckedChange={handleAdvancedChange}
          />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 pt-4">
        <Button
            onClick={onEndRound}
            disabled={!roundInputs.advanced}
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
