
'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Play } from 'lucide-react';
import { useState, useEffect } from 'react';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundInputs: RoundInputs[string];
  onScoreChange: (score: number | string) => void;
  onEndRound: () => void;
  isCurrentTurn?: boolean;
};

export default function PlayerCard({ player, gameMode, roundInputs, onScoreChange, onEndRound, isCurrentTurn }: PlayerCardProps) {
  const [localScore, setLocalScore] = useState<string | number>('');

  useEffect(() => {
    if (roundInputs) {
      setLocalScore(roundInputs.score);
    }
  }, [roundInputs]);
  
  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalScore(value); // Update local state immediately for responsiveness
    onScoreChange(value);
  };
  
  if (!roundInputs) {
    return null;
  }

  return (
    <Card
      className={cn(
        'flex flex-col transition-all duration-300 bg-card'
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
                value={localScore}
                onChange={handleScoreChange}
                placeholder="0"
                className="h-9"
              />
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <Button onClick={onEndRound} className="w-full">
            <Play className="mr-2 h-4 w-4" />
            Cerrar Ronda
        </Button>
      </CardContent>
    </Card>
  );
}
